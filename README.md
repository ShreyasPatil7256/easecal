# EaseCal

## What changed in this cleanup

**1. "Invalid API key" / signup errors**
Your Supabase project uses the newer API key format. Get the correct URL + anon key from
**Supabase Dashboard → Settings → API** and make sure both come from the same project.
`.env` is already filled in for you.

**2. Removed all TypeScript**
`integrations/supabase/client.ts` and `types.ts` deleted (unused — every page already
imported the plain-JS `src/lib/supabase.js`). `utils.ts` → `utils.js`. Added `clsx` and
`tailwind-merge` to `package.json` — they were used but missing before.

**3. Removed Lovable / stale cloud leftovers**
Deleted `AGENTS.md`, `bunfig.toml`, `bun.lock`. Kept `supabase/schema.sql` and
`supabase/migrations/*` — that's your real database schema, not Lovable-specific.

**4. Resend email — Vercel Serverless Functions**
Instead of a separate Express server, email sending now lives in `api/`, which Vercel
automatically deploys as serverless functions alongside your static frontend:
- `api/send-email.js` — generic email send
- `api/notify-feedback.js` — emails you when someone submits the feedback form
  (wired up in `src/pages/Home.jsx`, best-effort/non-blocking, calls `/api/notify-feedback`)

Your `RESEND_API_KEY` never reaches the browser — it only exists inside these serverless
functions, which run server-side.

> Note: this only sends **your own custom emails** (e.g. feedback notifications). It does
> **not** replace Supabase's built-in signup-confirmation emails — those are sent internally
> by Supabase Auth. To route those through Resend too, configure SMTP under **Supabase
> Dashboard → Authentication → Emails → SMTP Settings** (host: smtp.resend.com, port 465,
> user: `resend`, password: your Resend API key).

## Local development

```bash
npm install
cp .env.example .env    # already pre-filled, just verify the Supabase keys
```

The `api/` functions only run under the Vercel CLI, not plain `vite dev`. Two options:

```bash
npm run dev          # frontend only, http://localhost:8080 — /api calls will 404 locally
npm run dev:vercel   # frontend + api/ functions together, via `vercel dev`
```

`vercel dev` will ask you to link the project the first time — just follow the prompts.
It reads `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `FEEDBACK_NOTIFY_EMAIL` from your
root `.env` automatically.

## Deploying to Vercel

1. Push this repo to GitHub
2. Import it in Vercel — it auto-detects Vite, zero config needed
3. Add these in **Vercel → Project → Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_GROQ_API_KEY`
   - `RESEND_API_KEY`
   - `RESEND_FROM_EMAIL`
   - `FEEDBACK_NOTIFY_EMAIL`
4. Deploy — `api/*.js` files are automatically deployed as serverless functions at
   `/api/send-email` and `/api/notify-feedback`, same origin as your frontend.

## Structure
```
src/
  components/   AppLayout, Sidebar, ProtectedRoute
  context/      AuthContext
  lib/          supabase.js, groq.js, utils.js
  pages/        Home, Login, Signup, Dashboard, AddEntry, Scanner, Diet
api/
  send-email.js, notify-feedback.js   Vercel Serverless Functions (Resend)
supabase/
  schema.sql, migrations/   your DB schema + RLS policies
```
