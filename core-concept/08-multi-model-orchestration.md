# 08 — Multi-Model, User-Switchable + AI Orchestration (and the Shared-Key Problem)

> **Short verdict: YES, all of this is possible** and it's a standard, well-proven production pattern. This doc separates your two concepts, designs the architecture, and — most importantly — solves the **"public app + shared API key"** trap you correctly spotted.

---

## 1. Your two concepts are different — and both are real patterns ✅

You described **two separate things**. Keep them separate; they compose nicely.

### Concept A — **User-switchable models** ("give the user the go-ahead to change the model")
The end-user picks which model to use — a Chinese model, a Japanese model, or any model that supports ≥1 language they want. This is a **Model Picker + Engine Registry**.
- **Possible?** Yes — trivial once the engine is behind an interface (already designed in [04-tech-stack-architecture.md](04-tech-stack-architecture.md)).
- **User experience:** dropdown of models with metadata (languages, speed, "offline?", "needs your key?").

### Concept B — **AI Orchestration** ("one model somehow stops / per-day quota ends → auto-switch")
The *system* automatically routes/falls-back across models when one fails, goes down, or hits its quota. This is an **AI Gateway / Model Router / Orchestrator** with health checks, circuit breakers, and **fallback chains**.
- **Possible?** Yes — this is literally what "AI gateways" (LiteLLM, Portkey, Kong AI, Cloudflare AI Gateway) do. They sit as a proxy in front of N model backends and handle **automatic failover, retries, rate limiting, and per-user budgets**.

### How they compose
> The user expresses a **preference** (Concept A). The orchestrator **honors it, but auto-falls-back** (Concept B) if that model is unavailable/quota-exhausted — optionally telling the user "switched to X because Y was over quota."

---

## 2. The architecture (one diagram)

```
 ┌─────────────┐   model preference + audio
 │ Web / Mobile│ ───────────────────────────────►┐
 └─────────────┘   (user picked "SenseVoice")     │
                                                   ▼
                       ┌───────────────────────────────────────────┐
                       │            BACKEND GATEWAY / API            │
                       │  • Auth (user/device id)                    │
                       │  • PER-USER rate limit + quota (Redis)      │  ◄── protects you from abuse
                       │  • Audio decode → 16 kHz mono, VAD, chunk   │
                       └───────────────────┬─────────────────────────┘
                                           ▼
                       ┌───────────────────────────────────────────┐
                       │       ORCHESTRATOR  (Concept B)             │
                       │  • Model Registry (Concept A)               │
                       │  • Health check + circuit breaker           │
                       │  • Fallback CHAIN per language              │
                       │  • Quota tracker per engine (429 aware)     │
                       │  • Retry w/ backoff, normalize output       │
                       └───────────────────┬─────────────────────────┘
        honor user choice, else fall back  │
   ┌──────────────┬───────────────┬────────┼──────────────┬───────────────┐
   ▼              ▼               ▼        ▼              ▼               ▼
 SenseVoice   Paraformer     Whisper    Qwen3-ASR    Kotoba-Whisper    Vosk
 (self-host)  (self-host)  (self-host)  (self-host)  (self-host)    (on-device)
   │  CN          │ CN          │ all       │ all+CN        │ JP            │ offline
   └──────────────┴─────────────┴───────────┴───────────────┴───── + optional cloud (BYOK) ──┘
```

**Model Registry entry (example):**
```json
{
  "id": "sensevoice-small",
  "label": "SenseVoice (Chinese/Japanese, fast)",
  "languages": ["zh","yue","ja","ko","en"],
  "runs": "self-hosted",        // self-hosted | cloud | on-device
  "needsUserKey": false,
  "streaming": false,
  "fallbackChain": ["paraformer", "whisper-large-v3", "qwen3-asr"]
}
```

---

## 3. ⚠️ The shared-API-key problem — you are 100% right to worry

> Your words: *"it's not that I need to save the api key in .env then this api will be shared among all."* **Correct. A single API key in `.env` for a public, multi-user app is a trap.**

**What goes wrong with one shared key:**
| Problem | Consequence |
|---|---|
| **Quota burn** | One free tier (e.g. Groq 2,000 req/day) is shared by *all* users → exhausted in minutes; everyone is blocked |
| **Abuse amplification** | One bad actor spams huge files → your whole app dies / your bill explodes (if paid) |
| **ToS violation** | Most free tiers **prohibit** proxying one account for many end-users → key/account ban |
| **Blast radius** | If the key leaks (and client-exposed keys *will* leak), attackers drain it |
| **No fairness** | No way to stop one user starving everyone else |

### The 4 solutions (ranked for *your* "fully open-source + public" goal)

