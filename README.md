# HustleConnect v1.1 starter

This is the first real application foundation: a lightweight, mobile-friendly web app/PWA with Supabase authentication and shared database support.

## Included
- Free email/password registration and login (once Supabase is configured)
- Customer, freelancer or both account types
- Country selection, with Kenya as the default
- Editable user profiles and freelancer skills/bio
- Create and browse jobs
- Send a basic proposal to a job
- Responsive layout and PWA manifest/service worker

## Important limitations
This is an early development starter, not a production-ready marketplace.
- It does not process payments or hold customer funds.
- It does not implement escrow, refunds, withdrawals, contracts, chat, file uploads, admin tools, identity verification or dispute handling yet.
- Google sign-in and phone OTP are not configured.
- Payment provider approval and country-by-country payout support must be confirmed before real money is accepted.
- Do not collect real payment details in this version.

## Step 1 — Create a free Supabase project
1. Open https://supabase.com/ and create an account.
2. Create a new project. Choose a strong database password and keep it private.
3. In the project dashboard, open Project Settings > API.
4. Copy the Project URL and the `anon` / publishable public key. Never copy or use the `service_role` secret key in this website.

## Step 2 — Create the database
1. In Supabase, open SQL Editor.
2. Open `supabase_schema.sql` from this folder.
3. Copy the entire SQL file into the editor and run it.
4. In Authentication > Providers / URL Configuration, set your local or deployed site URL when you have one.
5. For initial testing, you can leave email confirmation enabled. Check your inbox after signup.

## Step 3 — Connect the app
1. Open `app.js` in a text editor.
2. Replace `YOUR_SUPABASE_PROJECT_URL` with your Supabase Project URL.
3. Replace `YOUR_SUPABASE_ANON_PUBLIC_KEY` with the anon/publishable public key.
4. Save the file.

The public anon key is designed to be used in the browser when Row Level Security is correctly enabled. Never expose the `service_role` key, database password, or payment-provider secret keys.

## Step 4 — Run locally
Because this uses a service worker and browser modules, serve the folder using a local web server rather than opening the file directly. For example, on a computer with Python installed:
`python -m http.server 8000`
Then open `http://localhost:8000`.
For phone testing, deploy to an HTTPS host or use a secure tunnel. Do not share project secrets.

## Step 5 — Deploy a first test website
You can use a static hosting provider such as Cloudflare Pages, Netlify or Vercel. Connect a private Git repository or upload the site files according to the host's current instructions. Use HTTPS and add the deployed domain to Supabase Authentication URL settings.

## Before a public launch
A developer/security review is required. In particular, add robust proposal workflows, customer/freelancer contract acceptance, messaging, reporting/blocking, admin moderation, rate limiting, abuse controls, backups, privacy/terms, and accessibility testing. Test Row Level Security using separate customer and freelancer accounts.

## Product decisions carried into this build
- HustleConnect is intended to be accessible internationally, with Kenya as the primary launch market.
- Registration is free.
- Users can be customers, freelancers or both.
- Proposed marketplace fees: 3% customer transaction commission and 1% freelancer withdrawal fee. These are not charged by this starter.
- The planned customer funding/review process is not implemented yet. It must use a payment provider that explicitly approves the marketplace's delayed-release and refund flow.


## Brand update
The site now includes a custom HustleConnect icon, a promotional hero graphic, responsive styling, and the eight launch service categories. The promotional artwork is stored locally as `hustleconnect-promo.webp`.

## Important launch limitation
This is still an early marketplace starter, not a public production marketplace. Authentication, profiles, job posts and basic proposals use Supabase after configuration. Payments, escrow/holding funds, withdrawals, refunds, disputes, messaging, moderation and identity checks are not connected. Do not accept customer payments until an approved marketplace payment provider and the required legal and operational safeguards are in place.
