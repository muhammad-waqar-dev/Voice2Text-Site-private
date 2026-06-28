# 05 — Phased Build Plan

> How to build Voice2Text incrementally. Each phase ships something usable and de-risks the next. Check items off as you go.

**Guiding principle:** _Smallest thing that works → prove the risky part → widen._ The riskiest parts are (1) audio capture/format, (2) the ASR engine, (3) long-audio chunking. Hit those early.

---

## Phase 0 — Spike / proof of concept (½–1 day)
**Goal:** Confirm speech→text works end-to-end with zero infrastructure.
- [ ] Build a one-page React app using the **Web Speech API** → speak, see text. (Validates UX, no backend.)
- [ ] Separately, get a **Groq API key** (free, no card) and `curl` an audio file to the Whisper endpoint → confirm transcript, incl. one **Chinese** and one **Japanese** clip.
- [ ] Decision checkpoint: confirm **Option A vs B** and primary engine (default: **Option B + Groq**).

**Exit:** You've seen text come out of audio two ways. ✅

---

## Phase 1 — Backend ASR gateway + engine interface (2–4 days)
**Goal:** A clean API that turns an uploaded file into text.
- [ ] Scaffold backend (FastAPI **or** Spring Boot per chosen option).
- [ ] Define the **`AsrEngine` interface** (see [04-tech-stack-architecture.md](04-tech-stack-architecture.md)).
- [ ] Implement **GroqWhisper engine** (default).
- [ ] `POST /api/transcribe` (multipart) → `{ text, language, segments }`.
- [ ] Audio pipeline: **decode → resample to 16 kHz mono** (ffmpeg).
- [ ] Input validation: file type, **size cap**, language param.
- [ ] `.env` for `GROQ_API_KEY` (git-ignored); `/api/health`.
- [ ] Run the **R&D experiments** from [03-rnd-recommendations.md](03-rnd-recommendations.md) §6 (EN/CN/JP benchmark).

**Exit:** `curl -F file=@clip.wav /api/transcribe` returns correct text for EN/CN/JP. ✅

---

## Phase 2 — Web app MVP (3–5 days)
**Goal:** Usable web product.
- [ ] React + Vite + TS scaffold; clean record/upload UI.
- [ ] Mic capture via `MediaRecorder`; upload to backend.
- [ ] Language selector (auto + manual incl. zh/ja); loading/error/empty states.
- [ ] Show transcript; **copy to clipboard**; basic styling.
- [ ] Deploy web → **Vercel/Netlify**, backend → **Render/Railway/HF Spaces**.

**Exit:** Anyone can open a URL, record/upload, and get a transcript. ✅

---

## Phase 3 — Long audio + robustness (2–4 days)
**Goal:** Handle real-world files, not just 10-second clips.
- [ ] **VAD + 30 s chunking** with overlap; stitch segments.
- [ ] **Quota guard + fallback engine**: add **`faster-whisper` (self-host)**; auto-switch when Groq quota/429.
- [ ] Rate limiting; friendly `429`/`5xx` messages.
- [ ] Word/segment **timestamps**; export **`.txt` / `.srt` / `.vtt`**.

**Exit:** A 5-minute multilingual file transcribes fully, and the app survives quota exhaustion. ✅

---

## Phase 4 — Mobile app (4–7 days)
**Goal:** Same experience on a phone.
- [ ] Scaffold **Flutter** (Option A) or **React Native** (Option B).
- [ ] Mic record + file pick; record/normalize to 16 kHz mono.
- [ ] Call the **same backend API**; reuse transcript UI patterns.
- [ ] History list (local storage); share/export.
- [ ] Test on real Android/iOS devices with CN/JP audio.

**Exit:** Mobile app does record→transcribe→display against the shared backend. ✅

---

## Phase 5 — Language specialists + quality (3–5 days)
**Goal:** Better CN/JP and nicer output.
- [ ] **Language routing**: `zh → SenseVoice/Paraformer`, `ja → Kotoba-Whisper`, else Whisper.
- [ ] Punctuation/auto-format toggle; inline transcript editing.
- [ ] Optional **translation** (e.g., JP→EN) via Whisper translate / SeamlessM4T.
- [ ] Re-benchmark CN/JP accuracy vs Phase 1 numbers.

**Exit:** CN/JP transcripts are faster/cleaner; output is editable & formatted. ✅

---

## Phase 6 — Streaming, offline & accounts (stretch)
**Goal:** Premium features.
- [ ] **Live streaming** transcription over WebSocket (Deepgram, or Vosk/Moonshine streaming).
- [ ] **On-device offline** mode (Vosk/Moonshine) for mobile — no network.
- [ ] User **accounts + cloud sync** (Supabase/Firebase free tier).
- [ ] Speaker **diarization** (WhisperX / Deepgram).
- [ ] Analytics, polish, app-store prep.

**Exit:** Live captions + offline + synced history. ✅

---

## Cross-cutting (every phase)
- [ ] Keep **API keys server-side only**; never in client bundles.
- [ ] Keep the **engine interface stable** — new models = new implementations, not rewrites.
- [ ] Maintain a `samples/` set of EN/CN/JP clips for regression testing.
- [ ] Update [03-rnd-recommendations.md](03-rnd-recommendations.md) "Results" as you measure things.
- [ ] Don't commit model weights or audio (see `.gitignore`).

---

## Suggested first 3 actions (do these next)
1. **Get a free Groq API key** and `curl` one EN + one CN + one JP clip → confirm quality.
2. **Spin up the Web Speech API one-pager** to validate the record→text UX.
3. **Confirm Option A vs B** (default: Option B + Groq) and scaffold the backend gateway (Phase 1).
