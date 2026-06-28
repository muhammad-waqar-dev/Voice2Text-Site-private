# multi-ai-models-single-interface

The **MVP concept + waitlist site** for Voice2Text — a free, open-source voice-to-text app where users switch between multiple AI models behind **one interface**, with automatic orchestration.

> 📖 **The full project README lives at the repo root: [`../README.md`](../README.md).** This file only covers what's specific to this folder.

---

## Layout

```
multi-ai-models-single-interface/
├── assets/            Source assets — styles.css, app.js, validate.js,
│                      logo/favicon/og-image, app.PNG, mobile/ (36 svg), web/ (36 svg)
├── site/   🌍         THE DEPLOYABLE SITE (self-contained, bundles its own assets/)
│   ├── index.html         landing page (hero · concept · solutions · app preview · charts · vote)
│   ├── waitlist.html      waitlist signup
│   ├── privacy.html       privacy notice
│   ├── *.html             section source fragments used to assemble the landing page
│   ├── assets/            bundled copy of ../assets
│   └── robots.txt · sitemap.xml
├── tests/             unit tests for the form validators
├── package.json       `npm test` → node --test
└── .env.example       frontend config template (mirrored into CONFIG in assets/app.js)
```

It's a **zero-dependency static site** — text, the animated orchestrator diagram, the charts (hand-rolled inline SVG), voting, comments, and forms are all self-contained and work **fully offline**. No CDN, no build step.

---

## Preview & test

```bash
# Preview — open in a browser (runs in demo mode: data stored in localStorage)
site/index.html

# Test the validators
npm test          # Node 18+
```

---

## Demo mode vs. live mode

With an empty `CONFIG`, the site runs in **demo mode** (votes/comments/waitlist stored in `localStorage`). To go live, deploy [`../waitingList-service/`](../waitingList-service/) and fill the `CONFIG` block at the **top of [`assets/app.js`](assets/app.js)**:

```js
const CONFIG = {
  supabaseUrl:     "https://<your-project>.supabase.co",
  supabaseAnonKey: "<your-anon-key>",
  waitlistFn:      "https://<your-project>.supabase.co/functions/v1/join-waitlist",
  feedbackFn:      "https://<your-project>.supabase.co/functions/v1/submit-feedback",
  feedbackGetFn:   "https://<your-project>.supabase.co/functions/v1/get-feedback"
};
```

The page automatically leaves demo mode once `waitlistFn` is set.

---

## Deploy (Cloudflare Pages, no build)

Deploy the **`site/`** folder as the root/output directory:

```bash
npm i -g wrangler
wrangler pages deploy site --project-name voice2text
```

Or connect the repo in the Cloudflare dashboard with **build command: none** and **root directory: `multi-ai-models-single-interface/site`**.

---

## Editing the solutions / chart numbers

Chart data lives in a single `data = {...}` object in [`assets/app.js`](assets/app.js) (price, speed, accuracy, rank, radar) — edit those arrays to retune the comparison. Solution copy lives in the `#solutions` section of `site/index.html`.

> Scores are **indicative** to aid reasoning, not hard benchmarks — adjust as real numbers and waitlist feedback come in.