| # | Solution | How | Quota owner | Best when |
|---|---|---|---|---|
| ⭐ **1. Self-host the open-source models** | Run Whisper/SenseVoice/Vosk/Qwen3-ASR on *your* server/GPU | **No API key, no per-day quota at all** — you trade per-request quota for compute | You (compute, not requests) | **This is the cleanest fit** — "fully open-source, public, multi-model." No key to share, ever |
| ⭐ **2. BYOK (Bring Your Own Key)** | Each user pastes *their own* Groq/HF key; you store it **encrypted** (envelope encryption), never log/return raw | **Each user's own quota** | The user | When you want cloud models but won't pay/burn for everyone |
| **3. Per-user auth + server quota** | Users sign in (or anonymous device/IP id); you enforce **per-user limits in Redis** even on self-hosted | Bounds *your* compute cost | You, but capped per user | Always layer this on top of #1 |
| **4. Key pool / rotation** | Hold many keys, round-robin | Spreads load | You | ❌ **Avoid** — fragile, usually ToS-violating, abuse magnet |

### ⭐ Recommended for Voice2Text (combines 1 + 3 + optional 2)
1. **Default engines = self-hosted open-source models** → no shared key, no per-day quota. This *directly* satisfies "fully open-source, multiple models, public, user-switchable."
2. **Per-user rate limiting (Redis)** → protects *your* compute from abuse (e.g., 10 min audio/user/day for anonymous; more if signed-in).
3. **Orchestrator** → user picks a model; auto-fallback across your self-hosted models if one instance is down.
4. **Optional cloud models via BYOK** → users who want Groq/cloud speed enter *their own* key (their quota), stored encrypted. You never ship a shared key.

> Net effect: the app is genuinely free + public + multi-model, **without** a shared key, and you only pay for compute you can cap per user.

---

## 4. Tools that already do the orchestration (don't build from scratch)

| Tool | Open source? | What it gives you | Fit |
|---|---|---|---|
| ⭐ **LiteLLM** | ✅ (Apache-2.0) | OpenAI-compatible proxy for 100+ providers **+ self-hosted models**; **Router with retries, automatic fallbacks, load-balancing**; **virtual keys + per-user/team budgets**; Docker | **Best fit** — handles both self-hosted Whisper *and* cloud, plus per-user budgets & failover out of the box. Supports `/audio/transcriptions` |
| **Portkey Gateway** | ✅ (Apache-2.0, since Mar 2026) | Routing, fallback, semantic caching, guardrails; self-hostable | Good alternative; strong guardrails |
| **Kong AI Gateway** | ✅ | API-gateway-grade routing, rate limiting, auth | If you already use Kong |
| **Cloudflare AI Gateway** | Managed | Routing, caching, **BYOK store-keys**, analytics, rate limiting | Easy managed option; BYOK built-in |
| **Custom (your own)** | — | Full control of the fallback chain & quota logic | Fine for a learning project; the interface in [04](04-tech-stack-architecture.md) is enough to start |

> **Pragmatic path:** start with the **custom engine interface + fallback chain** (you already designed it). If orchestration grows complex, drop in **LiteLLM** as the proxy — it speaks OpenAI format so your engines plug in cleanly, and it gives you per-user budgets + failover for free.

---

## 5. ⚠️ Model licensing — "open-source" ≠ "free for a public/commercial app"

This is a real risk for a **public** app. Some "open" models are **non-commercial**. Prefer **MIT / Apache-2.0 / CC-BY**; avoid **CC-BY-NC** unless your app is strictly non-commercial.

| Model | License | Public/commercial app? |
|---|---|---|
| **Whisper** | MIT | ✅ Yes |
| **Qwen3-ASR** | Apache-2.0 | ✅ Yes |
| **Voxtral** | Apache-2.0 | ✅ Yes |
| **Vosk** | Apache-2.0 | ✅ Yes |
| **Moonshine** | MIT | ✅ Yes |
| **IBM Granite Speech** | Apache-2.0 | ✅ Yes |
| **SenseVoice / Paraformer (FunASR)** | generally permissive | ⚠️ **Verify the specific model card** before launch |
| **Kotoba-Whisper** | Apache/MIT-style | ⚠️ Verify |
| **NVIDIA Canary / Parakeet** | CC-BY-4.0 (attribution) | ✅ usually, **with attribution** — verify the card |
| **Kimi-Audio** | open weights | ⚠️ Verify terms |
| **GLM-4-Voice** | code Apache-2.0; **weights = custom GLM license** | ⚠️ Verify (custom license) |
| **Meta SeamlessM4T** | **CC-BY-NC** | ❌ **Non-commercial only** |
| **Meta MMS** | mixed (some CC-BY-NC) | ⚠️ Check per-checkpoint |

