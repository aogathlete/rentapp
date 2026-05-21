# LedgeTen

Property management software for small-portfolio landlords (1–25 units).

Built because AppFolio costs $280/month minimum, Buildium is priced for management companies, and a landlord with three rentals deserves a tool that costs less than one month's HOA fee.

## Stack

- **Next.js 15** (App Router, Server Actions, Server Components)
- **Supabase** — Postgres, Auth, Row Level Security
- **Stripe** — subscriptions with 14-day trial
- **Tailwind CSS** + **lucide-react**
- **Zod** for input validation

## Features (MVP)

- Properties + units management
- Tenant directory
- Leases with **auto-generated monthly rent schedules**
- Rent collection tracker (paid / partial / late / due)
- Maintenance work orders with status, priority, vendor, and cost
- Expense logging by **IRS Schedule E** category
- Year-end reports: income vs expenses by property and by Schedule E line
- Stripe-powered subscription with customer portal
- Row Level Security — every query is scoped to the signed-in user

## Pricing

| Plan    | Price        | Units |
| ------- | ------------ | ----- |
| Starter | $19/mo       | 3     |
| Pro     | $49/mo       | 25    |

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Create a free Supabase project at https://supabase.com
2. Open the SQL editor and run `supabase/migrations/001_initial_schema.sql`
3. In **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

### 3. Set up Stripe

1. Create a Stripe account, switch to **Test mode**.
2. Create two recurring **Products / Prices**:
   - Starter — $19/month → copy price id to `NEXT_PUBLIC_STRIPE_PRICE_STARTER`
   - Pro — $49/month → copy price id to `NEXT_PUBLIC_STRIPE_PRICE_PRO`
3. Get your **secret key** → `STRIPE_SECRET_KEY`
4. Run `stripe listen --forward-to localhost:3000/api/stripe/webhook` and copy the signing secret → `STRIPE_WEBHOOK_SECRET`
5. In Customer Portal settings, enable subscription cancellation.

### 4. Configure env

```bash
cp .env.local.example .env.local
# fill in the values
```

### 5. Run

```bash
npm run dev
```

Visit http://localhost:3000

## Deploy

See the deployment checklist for the full walkthrough. The short version:

1. Push this folder to a GitHub repo
2. Import the repo into Vercel
3. Paste your env vars into Vercel project settings
4. Connect a custom domain in Vercel
5. Update Supabase auth redirect URL + Stripe webhook URL to point at the deployed domain
