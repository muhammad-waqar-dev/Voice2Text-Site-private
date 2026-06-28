# 03 — R&D Findings & Recommendations

> What the research means in practice, and the concrete picks for Voice2Text. Built on [02-stt-models-comparison.md](02-stt-models-comparison.md).

---

## 1. The core insight

> **Decouple the engine from the app.** Define one internal interface — `transcribe(audio, language) → { text, segments, language }` — and put every engine (Groq, Whisper self-host, Vosk, …) behind it. Then "which model is best" becomes a config choice, not an architecture decision. This single decision protects you from free-tier changes and lets you mix engines per language.

```
[ Web / Mobile ]  →  [ Backend ASR Gateway ]  →  ┌ Groq Whisper (default, cloud, free) ┐
                          (one interface)         ├ faster-whisper (self-host fallback)  ┤
                                                  ├ SenseVoice / Paraformer (CN)         ┤
                                                  ├ Kotoba-Whisper (JP)                  ┤
                                                  └ Vosk / Moonshine (on-device/offline) ┘
```

---

## 2. Recommended picks

### 🥇 Primary (MVP) — **Groq Whisper `large-v3` (cloud, free)**
- **Why:** No credit card to start, generous free tier (~2,000 req/day, ~7,200 audio-sec/hour), Whisper-large accuracy, and *very* fast. Zero infra/GPU to manage.
- **Covers:** EN + CN + JP + 96 more out of the box.
- **Watch:** Batch only (no live streaming), ~25 MB file cap, quota is per-day → throttle + fallback.

### 🥈 Fallback / privacy / unlimited — **`faster-whisper` (self-hosted)**
- **Why:** Same Whisper models, ~4× faster & ~half the RAM of vanilla; runs INT8 on CPU. No quota, full privacy, free forever.
- **Use when:** Groq quota exhausted, user wants offline/private, or you outgrow free tiers.
- **Model default:** `large-v3-turbo` (near-large accuracy, ~8× faster) on GPU; `small`/`base` INT8 on CPU-only hosts.

### 🥉 Language specialists (optional accuracy/speed boosts)
- **Chinese:** **SenseVoice-Small** or **Paraformer** (FunASR) — Mandarin-tuned, ~15× faster than Whisper-large.
- **Japanese:** **Kotoba-Whisper** or **ReazonSpeech**; SenseVoice also strong for JP.
- Route by selected/detected language: `zh → SenseVoice`, `ja → Kotoba-Whisper`, else `Whisper`.

### 📱 On-device / offline mobile (later phase) — **Vosk** (or **Moonshine**)
- **Vosk:** ~50 MB models, streaming, official **Android/iOS/Java/Python/Node** bindings → fits both tech stacks. Lower accuracy but works with no network.
- **Moonshine:** newer, <200 ms latency, runs on phones/edge; great for live commands.

### 🧪 Phase-0 throwaway prototype — **Web Speech API**
- Built into Chrome/Edge, free, no key, live partials. Prove the UX in an afternoon; not the production engine.

---

## 3. Decision rationale (trade-offs considered)

| Decision | Chosen | Rejected alt. | Reason |
|---|---|---|---|
| Cloud vs self-host first | **Cloud (Groq)** | Self-host Whisper | Faster to ship, $0, no GPU; self-host stays as fallback |
| Default model | **Whisper large-v3** | Parakeet/Canary | Whisper = best multilingual incl. CN/JP; NeMo is English-centric |
| CN/JP strategy | Whisper default **+ specialist routing** | Whisper only | Specialists are faster/cheaper and slightly better on CN/JP |
| Offline engine | **Vosk** | DeepSpeech/Coqui | Vosk maintained, tiny, mobile bindings; Coqui/DeepSpeech unmaintained |
| Avoid | Google/Azure/OpenAI for core | — | Require credit card → breaks the "no card" goal (keep only as opt-in) |

---

## 4. Free hosting options (so the whole thing stays $0)

| Layer | Free option(s) | Notes |
|---|---|---|
| **Python backend** | Hugging Face **Spaces**, **Render** free, **Railway** trial, **Fly.io**, Google Cloud Run free tier | HF Spaces can even host a Whisper model directly |
| **Java backend** | **Render**, **Railway**, **Fly.io**, Koyeb | Spring Boot fat-jar deploys fine |
| **React web** | **Vercel**, **Netlify**, **Cloudflare Pages**, GitHub Pages | All free for static/SPA |
| **Mobile** | Build locally; distribute via **Expo (RN)** / Firebase App Distribution / TestFlight (dev) | Store fees only when publicly publishing |
| **DB (if needed)** | **Supabase**, **Neon**, Firebase free tier | For history/accounts later |
| **Model weights** | Hugging Face Hub (download at deploy) | Don't commit weights to git (see `.gitignore`) |

---

## 5. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Free quota runs out | Pluggable engine + self-hosted `faster-whisper` fallback; client-side rate limiting |
| Provider changes/kills free tier | Engine interface → swap in minutes |
| Long audio > 30 s window | Backend VAD-based chunking + overlap stitching |
| Noisy/accented audio → poor WER | Use large-v3 for hard cases; add noise-reduction preprocessing |
| Whisper hallucination on silence | Run VAD; drop empty segments |
| Cold starts on free hosting | Keep a warm endpoint / accept first-call latency / pre-warm |
| Secret leakage | Keys server-side only; `.env` git-ignored; never in mobile bundle |
| CN/JP encoding issues | UTF-8 everywhere; test with real CN/JP samples early |

---

## 6. Validation experiments to run in Phase 1 (R&D backlog)

1. Benchmark **Groq vs faster-whisper(local)** on the same 5 clips (EN/CN/JP) → record WER + latency.
2. Test **SenseVoice/Kotoba-Whisper** vs Whisper-large on CN/JP clips → confirm the routing is worth it.
3. Measure **chunking** quality on a 5-min file (boundary word loss?).
4. Confirm **16 kHz mono resampling** pipeline on both web (MediaRecorder) and mobile.
5. Verify **free quota math** holds for expected usage; design the fallback trigger.

> Record results back into this file under a "Results" section as you go.