> **Rule:** maintain a `license` field in the Model Registry; only surface commercially-safe models to public users (or gate NC models behind a "personal use" flag).

---

## 6. Full risk register (and mitigations)

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| R1 | **Shared key quota burn** | App-wide outage | Self-host (no key) + BYOK + per-user quota (§3) |
| R2 | **Public abuse / cost blowup** | DoS, huge bills | Per-user/IP rate limit (Redis), file size + **duration caps**, auth/captcha for heavy use |
| R3 | **Key leakage** | Drained/banned key | Keys **server-side only**; BYOK keys **encrypted at rest** (envelope encryption), never logged/returned |
| R4 | **Self-host cost/ops** | GPU $, scaling, cold starts | Start CPU (faster-whisper INT8 / Vosk); autoscale; queue + warm pool; cap concurrency |
| R5 | **Non-commercial license** | Legal exposure | License field in registry; hide NC models from public (§5) |
| R6 | **Privacy / compliance** | GDPR / CN data law violations | Audio = personal data: consent, retention policy, delete-on-demand; **self-host keeps audio on your infra**; document data flow; for CN users mind data-residency |
| R7 | **Fallback reliability** | Infinite loops, bad UX | Bounded retries, circuit breaker, **timeout per engine**, normalize all outputs to one schema |
| R8 | **Inconsistent accuracy/format across models** | Confusing results | Output normalizer; show which model produced the transcript; per-language default model |
| R9 | **Quota-tracking races** | Over/under counting | Atomic counters in Redis; pre-emptive switch at ~90% of quota |
| R10 | **Malicious uploads** | Server exploit | Validate MIME/type/size; transcode in sandbox; strip metadata; AV scan if storing |
| R11 | **Latency from fallback** | Slow responses | Fail fast (short timeouts); prefer fast self-host default; async/streaming UX |
| R12 | **Provider ToS for multi-user proxy** | Account ban | Don't proxy one free account for all users (R1); BYOK shifts this to the user |

---

## 7. How this slots into the build plan

Add to [05-build-phases.md](05-build-phases.md):
- **Phase 1+:** engine interface already supports `modelId` → expose `GET /api/models` (registry) and accept `model` param in `/api/transcribe`.
- **Phase 3 (robustness):** add the **orchestrator** — fallback chains + quota tracker + circuit breaker (you already planned the quota-guard fallback here).
- **New — Phase 3.5 (public-readiness):** per-user auth/device-id + **Redis rate limiting**; file duration caps; license-gated registry.
- **New — Phase 4.5 (BYOK):** "use your own key" screen; encrypt keys at rest; route BYOK requests with the user's key.
- **Optional:** swap the hand-rolled router for **LiteLLM** when complexity grows.

---

## 8. Bottom line

- ✅ **User-switchable models (Concept A):** yes — Model Picker + Engine Registry.
- ✅ **AI orchestration / auto-failover on quota/outage (Concept B):** yes — AI Gateway pattern (LiteLLM/Portkey/custom).
- ✅ **Public, many users, no shared key:** yes — **self-host open-source models (no key/quota) + per-user rate limits + optional BYOK for cloud.** Never ship one shared key.
- ⚠️ **Watch:** model licenses (avoid CC-BY-NC for public), abuse/cost controls, privacy/compliance, normalized outputs.

---

## 9. Sources
- AI gateways / LiteLLM / Portkey (open-source, fallback, per-user budgets): https://docs.litellm.ai/docs/ · https://github.com/portkey-ai/gateway · https://www.spheron.network/blog/ai-gateway-litellm-portkey-kong-gpu-cloud/ · https://blog.openziti.io/comparing-open-source-llm-gateways
- BYOK pattern & key security (envelope encryption, never log raw): https://www.ibm.com/think/topics/byok · https://aws.amazon.com/blogs/security/demystifying-kms-keys-operations-bring-your-own-key-byok-custom-key-store-and-ciphertext-portability/ · https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/ · https://openrouter.ai/docs/guides/overview/auth/byok
- Per-user rate limiting / quota abuse prevention (Redis, per-user throttling): https://www.digitalapi.ai/blogs/how-to-implement-rate-limiting-to-prevent-api-abuse · https://www.statsig.com/perspectives/ratelimiting-preventing-api-abuse · https://learn.microsoft.com/en-us/azure/api-management/rate-limit-by-key-policy
- Licenses (Whisper MIT, Qwen3-ASR open): https://www.gladia.io/blog/best-open-source-speech-to-text-models · https://github.com/QwenLM/Qwen3-ASR · https://qwen.ai/blog?id=qwen3asr

> Verify provider quotas, gateway features, and **each model's license** from primary sources before a public launch (≈ June 2026 snapshot).
