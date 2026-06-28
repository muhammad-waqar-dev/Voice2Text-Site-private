# 07 — Free Whisper AI — Complete Guide

> Whisper is the **workhorse** for Voice2Text: best free **multilingual** ASR (99+ languages, strong **Chinese & Japanese**). This doc answers "**is Whisper free?**" and shows **every free, no-credit-card way** to use it, with copy-paste snippets per stack.

---

## 1. Is Whisper free? — Yes. ✅

- **The Whisper model is open-source under the MIT license** → free for anything, including commercial, with **zero restrictions** and **no credit card**.
- The **only paid** Whisper is OpenAI's *hosted* API (`$0.006/min`, **requires a card, no free tier**). You almost never need it — there are free hosts and you can self-host.
- So "free Whisper" = **(A)** call a free host, **(B)** run it yourself, or **(C)** run it in the browser. All three below.

---

## 2. Three free routes (pick by phase)

| Route | Best for | Internet? | Card? | Effort |
|---|---|---|---|---|
| **A. Free hosted API** | Fast MVP, no GPU | Yes | ✅ No | Lowest |
| **B. Self-host (local)** | Privacy, no quota, offline server | No (after download) | ✅ No | Medium |
| **C. In-browser (client-side)** | Zero backend, private web demo | No (after model loads) | ✅ No | Medium |

---

## 3. Route A — Free hosted Whisper APIs (no credit card) ⭐ for MVP

| Provider | Free quota | Models | Notes |
|---|---|---|---|
| ⭐ **Groq** | **2,000 audio requests/day**, 30 req/min | `whisper-large-v3`, `whisper-large-v3-turbo` | Fastest (LPU); ~25 MB file cap; batch only |
| ⭐ **Cloudflare Workers AI** | **10,000 free Neurons/day** | `@cf/openai/whisper`, `whisper-large-v3-turbo` | Multi-modal free API; runs at the edge |
| **Hugging Face Serverless Inference** | Small free monthly credits / rate-limited | any Whisper on HF | Models < 10B; **cold start 30 s+**; good for testing |
| ❌ OpenAI Whisper API | none ($0.006/min) | `whisper-1` | **Card required** — avoid for a free build |

### Snippet — Groq (works the same from Python *or* Java — it's just HTTP)
```bash
curl https://api.groq.com/openai/v1/audio/transcriptions \
  -H "Authorization: Bearer $GROQ_API_KEY" \
  -F file=@clip.wav \
  -F model=whisper-large-v3 \
  -F language=ja            # ja=Japanese, zh=Chinese, or omit to auto-detect
# → {"text": "..."}
```
```python
# Python (Option A backend)
from groq import Groq
client = Groq(api_key=os.environ["GROQ_API_KEY"])
with open("clip.wav", "rb") as f:
    r = client.audio.transcriptions.create(
        file=("clip.wav", f.read()), model="whisper-large-v3", language="zh")
print(r.text)
```

### Snippet — Cloudflare Workers AI (free, edge)
```bash
curl https://api.cloudflare.com/client/v4/accounts/$ACCT/ai/run/@cf/openai/whisper \
  -H "Authorization: Bearer $CF_TOKEN" \
  --data-binary @clip.wav
```

> **Rule:** the API key lives **server-side only** (FastAPI/Spring Boot). Never ship it in the React bundle or mobile app.

---

## 4. Route B — Run Whisper yourself (free forever, no quota) ⭐ fallback/privacy

Same model weights, different engines. Pick **one**:

| Runtime | Language | Best for | Why |
|---|---|---|---|
| ⭐ **faster-whisper** | Python (CTranslate2) | **Servers** | **~4× faster, ~½ memory**; INT8 on CPU |
| ⭐ **whisper.cpp** | C/C++ | **CPU, mobile, Apple Silicon, edge** | No Python; Metal/CoreML ≈ 7–10× real-time on large-v3; GGUF quantized |
| `openai-whisper` | Python (PyTorch) | Reference / GPU | Official, simplest |
| **WhisperX** | Python | Word timestamps + diarization | Alignment + speaker labels |
| **distil-whisper** | Python | English, fast | ~6× faster, ~49% smaller |

### Snippet — faster-whisper (recommended self-host default)
```python
from faster_whisper import WhisperModel
# GPU: device="cuda", compute_type="int8_float16"  |  CPU: device="cpu", compute_type="int8"
model = WhisperModel("large-v3-turbo", device="cuda", compute_type="int8_float16")
segments, info = model.transcribe("clip.wav", language=None)  # None = auto-detect
print(info.language, " ".join(s.text for s in segments))
```

