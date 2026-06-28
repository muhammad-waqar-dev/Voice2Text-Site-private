# 04 — Tech Stack & Architecture

> Both stack options, the shared architecture, the ASR engine interface, and the API contract. The **front-ends differ; the architecture and backend ASR layer are identical in spirit.**

---

## 1. The two options

### Option A — React (web) + **Flutter** (mobile) + **Python** (backend)
| Layer | Tech |
|---|---|
| Web | React + Vite + TypeScript |
| Mobile | Flutter (Dart) |
| Backend | **Python** — FastAPI (recommended) |
| ASR libs | `faster-whisper`, `openai-whisper`, FunASR (SenseVoice/Paraformer), `vosk`, HF `transformers` |
| Cloud SDK | Groq Python SDK / plain HTTP |

**Pros:** Python is the **native language of AI/ML** — every STT model has first-class Python support, easiest self-hosting, biggest ecosystem. Flutter = one codebase, great UI, smooth audio plugins.
**Cons:** Two different frontend languages (TS + Dart); Python perf needs care under load (use async + workers).

### Option B — React (web) + **React Native** (mobile) + **Java** (backend)
| Layer | Tech |
|---|---|
| Web | React + Vite + TypeScript |
| Mobile | React Native (TypeScript) |
| Backend | **Java** — Spring Boot |
| ASR | **Call cloud APIs (Groq/Deepgram/AssemblyAI) via HTTP**, or wrap a Python/`whisper.cpp` sidecar for self-host; **Vosk has an official Java API** for on-device/server |
| On-device | Vosk (Android/iOS via RN native module) |

**Pros:** **Web + mobile share JS/TS + React mental model** (huge code/skill reuse); Spring Boot is robust, enterprise-grade, strong concurrency.
**Cons:** Java has **weaker native AI tooling** — most STT models are Python. For self-hosting you'll either call cloud APIs, run `whisper.cpp`/Vosk (Java bindings exist), or run a small Python ASR microservice beside the Java app.

> **This repo lives under `React-Native-APPS/Voice2Text`** → Option B is the natural fit for the mobile side. **Recommendation:** Option B for the app layer, but if you self-host models, add a **tiny Python ASR microservice** (best of both worlds) — Java orchestrates, Python runs the model.

---

## 2. Shared high-level architecture (both options)

```
            ┌─────────────────────┐        ┌─────────────────────┐
            │   React Web (SPA)    │        │  Mobile (Flutter/RN) │
            │  mic + upload + UI   │        │  mic + upload + UI   │
            └──────────┬──────────┘        └──────────┬──────────┘
                       │  HTTPS (multipart audio / WS for streaming)
                       └──────────────┬─────────────────┘
                                      ▼
                       ┌──────────────────────────────┐
                       │      Backend API Gateway       │  (FastAPI / Spring Boot)
                       │  • auth (later)                │
                       │  • upload validation, size cap │
                       │  • audio decode → 16kHz mono    │
                       │  • VAD + 30s chunking           │
                       │  • language routing             │
                       │  • rate-limit / quota guard     │
                       └───────────────┬────────────────┘
                                       ▼
                       ┌──────────────────────────────┐
                       │     ASR Engine Interface       │   transcribe(audio, lang)
                       └───────────────┬────────────────┘
            ┌──────────────┬───────────┼────────────┬───────────────┐
            ▼              ▼           ▼            ▼               ▼
        Groq Whisper  faster-whisper  SenseVoice  Kotoba-Whisper   Vosk
        (cloud,free)   (self-host)    (CN)        (JP)             (on-device)
                                       │
                                       ▼
                       ┌──────────────────────────────┐
                       │  Post-process: punctuation,    │
                       │  timestamps, format (txt/srt)  │
                       └───────────────┬────────────────┘
                                       ▼
                              JSON transcript → client
                                       │
                              (optional) DB: history/accounts
```

**Key principle:** the **ASR Engine Interface** is the contract. Swapping Groq ↔ self-hosted Whisper ↔ Vosk never touches the frontends.

> 🔀 **For user-switchable models, automatic failover/orchestration, and the public-app "shared API key" problem (BYOK / self-host / per-user quotas), see [08-multi-model-orchestration.md](08-multi-model-orchestration.md).** That doc extends this architecture with the Model Registry, Orchestrator, and abuse/licensing risks.

---

## 3. The ASR engine interface (pseudocode — applies to both stacks)

