<h1 align="center">🎙️ Voice2Text</h1>
<p align="center"><b>Speech to text, in any language — powered by many open-source AI models behind one interface.</b></p>
<p align="center">Free · Open-source · 99+ languages (Chinese &amp; Japanese first-class) · No shared API key</p>

<p align="center">
  <img src="multi-ai-models-single-interface/public-mvp-site/assets/app.PNG" alt="Voice2Text — speech to text in any language" width="860" />
</p>

---

## Overview

**Voice2Text** is a free, open-source voice-to-text (ASR) product for **web and mobile**. Instead of locking into a single engine, the user can **switch between multiple AI models** — a Chinese model, a Japanese model, Whisper, and more — all behind **one clean interface**. A smart **orchestrator** keeps transcription working even when an individual model goes down or hits its daily quota.

This repository currently contains the **MVP marketing + waitlist site** (with a full interactive app preview), the **research/architecture knowledge base**, and the **waitlist backend** (Supabase + Resend). The production transcription app is the next phase.

**Design principles**
- **Free + open-source**, ideally **no credit card** required.
- **Multi-language**, with **Chinese & Japanese** first-class.
- **Public & multi-user safe** — never ship one shared API key (see [How it works](#how-it-works)).
- The ASR engine sits behind a **swappable interface** — the model is configuration, not architecture.

---

## Key features

- 🔀 **Pick any model** — a registry of open-source engines (Whisper, Qwen3-ASR, SenseVoice, Kotoba-Whisper, Vosk, Moonshine…), selectable per language.
- 🛟 **Auto-failover orchestration** — if a model is down or over quota, requests fall back down a per-language chain (the LiteLLM / Portkey pattern).
- 🌍 **99+ languages** incl. 22 Chinese dialects — see [`core-concept/09`](core-concept/09-supported-languages.md).
- 🔒 **No shared-key trap** — self-host the open-source models (no per-day quota) + per-user limits + optional BYOK.
- 🖥️ **Polished marketing site** — animated, responsive, zero-dependency static site with a **72-screen app preview** (36 mobile + 36 desktop), comparison charts, voting, testimonials, and a waitlist.
- ⚙️ **Working backend** — Supabase (Postgres + Edge Functions) + Resend email for the waitlist, votes, and comments, with live data and validated forms.

---

## App preview

The site ships a complete **concept design** of the product — **36 mobile + 36 desktop** screens covering the full journey (onboarding → record → transcribe → edit / translate / export → settings), shown in a slider/carousel with Mobile/Desktop tabs. Open the site (below) and visit **App preview**.

---

## How it works

Two ideas that compose (full detail in [`core-concept/08`](core-concept/08-multi-model-orchestration.md)):

- **Concept A — User picks the model:** a *Model Picker + Engine Registry*. Trivial once every engine sits behind one interface.
- **Concept B — AI Orchestration:** an *AI Gateway / Router* with health checks, circuit breakers, and **fallback chains** that auto-switch when a model fails or runs out of quota.
- **Together:** the user expresses a *preference*; the orchestrator *honors it but auto-falls-back*.

> **The shared-API-key trap (the key risk for a public app):** a single key in `.env` means one free quota burns for everyone, one abuser kills the app, the key leaks, and most free tiers' ToS forbid it. **Fix:** ⭐ self-host the open-source models (no key, no per-day quota) + per-user rate limiting + an orchestrator + optional **BYOK** (users bring their own key — their quota, not yours).

**Four feasible architectures** (compared and voted on in the site):

| # | Solution | ~Cost/mo | Best for |
|---|----------|----------|----------|
| ① | Free-Cloud Orchestrator (free tiers + BYOK) | $3 | Launch fast, tiny budget |
| ② | CPU Self-Host (one VPS) | $12 | Privacy, budget |
| ③ | **Hybrid Smart-Router** ⭐ (self-host + cloud burst) | $25 | **Recommended** balance |
| ④ | GPU Powerhouse (dedicated / serverless GPU) | $120 | Scale / real-time |

---

## Models considered

Full comparison (params, window, quota, languages, speed, accuracy, license) in [`core-concept/02`](core-concept/02-stt-models-comparison.md).

- **Default workhorse:** **Whisper** (MIT, 99+ langs; free via Groq API / self-host / in-browser).
- **Best new multilingual + Chinese:** **Qwen3-ASR** (Apache-2.0, 52 langs + 22 Chinese dialects).
- **Most accurate open-weights:** **Voxtral** (Mistral). **Top accuracy:** IBM Granite, NVIDIA Canary-Qwen.
- **CN/JP specialists:** SenseVoice, Paraformer (Chinese); Kotoba-Whisper, ReazonSpeech (Japanese).
- **Offline / edge:** Vosk (~50 MB), Moonshine (<200 ms).
- **Licensing:** prefer MIT/Apache/CC-BY for a public product; avoid CC-BY-NC (e.g., SeamlessM4T).

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Marketing / waitlist site | Static **HTML + CSS + JS** (zero runtime dependencies) → Cloudflare Pages |
| Waitlist backend | **Supabase** (Postgres + Edge Functions) + **Resend** (email) |
| Tests | Node's built-in test runner (`node --test`) |
| Planned product app | **React** (web) · **Flutter** (mobile) · **Python / FastAPI** (backend, self-hosting the OSS models) |

---

## Project structure

```
Voice2Text/
├── core-concept/                     Knowledge base (research, architecture, decisions)
│   ├── 01-requirements-gathering.md      08-multi-model-orchestration.md
│   ├── 02-stt-models-comparison.md       09-supported-languages.md
│   ├── 03-rnd-recommendations.md         10-seo-analysis.md
│   ├── 04-tech-stack-architecture.md     models-comparison.html
│   ├── 05-build-phases.md            ·   06-sources-references.md  ·  07-whisper-free-guide.md
│
├── multi-ai-models-single-interface/ The website (HTML/CSS/JS, zero deps)
│   ├── assets/                       shared source: styles.css, app.js, validate.js,
│   │                                 logo/favicon/og-image, mobile/ (36 svg), web/ (36 svg), app.PNG
│   ├── public-site/   Solution/      working source pages (full set + deep-dives)
│   ├── public-mvp-site/   🌍          PUBLIC deploy — self-contained, trimmed nav (no business pages)
│   ├── private-mvp-site/  🔒          ADMIN deploy  — self-contained, full site (solutions/pricing/architecture)
│   ├── tests/  package.json          unit tests (`npm test`)
│   └── .env / .env.example           frontend config (Supabase URL + anon key + function URLs)
│
└── waitingList-service/              Backend (Supabase + Resend)
    ├── supabase/schema.sql           waitlist (email, country, language, goal) / votes / comments + RLS
    └── supabase/functions/           join-waitlist (+Resend) · submit-feedback (vote/comment) · get-feedback
```

> The two **deployable** sites are `public-mvp-site/` (public) and `private-mvp-site/` (admin) — each is **self-contained** (bundles its own `assets/`) so it can be deployed at its own root as a separate website. `public-site/` + `Solution/` are the original working copies.

---

## Getting started

**Preview locally** — just open the site in a browser (works fully offline in demo mode, with votes/comments/waitlist stored in `localStorage`):

```
multi-ai-models-single-interface/public-mvp-site/index.html
```

**Run the tests:**

```bash
cd multi-ai-models-single-interface
npm test          # Node 18+ (built-in runner) — email-regex + required-field validators
```

---

## Deployment

Each MVP folder is a standalone static site (no build step). Deploy each as its own **Cloudflare Pages** project:

| Folder | Audience | Notes |
|--------|----------|-------|
| `public-mvp-site/` | Public | Trimmed nav; business pages removed |
| `private-mvp-site/` | Investors / buyers (admin) | Full site incl. solutions, pricing, architecture |

**Connect the backend (optional — the site works in demo mode without it):**
1. Create a free **Supabase** project → run `waitingList-service/supabase/schema.sql`.
2. Create a free **Resend** API key.
3. `supabase secrets set RESEND_API_KEY=… FROM_EMAIL=… SERVICE_ROLE_KEY=…`
4. Deploy the 3 functions: `supabase functions deploy join-waitlist --no-verify-jwt` (also `submit-feedback`, `get-feedback`).
5. Fill the `CONFIG` block at the top of `assets/app.js` (`supabaseUrl`, `supabaseAnonKey`, `waitlistFn`, `feedbackFn`, `feedbackGetFn`) — the site then leaves demo mode and uses live data. Values are documented in `.env.example`.

> Set each site's real domain in its `sitemap.xml`, `robots.txt`, and the canonical/OG URLs. Convert `og-image.svg` → PNG (1200×630) and place it at the site root for reliable social previews.

---

## Configuration &amp; secrets

Two env files, split by trust (both git-ignored; the `.example` versions are committed):

| File | Holds | Used by |
|------|-------|---------|
| `multi-ai-models-single-interface/.env` | **Public-safe:** Supabase URL + **anon** key + function URLs | mirrored into `CONFIG` in `assets/app.js` (a static site does not read `.env` at runtime) |
| `waitingList-service/.env` | **Server-only secrets:** Supabase **service-role** key, **Resend** key, `FROM_EMAIL` | `supabase secrets set …` for the Edge Functions |

> 🔒 Never place the service-role or Resend key in the frontend `.env` — only the anon key + URLs (these are designed to be public; row-level security protects the data).

---

## Documentation

The `core-concept/` folder is the project's knowledge base:

| Doc | Topic |
|-----|-------|
| [01](core-concept/01-requirements-gathering.md) | Requirements & MVP scope |
| [02](core-concept/02-stt-models-comparison.md) | Every free/OSS STT model compared |
| [03](core-concept/03-rnd-recommendations.md) | R&D trade-offs & recommended picks |
| [04](core-concept/04-tech-stack-architecture.md) | Tech-stack options, engine interface, API contract |
| [05](core-concept/05-build-phases.md) | Phased delivery plan |
| [07](core-concept/07-whisper-free-guide.md) | Free Whisper — 3 no-card routes |
| [08](core-concept/08-multi-model-orchestration.md) | Multi-model orchestration + shared-key fix + risks |
| [09](core-concept/09-supported-languages.md) | Supported languages + model routing |
| [10](core-concept/10-seo-analysis.md) | SEO checklist & meta |

---

## Roadmap

- [x] Research, model comparison, architecture & orchestration design
- [x] Marketing + waitlist site (multi-page, app preview, charts, voting)
- [x] Backend (Supabase + Resend): waitlist, voting, comments, live data, validated forms
- [x] Tests (email regex + required-field validation)
- [ ] Connect the live waitlist (Supabase + Resend keys) and deploy the two sites
- [ ] **Product app — Phase 1:** Python/FastAPI ASR gateway (engine interface, Groq Whisper + self-hosted `faster-whisper` fallback, 16 kHz resample, chunking)
- [ ] **Phase 2:** React web app (record/upload, language picker, transcript, export)
- [ ] **Phase 3:** orchestrator (fallback chains + quota guard) + per-user rate limiting
- [ ] **Phase 4:** Flutter mobile app
- [ ] **Phase 5:** CN/JP model routing + BYOK

---

## License

See [LICENSE](LICENSE). Open-source models are used under their respective licenses (prefer MIT / Apache-2.0 / CC-BY for commercial use).

<p align="center"><sub>Voice2Text · many AI models, one interface · status: MVP / pre-launch</sub></p>