### Snippet — whisper.cpp (CPU / mobile / no Python)
```bash
git clone https://github.com/ggerganov/whisper.cpp && cd whisper.cpp && make
./models/download-ggml-model.sh large-v3-turbo
./main -m models/ggml-large-v3-turbo.bin -f clip.wav -l ja   # l=auto for auto-detect
```

### Hardware guide (which variant to run)
| Your hardware | Use | Result |
|---|---|---|
| Any modern CPU | `tiny` / `base` (whisper.cpp or faster-whisper INT8) | Faster than real-time |
| 4–6 GB VRAM / decent CPU | `small` INT8 | **~95% of large-v3 accuracy at ~6× speed** |
| 8–12 GB VRAM | `medium` / `large-v3-turbo` | Great quality |
| 16 GB+ VRAM | `large-v3` | Max accuracy (best CN/JP) |

> See full variant specs (params, size, VRAM, speed) in [02-stt-models-comparison.md §C.1](02-stt-models-comparison.md).

---

## 5. Route C — Whisper in the browser (free, private, no backend)

Runs **entirely client-side** via **Transformers.js + ONNX Runtime Web + WebGPU**. After the model downloads once, it works **offline** and audio never leaves the device — ideal for a private React web demo.

- Common model: `Xenova/whisper-tiny` (~75 MB) or `whisper-base`; WebGPU enables near real-time.
```js
// React web — runs Whisper in the browser, no server
import { pipeline } from '@xenova/transformers';
const transcriber = await pipeline('automatic-speech-recognition', 'Xenova/whisper-base');
const output = await transcriber(audioFloat32Array, { language: 'japanese' });
console.log(output.text);
```
> Trade-off: limited to small models (tiny/base) → lower accuracy than large-v3, and first load downloads the model. Great for demos & privacy; use Route A/B for high accuracy.

---

## 6. Free compute & no-code tools to run Whisper

- **Google Colab** (free T4 GPU) / **Kaggle** notebooks → run any Whisper model free for experiments.
- **Hugging Face Spaces** → free hosted Whisper demos, or host your own small Space.
- **No-code GUI apps** (free): **Buzz**, **WhisperDesktop**, **faster-whisper-GUI**, **MacWhisper** (free tier) — useful to sanity-check transcription quality before coding.

---

## 7. Recommendation for Voice2Text

| Need | Pick |
|---|---|
| **MVP, both stacks** | ⭐ **Groq Whisper large-v3** (Route A) — just HTTP, equal for Python or Java |
| **Free backup / no quota / privacy** | ⭐ **faster-whisper** self-host (Route B), `large-v3-turbo` |
| **CPU-only / on-device** | **whisper.cpp** (GGUF), or `small` INT8 |
| **Private web demo, no backend** | **Transformers.js Whisper** (Route C) |
| **Chinese / Japanese** | Whisper `large-v3` handles both well; for more speed/accuracy add **SenseVoice** (CN) / **Kotoba-Whisper** (JP) — see [02](02-stt-models-comparison.md) |

**Chinese/Japanese tips:** pass `language="zh"` / `language="ja"` explicitly when you know the language (more reliable than auto-detect on short/noisy clips). Always ensure **16 kHz mono** input and **UTF-8** output handling.

---

## 8. Sources
- Whisper repo / MIT license: https://github.com/openai/whisper
- faster-whisper: https://github.com/SYSTRAN/faster-whisper
- whisper.cpp: https://github.com/ggerganov/whisper.cpp
- Groq Whisper free tier: https://console.groq.com/docs/rate-limits · https://groq.com/blog/whisper-large-v3-turbo-now-available-on-groq-combining-speed-quality-for-speech-recognition
- Cloudflare Workers AI (free Neurons, Whisper): https://developers.cloudflare.com/workers-ai/ · https://toolfreebie.com/cloudflare-workers-ai/
- Transformers.js / Whisper WebGPU in browser: https://dev.to/proflead/real-time-audio-to-text-in-your-browser-whisper-webgpu-tutorial-j6d · https://www.assemblyai.com/blog/offline-speech-recognition-whisper-browser-node-js
- Run Whisper locally (2026): https://localaimaster.com/blog/whisper-local-speech-to-text

> Quotas current ~June 2026 — re-verify before launch.