```text
interface AsrEngine:
    name: string
    supportsStreaming: bool
    transcribe(audioBytes, language?, options?) -> {
        text: string
        language: string
        segments: [{ start, end, text }]    # word/segment timestamps
        engine: string
    }

# Router picks engine by language + availability:
def pick_engine(language, quotaLeft):
    if not quotaLeft:        return FasterWhisperLocal()
    if language == "zh":     return SenseVoice()      # optional
    if language == "ja":     return KotobaWhisper()   # optional
    return GroqWhisper()                              # default
```

**Python (Option A) example default engine:**
```python
from faster_whisper import WhisperModel
model = WhisperModel("large-v3-turbo", device="cuda", compute_type="int8_float16")
segments, info = model.transcribe(audio_path, language=lang)  # None = auto-detect
text = " ".join(s.text for s in segments)
```

**Java (Option B) — call Groq via HTTP (no AI libs needed):**
```text
POST https://api.groq.com/openai/v1/audio/transcriptions
Authorization: Bearer $GROQ_API_KEY          # server-side only!
multipart: file=<audio>, model=whisper-large-v3, language=ja
→ { "text": "..." }
```

---

## 4. REST API contract (frontend ↔ backend)

| Method | Path | Body | Returns |
|---|---|---|---|
| `POST` | `/api/transcribe` | multipart: `file`, `language?`, `format?` | `{ text, language, segments[], engine }` |
| `POST` | `/api/transcribe/url` | `{ audioUrl, language? }` | same |
| `GET` | `/api/engines` | — | available engines + quota status |
| `GET` | `/api/health` | — | `{ status: "ok" }` |
| `WS` | `/ws/stream` | audio frames | streaming partial transcripts (v1.x) |
| `GET/POST` | `/api/history` | (auth) | saved transcripts (later) |

**Error contract:** `4xx` for bad input (file too large, unsupported format, bad language), `429` quota exceeded (with `retryAfter`), `5xx` engine failure (client should show fallback message).

---

## 5. Client-side audio capture notes

| Platform | Capture | Format gotcha |
|---|---|---|
| **React web** | `MediaRecorder` (`getUserMedia`) → `webm/opus` → backend decodes to 16 kHz mono WAV | Browser records opus/webm, **not** raw PCM → backend must transcode (ffmpeg) |
| **Flutter** | `record` / `flutter_sound` plugin | Record as WAV/PCM 16 kHz if possible |
| **React Native** | `react-native-audio-recorder-player` / `expo-av` | Same — prefer 16 kHz mono |
| **On-device (Vosk)** | Stream raw PCM frames to Vosk recognizer | No backend needed for offline mode |

> **Rule:** Always normalize to **16 kHz mono PCM** before inference (server-side with ffmpeg is simplest and consistent).

---

## 6. Recommended folder layout (whichever option)

```
Voice2Text/
├── core-concept/            # these docs (knowledge base)
├── web/                     # React + Vite + TS
│   └── src/{components,hooks,api,pages}
├── mobile/                  # Flutter (Option A)  OR  react-native app (Option B)
├── backend/                 # FastAPI (Option A)  OR  Spring Boot (Option B)
│   ├── asr/                 # engine interface + implementations
│   ├── audio/               # decode, resample, VAD, chunking
│   ├── routes/ (or controllers/)
│   └── config/              # engine selection, env
├── asr-service/             # (Option B only, optional) tiny Python model microservice
├── samples/                 # small CN/JP/EN test clips
├── .env.example             # documents required keys (GROQ_API_KEY=...)
├── .gitignore
└── README.md
```

---

## 7. Side-by-side summary

| Criterion | Option A (Flutter + Python) | Option B (RN + Java) |
|---|---|---|
| AI/model self-hosting | ⭐⭐⭐ Native (easiest) | ⭐ via cloud API or Python sidecar |
| Frontend code reuse (web↔mobile) | ⭐ (TS + Dart) | ⭐⭐⭐ (TS everywhere) |
| Backend performance/concurrency | ⭐⭐ (async OK) | ⭐⭐⭐ (JVM strong) |
| Time-to-MVP if using cloud API | ⭐⭐⭐ | ⭐⭐⭐ (equal — both just HTTP) |
| Fits this repo (`React-Native-APPS`) | — | ⭐⭐⭐ |
| Best if you'll self-host heavy models | ✅ pick this | add Python sidecar |

**Bottom line:** If you'll lean on **cloud free APIs** (Groq) → both are equal, pick **Option B** to reuse React skills. If you'll **self-host models** seriously → **Option A (Python)** is smoother, or use Option B + a Python ASR microservice.
