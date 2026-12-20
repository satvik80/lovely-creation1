-- 1) Supabase > Authentication > Users > Add user (owner's email + strong password, tick "Auto confirm").
-- 2) Replace the email below with that same email and run this once.
insert into admin_users (user_id) select id from auth.users where email = 'OWNER_EMAIL_HERE';
-- Also: Authentication > Providers > Email > turn OFF "Allow new users to sign up".
