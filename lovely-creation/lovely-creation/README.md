# LOVELY CREATION: build plan and setuplovelycreation.

## Planned structure
src/pages: Home, Shop(clothing|jewellery), Product, Cart, Checkout, OrderSuccess, Contact, Wishlist
src/pages/admin: Login, Overview, Products (add/edit/delete/hide/upload), Orders (status, search)
src/components, src/lib/supabase.ts, src/lib/cart.ts, src/lib/settings.ts

## Setup (free tier)
1. Create a free project at supabase.com.
2. SQL Editor: run supabase/01_schema.sql, then create the owner user and run supabase/02_make_admin.sql.
3. Copy .env.example to .env and fill in the URL and anon key (Project Settings > API). Never use the service_role key in the website.
4. Phone, WhatsApp, Instagram, Maps and hours are stored in the store_settings table; nothing is hard-coded.

## Security notes
- Customers cannot read orders at all; checkout goes through place_order(), which recalculates prices and stock on the server.
- payment_status stays "pending" until an admin changes it or a verified Razorpay webhook (Edge Function) does. The browser can never set it to "paid".
