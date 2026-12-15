# écru: fashion store (Next.js + Supabase)

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Supabase (Postgres, Storage, Auth)

## 1. Create the Supabase project
1. Go to https://supabase.com, create a project (save the database password).
2. **SQL Editor -> New query**: paste all of `supabase/schema.sql` and press **Run**.
   This creates every table, the Row Level Security policies, the checkout functions and the `product-images` storage bucket.
3. (Optional) run `supabase/seed.sql` for sample collections and products.

## 2. Create your admin account
1. **Authentication -> Users -> Add user -> Create new user**. Enter your email and a strong password, tick *Auto Confirm User*.
2. **Authentication -> Sign In / Providers -> Email**: turn **off** "Allow new users to sign up" so nobody else can register.
3. In the SQL Editor run (use your email):
```sql
insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com';
```
Only users listed in `admins` can manage anything; this is enforced by Row Level Security in the database.

## 3. Run locally
```bash
cp .env.example .env.local      # fill in the two Supabase values (Project Settings -> API)
npm install
npm run dev
```
Public site: http://localhost:3000 · Admin: http://localhost:3000/admin

## 4. Deploy to Vercel
1. Push this folder to a GitHub repository.
2. https://vercel.com -> **Add New -> Project** -> import the repo.
3. Add the environment variables from `.env.example` (at least `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
4. Deploy. Then in Supabase: **Authentication -> URL Configuration**, set *Site URL* to your Vercel URL.
5. Add your own domain under Vercel -> Settings -> Domains.

## How it fits together
- Public pages read straight from Supabase on every request (no caching), so any change in `/admin` appears on the next page load.
- `/admin` is protected three times: middleware (needs a session), the admin layout (needs a row in `admins`), and Row Level Security (database rejects writes from anyone else).
- Only the public **anon** key is used. There is no secret/service-role key anywhere in this project.
- Customers can only create orders through the `place_order` database function, which re-checks stock and takes prices from the database. They cannot read the orders table.

## Editing the brand
Name, social links and email come from environment variables. Homepage copy (brand story) is in `src/app/(store)/page.tsx`. Colors are in `tailwind.config.ts`.

## Not included yet
- **Online payment.** Orders are placed and stored; you confirm payment with the customer. To take cards, add Stripe Checkout (create the order, then redirect to Stripe, and mark it `confirmed` from a webhook).
- **Order emails.** Add Resend or Supabase Edge Functions triggered on new orders.
