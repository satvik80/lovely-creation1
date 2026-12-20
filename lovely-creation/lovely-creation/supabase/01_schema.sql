-- LOVELY CREATION: schema + security. Run once in Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null,
  kind text not null check (kind in ('clothing','jewellery','accessories')),
  sort int default 0
);
create table products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id),
  slug text unique not null, name text not null, description text default '',
  price numeric(10,2) not null check (price >= 0),
  sale_price numeric(10,2) check (sale_price is null or (sale_price >= 0 and sale_price <= price)),
  sizes text[] default '{}', colours text[] default '{}', images text[] default '{}',
  stock int not null default 0 check (stock >= 0),
  is_featured bool default false, is_best_seller bool default false,
  is_published bool default true, created_at timestamptz default now()
);
create table admin_users (user_id uuid primary key references auth.users(id) on delete cascade);
create table store_settings (key text primary key, value text);
create table orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  customer_name text not null, phone text not null, email text,
  address text not null, city text not null, pincode text not null, notes text,
  payment_method text not null check (payment_method in ('cod','upi','razorpay')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed')),
  status text not null default 'new' check (status in ('new','confirmed','processing','shipped','delivered','cancelled')),
  subtotal numeric(10,2) default 0, discount numeric(10,2) default 0, total numeric(10,2) default 0,
  created_at timestamptz default now()
);
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null, unit_price numeric(10,2) not null,
  qty int not null check (qty > 0), size text, colour text
);

create or replace function is_admin() returns bool
language sql security definer set search_path = public stable
as $$ select exists (select 1 from admin_users where user_id = auth.uid()) $$;

alter table categories enable row level security;
alter table products enable row level security;
alter table admin_users enable row level security;
alter table store_settings enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- Public can read the catalogue and settings; only admins can change them.
create policy "read categories" on categories for select using (true);
create policy "admin categories" on categories for all using (is_admin()) with check (is_admin());
create policy "read published products" on products for select using (is_published or is_admin());
create policy "admin products" on products for all using (is_admin()) with check (is_admin());
create policy "read settings" on store_settings for select using (true);
create policy "admin settings" on store_settings for all using (is_admin()) with check (is_admin());
-- An admin can only see their own admin row; nobody can add admins from the app.
create policy "own admin row" on admin_users for select using (user_id = auth.uid());
-- Orders: NO customer access at all. Customers go through place_order() below.
create policy "admin orders" on orders for all using (is_admin()) with check (is_admin());
create policy "admin order items" on order_items for all using (is_admin()) with check (is_admin());

-- Order placement: prices and stock are checked on the server, never trusted from the browser.
create or replace function place_order(p_customer jsonb, p_items jsonb, p_payment text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_code text; v_sub numeric := 0; it jsonb; pr products%rowtype; q int;
begin
  if coalesce(trim(p_customer->>'name'),'') = '' then raise exception 'Name is required'; end if;
  if (p_customer->>'phone') !~ '^[6-9][0-9]{9}$' then raise exception 'Enter a valid 10-digit mobile number'; end if;
  if (p_customer->>'pincode') !~ '^[0-9]{6}$' then raise exception 'Enter a valid 6-digit PIN code'; end if;
  if length(coalesce(p_customer->>'address','')) < 8 or coalesce(p_customer->>'city','') = '' then raise exception 'Complete address is required'; end if;
  if p_payment not in ('cod','upi','razorpay') then raise exception 'Invalid payment method'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'Cart is empty'; end if;

  v_code := 'LC-' || to_char(now(),'YYMMDD') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text),1,5));
  insert into orders(order_code, customer_name, phone, email, address, city, pincode, notes, payment_method)
  values (v_code, trim(p_customer->>'name'), p_customer->>'phone', nullif(p_customer->>'email',''),
          p_customer->>'address', p_customer->>'city', p_customer->>'pincode', nullif(p_customer->>'notes',''), p_payment)
  returning id into v_id;

  for it in select * from jsonb_array_elements(p_items) loop
    q := (it->>'qty')::int;
    if q < 1 or q > 20 then raise exception 'Invalid quantity'; end if;
    select * into pr from products where id = (it->>'product_id')::uuid and is_published for update;
    if not found then raise exception 'A product in your cart is no longer available'; end if;
    if pr.stock < q then raise exception 'Only % left of %', pr.stock, pr.name; end if;
    update products set stock = stock - q where id = pr.id;
    insert into order_items(order_id, product_id, product_name, unit_price, qty, size, colour)
    values (v_id, pr.id, pr.name, coalesce(pr.sale_price, pr.price), q, it->>'size', it->>'colour');
    v_sub := v_sub + coalesce(pr.sale_price, pr.price) * q;
  end loop;

  update orders set subtotal = v_sub, total = v_sub where id = v_id;
  return jsonb_build_object('order_code', v_code, 'total', v_sub);
end $$;
revoke all on function place_order(jsonb,jsonb,text) from public;
grant execute on function place_order(jsonb,jsonb,text) to anon, authenticated;

-- Product image storage: anyone can view, only admins can upload/replace/delete.
insert into storage.buckets (id, name, public) values ('product-images','product-images',true) on conflict do nothing;
create policy "view images" on storage.objects for select using (bucket_id = 'product-images');
create policy "admin upload images" on storage.objects for insert with check (bucket_id = 'product-images' and is_admin());
create policy "admin update images" on storage.objects for update using (bucket_id = 'product-images' and is_admin());
create policy "admin delete images" on storage.objects for delete using (bucket_id = 'product-images' and is_admin());

insert into categories (slug, name, kind, sort) values
 ('kurtis','Kurtis','clothing',1),('suits','Suits','clothing',2),('sarees','Sarees','clothing',3),
 ('western-wear','Western Wear','clothing',4),('dresses','Dresses','clothing',5),('tops','Tops','clothing',6),
 ('co-ord-sets','Co-ord Sets','clothing',7),('ethnic-wear','Ethnic Wear','clothing',8),
 ('earrings','Earrings','jewellery',1),('necklace-sets','Necklace Sets','jewellery',2),('bangles','Bangles','jewellery',3),
 ('bracelets','Bracelets','jewellery',4),('rings','Rings','jewellery',5),('mangalsutra','Mangalsutra','jewellery',6),
 ('bridal-jewellery','Bridal Jewellery','jewellery',7),('party-wear-jewellery','Party Wear Jewellery','jewellery',8);

-- Placeholders only. Replace in Table Editor > store_settings (or later from the admin dashboard).
insert into store_settings (key, value) values
 ('store_name','LOVELY CREATION'),('address','Saraswati Nagar, Gwalior, Madhya Pradesh, India'),
 ('phone',''),('whatsapp_number',''),('instagram_url',''),('maps_embed_url',''),('opening_hours',''),('upi_id','');
