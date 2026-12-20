# Put LOVELY CREATION online (Netlify, free)

## A. Upload the code to GitHub
1. Make a free account at github.com and click New repository (name: lovely-creation, Private is fine).
2. Click "uploading an existing file", drag in everything from this project folder
   EXCEPT any `.env` file and any `node_modules` folder, then Commit.

## B. Connect Netlify
1. Make a free account at netlify.com (sign in with GitHub).
2. Add new site > Import an existing project > GitHub > choose lovely-creation.
3. Build settings are read automatically from netlify.toml (build: npm run build, publish: dist).
4. BEFORE clicking Deploy, open "Environment variables" and add two:
   - VITE_SUPABASE_URL      = your Supabase Project URL
   - VITE_SUPABASE_ANON_KEY = your Supabase anon public key
   (Supabase > Project Settings > API. Use the anon key only, never service_role.)
5. Click Deploy. In 1-2 minutes you get a link like https://something.netlify.app.
   If you add or change the variables later: Deploys > Trigger deploy > Clear cache and deploy.

## C. Tell Supabase your website address
Supabase > Authentication > URL Configuration: set Site URL to your Netlify link.
Also Authentication > Providers > Email: turn OFF "Allow new users to sign up".

## D. First-time check (do all of these on the live site)
1. Open yourlink/admin and log in as the owner.
2. Shop Details: fill phone, WhatsApp (with 91), UPI ID, address, hours. Save.
3. Products: add one test product with a photo, sizes, colours and stock.
4. Open the shop on your phone: the product appears; add to cart; place a COD order.
5. Back in /admin > Orders: the order is there; change status to Confirmed.
6. Overview shows 1 order. Then cancel the test order (stock returns) and delete the test product.

## E. Daily use for the owner
- Add products: /admin > Products > Add Product.
- New orders: /admin > Orders (check daily). Change status as you pack and ship.
- UPI orders: check your UPI app, then set Payment to "Received".
- Sold out items: set Stock to 0, or Hide the product.

## F. Good to know
- Free Supabase projects can pause after about a week of no use. If the site shows no products, open supabase.com and click Restore.
- Custom domain (like lovelycreation.in) costs money; the free netlify.app link works fine to start.
- Razorpay is not connected. To add it later, verification must happen on the server (a Supabase Edge Function), never in the browser.
