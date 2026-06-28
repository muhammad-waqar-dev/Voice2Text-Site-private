# 🎙️ Voice2Text — Project README & Resume Guide

> **⭐ START HERE.** This file is the single source of truth for the whole project **and** the "how to resume with Claude" guide. If you close VS Code / Claude and come back later, read this first — then tell Claude what's written in the **"How to resume"** section below.

_Last updated: 2026-06-28_

---

## 🔄 How to resume in a new Claude session (READ THIS FIRST)

When you reopen Claude in VS Code the next day, **paste this prompt**:

```
Read README.md and the whole core-concept/ folder — that's the full context for this project.
We're building Voice2Text: a free, open-source, multi-language (CN/JP first-class) voice-to-text
app where users pick any AI model and an orchestrator auto-fails-over. So far we've finished the
concept/research docs (core-concept/01-09), a premium multi-page marketing + waitlist site in
multi-ai-models-single-interface/public-site/ (36 mobile + 36 desktop mockups, separate waitlist &
privacy pages, shared ../assets), and a Supabase+Resend backend scaffold in waitingList-service/.
Continue from the "What's next" section of the README.
```

Why this works:
- **`core-concept/`** holds all research/architecture as durable notes (so we don't re-research — saves tokens).
- This **README** holds status + decisions + how everything fits together.
- Claude also keeps a **memory folder** (see §12) that auto-loads key facts each session.

> Tip: keep decisions in writing here. If we change direction, update the **"Key decisions"** and **"What's next"** sections so the next session starts from truth, not guesswork.

---

## 1. What this project is (the vision)

A **free** voice-to-text (speech recognition / ASR) app for **web + mobile**, built on **multiple free, open-source AI models** — not just one. The end user can **switch models freely** (a Chinese model, a Japanese model, Whisper, anything), and a smart **orchestrator** keeps it working when a model goes down or hits its daily quota.

**Hard constraints (do not violate):**
- ✅ **Free** + **open-source**, ideally **no credit card** required.
- ✅ **Multi-language**, with **Chinese & Japanese** first-class.
- ✅ **Public, multi-user** app → **never ship one shared API key** (see §4).
- ✅ Keep the ASR engine behind a **swappable interface** (model = config, not architecture).

---

## 2. Current status (honest snapshot)

| Area | Status | Where |
|------|--------|-------|
| Requirements, R&D, model research | ✅ Done | `core-concept/01,02,03,06,07` |
| Architecture + multi-model orchestration design | ✅ Done | `core-concept/04,05,08` |
| Model comparison (incl. 2026 frontier models) | ✅ Done | `core-concept/02` + `core-concept/models-comparison.html` |
| Supported-languages list + routing | ✅ Done | `core-concept/09` |
| **SEO** (meta, OG, Twitter, JSON-LD, sitemap, robots, og-image) | ✅ Done | `public-site/`, `assets/og-image.svg`, `core-concept/10` |
| **Static site — multi-page** (nav + footer on every page) | ✅ Built (premium theme) | `multi-ai-models-single-interface/public-site/` |
| Separate **waitlist** page + **privacy** page | ✅ Done | `public-site/waitlist.html`, `public-site/privacy.html` |
| Searchable **country** dropdown + fixed native dropdowns | ✅ Done | waitlist form (`app.js` `COUNTRIES`) |
| Logo, favicon, **36 mobile + 36 desktop** mockups (SVG, full app flow) | ✅ Done | `assets/mobile/`, `assets/web/` |
| App-preview **slider/carousel** (Mobile/Desktop tabs) | ✅ Done | `app.js` `MOBILE_SHOTS`/`WEB_SHOTS` |
| **Backend: waitlist + voting + comments** (Supabase + Resend) | ✅ Built — 3 Edge Functions (`join-waitlist`, `submit-feedback`, **`get-feedback`**) + schema (incl. `country`) + RLS | `waitingList-service/` |
| Frontend ↔ backend wiring (live load, success cards, loading states) | ✅ Built (activates when CONFIG filled; demo-mode otherwise) | `assets/app.js` |
| Form validation + **TDD tests** (email regex, required fields) | ✅ Done — `npm test` (7 passing) | `assets/validate.js`, `tests/` |
| Mandatory fields (red asterisk + inline errors) | ✅ Done | waitlist + comment forms |
| The actual **Voice2Text app** (web/mobile/backend) | ❌ Not started | — (next phase) |
| Live Supabase wiring / deploy to Cloudflare Pages | ⏳ Pending your accounts | see §9 |

> **In one line:** the *concept, research, multi-page marketing/waitlist site, and backend scaffold* are done. The *real STT app* is the next build.

---

## 3. Repository structure (what every folder is)

```
Voice2Text/
├── README.md                         ← THIS FILE (start here / resume guide)
├── .gitignore                        ← covers Node/RN/Flutter/Python/Java/AI weights/secrets
├── LICENSE
│
├── core-concept/                     ← 🧠 KNOWLEDGE BASE (durable notes; read to avoid re-research)
│   ├── README.md                     ← index of the docs below
│   ├── 01-requirements-gathering.md  ← functional/non-functional reqs, MVP scope
│   ├── 02-stt-models-comparison.md   ← EVERY free/OSS STT model (+ models-comparison.html table)
│   ├── 03-rnd-recommendations.md     ← trade-offs + recommended model picks
│   ├── 04-tech-stack-architecture.md ← both stack options, engine interface, API contract
│   ├── 05-build-phases.md            ← phased delivery plan (Phase 0→6)
│   ├── 06-sources-references.md      ← all research source links
│   ├── 07-whisper-free-guide.md      ← free Whisper (3 no-card routes + code)
│   ├── 08-multi-model-orchestration.md ← user-switchable models + auto-failover + shared-key fix + risks
│   ├── 09-supported-languages.md     ← 🌍 supported languages (Whisper 99 + CN dialects) + routing
│   └── 10-seo-analysis.md            ← SEO checklist + the <head> meta block + keyword notes
│
├── multi-ai-models-single-interface/ ← 🌐 the STATIC SITE (deploy to Cloudflare Pages)
│   ├── README.md                     ← deploy + config notes
│   ├── package.json                  ← `npm test` (Node built-in test runner)
│   ├── .env / .env.example           ← FRONTEND config (Supabase URL, anon key, fn URLs) — public-safe; .env git-ignored
│   ├── tests/validate.test.js        ← TDD: email-regex + required-field tests (7 passing)
│   ├── assets/                       ← shared by ALL pages (one source of truth)
│   │   ├── styles.css   app.js       ← all CSS / all JS (charts, voting, comments, dropdowns, gallery, forms)
│   │   ├── validate.js               ← shared form validators (UMD) — used by app.js AND the tests
│   │   ├── logo.svg  logo-mark.svg  favicon.svg  og-image.svg
│   │   ├── mobile/                   ← 36 mobile mockups (mobile-1..36.svg)
│   │   └── web/                      ← 36 desktop mockups (web-1..36.svg)
│   ├── public-site/                  ← 🚪 PUBLIC PAGES (each standalone; nav + footer; use ../assets)
│   │   ├── index.html                ← full landing page (all sections, the App-preview slider) + SEO meta + JSON-LD
│   │   ├── hero / build / concept / problems / vote .html  ← individual section pages
│   │   ├── waitlist.html             ← separate waitlist page (every "Join" → here; Country dropdown; SEO meta)
│   │   ├── privacy.html              ← privacy policy page (linked in nav + footer)
│   │   ├── sitemap.xml  robots.txt   ← SEO
│   └── Solution/                     ← deep-dive section pages (use ../assets)
│       └── sharedkey / solutions / charts / preview / features .html
│
├── waitingList-service/              ← ⚙️ BACKEND for the site (Supabase + Resend)
│   ├── README.md                     ← 10-min setup guide
│   ├── .env / .env.example           ← secrets (.env is git-ignored; fill with real keys)
│   ├── .gitignore
│   └── supabase/
│       ├── schema.sql                ← waitlist (email, country, lang, goal) / votes / comments + RLS
│       └── functions/                ← join-waitlist (+Resend email) · submit-feedback (vote/comment) · get-feedback (live data)
│
└── assests/Web Dashboard/            ← user-provided reference images (.jfif) [note: folder name is "assests"]
```

> **Entry point of the site = `multi-ai-models-single-interface/public-site/index.html`.** All pages share `../assets/styles.css` + `../assets/app.js` (edit those once and every page updates).

---

## 4. The core concept (summary — full detail in `core-concept/08`)

**Two separate ideas that compose:**
- **Concept A — User picks the model:** a Model Picker + Engine Registry. Easy once every engine sits behind one interface.
- **Concept B — AI Orchestration:** an AI Gateway/Router (like **LiteLLM** / **Portkey**, both open-source) with health checks, circuit breakers, and **fallback chains** that auto-switch when a model fails or runs out of quota.
- **Together:** user sets a *preference*; orchestrator *honors it but auto-falls-back*.

**⚠️ The shared-API-key trap (most important risk):** one key in `.env` for a public app = quota burns for everyone, abuse kills the app, key leaks, and most free tiers' ToS forbid it. **Fix = combine:**
1. ⭐ **Self-host the open-source models** → no key, no per-day quota (you pay compute).
2. **Per-user rate limit (Redis)** → caps your compute cost / abuse.
3. **Orchestrator** → model choice + auto-failover.
4. **Optional BYOK** → users paste *their own* key (encrypted) for cloud speed → their quota, not yours.

**The 4 feasible solutions (voted on in the landing site):**
| # | Solution | ~Cost/mo | Best for |
|---|----------|----------|----------|
| ① | Free-Cloud Orchestrator (free tiers + BYOK) | $3 | Launch fast, tiny budget |
| ② | CPU Self-Host (one VPS) | $12 | Privacy, budget |
| ③ | **Hybrid Smart-Router** ⭐ (self-host + cloud burst) | $25 | **Recommended** balance |
| ④ | GPU Powerhouse (dedicated/serverless GPU) | $120 | Scale / real-time |

---

## 5. Models considered (full table in `core-concept/02`)

- **Default / workhorse:** **Whisper** (MIT, 99+ langs, free 3 ways — Groq API/self-host/in-browser; see `07`).
- **Best new multilingual + CN:** **Qwen3-ASR** (Apache-2.0, 52 langs + 22 Chinese dialects, ~92 ms TTFT).
- **Most accurate open-weights:** **Voxtral** (Mistral, Apache-2.0). **Top leaderboard:** IBM Granite, NVIDIA Canary-Qwen.
- **CN/JP specialists:** **SenseVoice**, **Paraformer** (Chinese); **Kotoba-Whisper**, **ReazonSpeech** (Japanese).
- **Offline / edge:** **Vosk** (~50 MB, Android/iOS/Java), **Moonshine** (<200 ms).
- **Frontier audio LLMs:** **Kimi-Audio** (Moonshot), **GLM-4-Voice** (Zhipu), **Qwen3-Omni**.
- **DeepSeek:** ❌ has **no STT model** (it's an LLM/OCR company). Only useful as an **optional LLM post-processing** step (punctuate/summarize/translate the transcript) — not as the transcriber.
- ⚠️ **Licensing:** prefer MIT/Apache/CC-BY for a public app. Avoid CC-BY-NC (e.g., SeamlessM4T, some MMS).

---

## 6. Tech stack

Two options were scoped (`core-concept/04`). **Chosen direction for the real app:**
> **Option A — React (web) + Flutter (mobile) + Python (backend).** (User confirmed: "create the web, mobile app with **Python backend**.") Python is best for self-hosting OSS models. Keep the ASR engine behind one interface so frontends are swappable.

- **Landing site** (already built): plain static HTML/CSS/JS (zero dependencies), hosted on **Cloudflare Pages**.
- **Waitlist backend** (already scaffolded): **Supabase** (Postgres + Edge Functions) + **Resend** (email).

---

## 7. Design system (for the landing site)

Final look after 3 iterations (history matters — don't regress):
- ❌ v1 dark **blue/cyan** → rejected ("blue not professional").
- ❌ v2 **cream/beige** → rejected ("too dull").
- ✅ **v3 (current): premium violet→fuchsia gradient.**

**Tokens:**
- Brand gradient: `linear-gradient(135deg,#7c5cff,#a64bff 55%,#ff5fa2)` (violet→purple→fuchsia).
- Dark sections: `#0b0a14`; light base `#fff` / soft `#f7f7fb`; ink `#12101e`; gray `#65627c`.
- Chart palette: violet `#7c5cff`, pink `#ff5fa2`, teal `#2dd4bf`, amber `#ffae57`.
- Type: bold modern sans (`Segoe UI`/system-ui), big tight headings. **No serif** (felt dull).
- **Logo:** gradient squircle + white mic + glossy sheen; wordmark "Voice**2**Text" (the "2" is gradient).
- **Animation:** animated aurora blobs (hero + waitlist), scroll-reveal fade-up, stat count-up, floating phone, flowing orchestrator diagram, hover lifts, pulsing **🚀 Join** CTA. All respect `prefers-reduced-motion`.
- Charts are **hand-rolled inline SVG** (no Chart.js / no CDN → fully offline).

---

## 8. What's built (deliverables) & how to view

- **Site:** open `multi-ai-models-single-interface/public-site/index.html` in a browser. Works fully offline in **DEMO mode** (votes/comments/waitlist stored in `localStorage`). Multi-page: every page has a top **nav (logo→Home, Privacy, Join)** + **footer**.
- **Pages:** `index` (full landing) · `hero/build/concept/problems/vote` (section pages) · `waitlist` (separate page — all "Join" buttons open it; has a **searchable Country dropdown**) · `privacy` · plus `Solution/` deep-dives (sharedkey, solutions, charts, preview, features).
- **Mockups:** **36 mobile + 36 desktop** screens (onboarding → record → transcribe → edit/translate/export → features → settings) as SVG, shown in the "App preview" **slider/carousel** with side arrows + Mobile/Desktop tabs, rendered from `MOBILE_SHOTS`/`WEB_SHOTS` in `assets/app.js`.
- **Forms:** waitlist (email **required** with red asterisk + inline validation, then a **success card**) and the comment form (comment **required**). All validation uses `assets/validate.js` (unit-tested).
- **Backend:** `waitingList-service/` — schema (incl. `country`) + **3** Edge Functions (`join-waitlist` + Resend email, `submit-feedback`, `get-feedback`); the frontend pulls **live** vote counts + comments and shows success/loading states once `CONFIG` is filled (see §9). Until then it runs in demo mode.
- **Tests:** `cd multi-ai-models-single-interface && npm test` (Node's built-in runner) — 7 tests covering the email regex + required-field validators.

---

## 9. How to run / deploy

**Preview the site (now):** double-click `multi-ai-models-single-interface/public-site/index.html`.

**Go live (when ready):**
1. Create a free **Supabase** project → run `waitingList-service/supabase/schema.sql`.
2. Create a free **Resend** API key.
3. `supabase secrets set RESEND_API_KEY=… FROM_EMAIL=… SERVICE_ROLE_KEY=…`
4. Deploy all 3 functions: `supabase functions deploy join-waitlist --no-verify-jwt` (also `submit-feedback`, `get-feedback`).
5. Fill the `CONFIG` block at the top of `assets/app.js` with `supabaseUrl`, `supabaseAnonKey`, `waitlistFn`, `feedbackFn`, **`feedbackGetFn`** → the site leaves demo mode and uses live data automatically. (Those values are documented in `multi-ai-models-single-interface/.env.example`.)
6. Deploy `multi-ai-models-single-interface/` to **Cloudflare Pages** (no build step) — set the site root/entry to `public-site/index.html`. Full steps in `multi-ai-models-single-interface/README.md` + `waitingList-service/README.md`.

**Run tests:** `cd multi-ai-models-single-interface && npm test` (needs Node 18+; uses the built-in test runner).

### 🔑 Secrets / env files (two, split by trust)
| File (git-ignored; `.example` is committed) | Holds | Where used |
|---|---|---|
| `multi-ai-models-single-interface/.env` | **Frontend, public-safe:** Supabase URL + **anon** key + the 3 function URLs | mirror into `CONFIG` in `assets/app.js` (static site doesn't read .env at runtime) |
| `waitingList-service/.env` | **Server-only secrets:** Supabase **service-role** key, **Resend** API key, FROM_EMAIL | `supabase secrets set …` for the Edge Functions |

> 🔒 **Never** put the service-role or Resend key in the frontend `.env` — only the anon key + URLs (those are designed to be public; RLS protects the data).

---

## 10. ✅ What's next (resume the work here)

Pick up from any of these (roughly in order):

- [ ] **Wire the live waitlist:** create Supabase + Resend, deploy functions, fill `CONFIG`, deploy site to Cloudflare Pages.
- [ ] (Optional) Export SVG mockups → PNG for social/OG/app-store previews.
- [ ] **Start the real app — Phase 1 backend** (`core-concept/05`): Python **FastAPI** ASR gateway with the **engine interface**, a **GroqWhisper** engine + **faster-whisper** self-host fallback, audio decode→16 kHz mono, chunking, `/api/transcribe`. Test EN + CN + JP clips.
- [ ] **Phase 2 web app** (React + Vite): record/upload, language picker, transcript, copy/export.
- [ ] **Phase 3 robustness:** orchestrator (fallback chains + quota guard), per-user rate limiting (public-readiness).
- [ ] **Phase 4 mobile** (Flutter): same backend.
- [ ] **Phase 5** CN/JP routing (SenseVoice/Kotoba) + BYOK screen.

---

## 11. Key decisions & constraints (so we don't re-litigate)

- Free + open-source + **no shared key** (self-host + per-user limits + optional BYOK).
- Multi-model + **user-switchable** + **auto-failover orchestration** (Concept A + B).
- CN/JP first-class. Whisper default; Qwen3-ASR/SenseVoice/Kotoba for CN/JP.
- App stack = **Option A: React + Flutter + Python**.
- Design = **premium violet→fuchsia gradient** (NOT blue, NOT dull cream); animated; bold sans.
- DeepSeek = not an STT model (LLM post-processing only). Qwen = covered (Qwen3-ASR).
- Charts/site = zero-dependency, offline-capable.

---

## 12. Where Claude's memory lives

Claude keeps durable cross-session notes in its memory folder (auto-loaded each session):
`C:\Users\muhammad Waqar\.claude\projects\…-Voice2Text\memory\` (indexed by `MEMORY.md`).
It currently records: the project goals/constraints, the chosen stack, and the design preferences.
**You don't have to manage this** — but if memory and this README ever disagree, **this README wins** (update memory to match).
