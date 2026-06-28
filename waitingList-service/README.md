# waitingList-service

Backend for the [`../multi-ai-models-single-interface/`](../multi-ai-models-single-interface/) landing page.
Collects **waitlist signups, votes, and comments**, and sends a **confirmation email**.

**Stack:** Supabase (Postgres + Edge Functions) · Resend (email) · fronted by Cloudflare Pages (static host).

```
Cloudflare Pages (index.html)
        │  POST (anon key)
        ▼
Supabase Edge Functions ──► Postgres (waitlist / votes / comments)
        │
        └──► Resend ──► confirmation email
```

---

## Folder layout
```
waitingList-service/
├── README.md
├── .env.example
└── supabase/
    ├── schema.sql                      # tables, view, RLS policies
    └── functions/
        ├── join-waitlist/index.ts      # POST email → insert + Resend email
        └── submit-feedback/index.ts    # POST vote OR comment → insert
```

---

## Why this design is safe (the shared-key principle)
- The **browser** only ever holds the **anon public key** (safe to expose).
- The **service-role key** lives **only** inside Edge Functions as a secret — never in the frontend, never committed.
- **RLS is ON** for all tables. The anon role can only **read approved comments / vote counts**; every **write goes through an Edge Function** (which uses the service role to bypass RLS in a controlled way).
- This means there is **no shared third-party API key** exposed to users — consistent with the project's anti-"shared `.env` key" stance (see `core-concept/08-multi-model-orchestration.md`).

---

## Setup (10 minutes)

### 1. Create the project & install CLI
```bash
npm i -g supabase
supabase login
supabase link --project-ref <YOUR-PROJECT-REF>
```

### 2. Create the tables
Open **Supabase Studio → SQL Editor**, paste [`supabase/schema.sql`](supabase/schema.sql), run it.
(Or: `supabase db push` if you manage migrations.)

### 3. Set secrets (Resend + service role)
Create a free key at [resend.com](https://resend.com), then:
```bash
supabase secrets set \
  RESEND_API_KEY=re_xxx \
  FROM_EMAIL="Voice2Text <onboarding@resend.dev>" \
  SERVICE_ROLE_KEY=<your-service-role-key>
```
> `SUPABASE_URL` is provided to functions automatically; `SERVICE_ROLE_KEY` is set explicitly so the function can bypass RLS for inserts.

### 4. Deploy the functions
```bash
supabase functions deploy join-waitlist   --no-verify-jwt
supabase functions deploy submit-feedback --no-verify-jwt
```
`--no-verify-jwt` lets the public page call them with just the anon key (the functions do their own validation).

### 5. Wire up the frontend
In `../multi-ai-models-single-interface/index.html`, fill the `CONFIG` block:
```js
const CONFIG = {
  supabaseUrl:     "https://<ref>.supabase.co",
  supabaseAnonKey: "<anon-key>",
  waitlistFn:      "https://<ref>.supabase.co/functions/v1/join-waitlist",
  feedbackFn:      "https://<ref>.supabase.co/functions/v1/submit-feedback"
};
```
The page automatically leaves demo mode once `waitlistFn` is set.

---

## API contract

### `POST /functions/v1/join-waitlist`
```json
{ "email": "you@example.com", "preferred_solution": "hybrid", "language": "Japanese", "goal": "Best balance" }
```
→ `{ "ok": true }` (also upserts the row and sends a Resend email)

### `POST /functions/v1/submit-feedback`
```json
{ "type": "vote", "solution": 2 }
```
→ `{ "ok": true, "counts": [{ "solution": 2, "likes": 12 }, ...] }`
```json
{ "type": "comment", "name": "Wei", "solution": 2, "rating": 9, "comment": "Hybrid is perfect." }
```
→ `{ "ok": true }`

---

## Reading the data
- **Waitlist:** Studio → Table editor → `waitlist`, or `select * from waitlist order by created_at desc;`
- **Vote tally:** `select * from vote_counts;`
- **Comments:** `select * from comments order by created_at desc;`
- Export waitlist to CSV from the Table editor for outreach.

---

## Production hardening (before real launch)
- [ ] Replace `Access-Control-Allow-Origin: *` with your exact Pages domain in both functions.
- [ ] Add per-IP rate limiting (Supabase + a counter table, or Cloudflare Turnstile/Rate Limiting on the Pages side) to stop vote/comment spam.
- [ ] Set comments `approved` default to `false` and moderate before they show.
- [ ] Verify a sending domain in Resend (don't ship with `onboarding@resend.dev`).
- [ ] Add a privacy notice + unsubscribe link (the waitlist stores personal data — GDPR).
- [ ] Add a unique constraint / hash check on `votes.voter_hash` if you want stricter one-vote-per-device.
