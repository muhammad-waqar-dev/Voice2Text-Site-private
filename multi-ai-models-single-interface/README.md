# multi-ai-models-single-interface

The **MVP concept + waitlist landing page** for Voice2Text — a free, open-source voice-to-text app where users switch between multiple AI models behind **one interface**, with automatic orchestration.

This is a **single static HTML file** (`index.html`) designed to be hosted on **Cloudflare Pages**. It explains the idea, the challenges, the 4 feasible solutions, shows comparison charts, and collects **waitlist signups + votes + comments**.

---

## What's on the page (`index.html`)

| Section | Content |
|---|---|
| Hero + **Jarvis-style diagram** | Animated SVG: a central **Orchestrator** hub connected to multiple model nodes (Whisper, SenseVoice, Qwen3-ASR, Vosk, Kotoba, Groq, Moonshine) |
| What we're building | The single-interface, multi-model vision |
| **Two concepts** | Concept A (user picks model) vs Concept B (AI orchestration), and how they compose |
| Real-world problems | Plain-language definitions + problems for end users (quota, downtime, language, latency, privacy, cost) |
| ⚠️ Shared-API-key trap | Why one `.env` key for a public app fails + the fix table (self-host / per-user limits / orchestrator / BYOK) |
| Challenges | Output normalization, quota/failover, licensing, abuse, privacy, cost |
| **4 solutions** | ① Free-Cloud ($3) · ② CPU Self-Host ($12) · ③ Hybrid ⭐ ($25) · ④ GPU ($120) — with limitations, use cases, price bands |
| **Charts** (inline SVG) | Pricing bar · Performance/accuracy bar · Multi-factor radar · Overall ranking · **live User-Likes** |
| **Vote + comment slider** | Tap-to-vote (updates the likes chart) + a sliding testimonial carousel + **5-star rating** |
| **Waitlist form** | Email + preferred solution + language + goal |

> ✅ **Zero dependencies.** Everything — text, the animated diagram, the charts (hand-rolled inline SVG), voting, comments, and forms — is self-contained and works **fully offline**. No CDN, no build step, no internet required to view.

---

## Demo mode vs. live mode

Open `index.html` directly and it runs in **DEMO mode**: votes, comments, and waitlist entries are stored in the browser's `localStorage`. Nothing is sent anywhere.

To go **live**, deploy the backend in [`../waitingList-service/`](../waitingList-service/) (Supabase + Resend), then fill in the `CONFIG` block near the bottom of `index.html`:

```js
const CONFIG = {
  supabaseUrl:     "https://<your-project>.supabase.co",
  supabaseAnonKey: "<your-anon-key>",
  waitlistFn:      "https://<your-project>.supabase.co/functions/v1/join-waitlist",
  feedbackFn:      "https://<your-project>.supabase.co/functions/v1/submit-feedback"
};
```
Once `waitlistFn` is set, the page leaves demo mode and POSTs to your backend automatically.

---

## Deploy to Cloudflare Pages (static hosting)

**Option 1 — Dashboard (no build):**
1. Push this folder to a Git repo.
2. Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Build command: *(none)* · Output directory: `multi-ai-models-single-interface` (or set this folder as the repo root).
4. Deploy → you get `https://<project>.pages.dev`.

**Option 2 — Wrangler CLI:**
```bash
npm i -g wrangler
wrangler pages deploy multi-ai-models-single-interface --project-name voice2text-waitlist
```

> No build step, no framework — it's a plain static file, which is exactly what Cloudflare Pages serves best.

---

## How the pieces fit

```
[ Cloudflare Pages ]            [ Supabase ]                 [ Resend ]
  index.html (this)  ── POST ──►  Edge Functions  ── email ──►  confirmation
  vote / comment / waitlist        + Postgres tables           to the user
```

- **Cloudflare Pages** → hosts this static page.
- **Supabase** → Postgres tables (`waitlist`, `votes`, `comments`) + Edge Functions (the API).
- **Resend** → sends the waitlist confirmation email.

Backend setup, schema, and function code: see [`../waitingList-service/README.md`](../waitingList-service/README.md).

---

## Editing the 4 solutions / chart numbers

All chart data lives in one `data = {...}` object in the `<script>` of `index.html` (price, speed, accuracy, rank, radar). Edit those arrays to retune the comparison. Solution copy is in the `#solutions` section.

> The scores are **indicative** to aid reasoning, not hard benchmarks — adjust as you gather real numbers and real waitlist feedback.
