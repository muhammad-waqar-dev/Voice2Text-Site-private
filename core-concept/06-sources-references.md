# 06 — Sources & References

> Where the facts/numbers in these docs came from (researched June 2026). Re-verify free-tier quotas before launch — they change often.

## Cloud API free tiers & pricing
- Groq free-tier limits (STT 2,000 req/day, 7,200 audio-sec/hr): https://console.groq.com/docs/rate-limits · https://tokenmix.ai/blog/groq-free-tier-limits-2026 · https://www.grizzlypeaksoftware.com/articles/p/groq-api-free-tier-limits-in-2026-what-you-actually-get-uwysd6mb
- Groq pricing/models: https://groq.com/pricing · https://www.eesel.ai/blog/groq-pricing
- Deepgram ($200 credits) & AssemblyAI ($50 credits): https://www.buildmvpfast.com/api-costs/transcription · https://www.assemblyai.com/blog/speech-to-text-api-pricing · https://deepgram.com/learn/speech-to-text-api-pricing-breakdown-2025
- Google Cloud STT (60 free min/month, pricing): https://cloud.google.com/speech-to-text/pricing
- Azure AI Speech (F0 free tier, pricing): https://azure.microsoft.com/en-us/pricing/details/cognitive-services/speech-services/
- OpenAI Whisper API ($0.006/min, no free tier): https://brasstranscripts.com/blog/openai-whisper-api-pricing-2025-self-hosted-vs-managed
- STT API comparison 2025/2026: https://vocafuse.com/blog/best-speech-to-text-api-comparison-2025/ · https://deepgram.com/learn/best-speech-to-text-apis-2026 · https://futureagi.substack.com/p/speech-to-text-apis-in-2026-benchmarks

## Open-source models & benchmarks
- Open ASR leaderboard / best OSS STT 2026 (Granite, Canary-Qwen, Parakeet, Whisper): https://northflank.com/blog/best-open-source-speech-to-text-stt-model-in-2026-benchmarks · https://www.gladia.io/blog/best-open-source-speech-to-text-models · https://modal.com/blog/open-source-stt · https://www.assemblyai.com/blog/top-open-source-stt-options-for-voice-applications
- Whisper repo & large-v3: https://github.com/openai/whisper · https://huggingface.co/openai/whisper-large-v3
- Whisper model sizes/params/VRAM/30s window/16kHz: https://openwhispr.com/blog/whisper-model-sizes-explained · https://lexawrite.ai/blog/whisper-comparison/ · https://whisper-api.com/blog/models/ · https://whishper.net/reference/models/
- Local STT 2026 (Moonshine vs Parakeet vs Whisper): https://www.onresonant.com/resources/local-stt-models-2026

## Lightweight / on-device
- Vosk (offline, 20+ langs, ~50MB, Java/Android/iOS): https://alphacephei.com/vosk/ · https://github.com/alphacep/vosk-api · https://www.videosdk.live/developer-hub/stt/vosk-speech-recognition
- Moonshine (edge, <200ms, multilingual): https://github.com/moonshine-ai/moonshine · https://ubos.tech/news/moonshine-open%E2%80%91weights-stt-beats-whisperlargev3-new-on%E2%80%91device-ai-transcription-model/
- Web Speech API (browser, free): https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API · https://www.assemblyai.com/blog/speech-recognition-javascript-web-speech-api

## Frontier open-source audio models (2025–2026)
- VibeVoice (Microsoft, TTS + ASR family): https://github.com/microsoft/VibeVoice · https://microsoft.github.io/VibeVoice/
- VibeVoice-ASR (60-min single-pass, 50+ langs, Jan 2026): https://huggingface.co/microsoft/VibeVoice-ASR · https://comfyui-wiki.com/en/news/2026-01-21-microsoft-vibevoice-asr-release
- Qwen3-ASR (52 langs + 22 CN dialects, 1.7B/0.6B): https://github.com/QwenLM/Qwen3-ASR · https://huggingface.co/Qwen/Qwen3-ASR-1.7B · https://qwen.ai/blog?id=qwen3asr
- Qwen3-Omni (omni-modal): https://github.com/QwenLM/Qwen3-Omni · https://huggingface.co/Qwen/Qwen3-Omni-30B-A3B-Instruct
- Voxtral (Mistral, open-weights ASR; Transcribe 2): https://mistral.ai/news/voxtral-transcribe-2/ · https://arxiv.org/abs/2507.13264 · https://github.com/antirez/voxtral.c
- Kimi-Audio (Moonshot, 7B audio foundation): https://github.com/MoonshotAI/Kimi-Audio · https://arxiv.org/html/2504.18425v1
- GLM-4-Voice (Zhipu, speech LLM): https://github.com/zai-org/GLM-4-Voice · https://arxiv.org/pdf/2412.02612
- Open ASR Leaderboard (Granite 4.1 2B 5.33% WER, Canary-Qwen 5.63%, Parakeet, Voxtral): https://huggingface.co/spaces/hf-audio/open_asr_leaderboard · https://arxiv.org/abs/2510.06961 · https://artificialanalysis.ai/speech-to-text

## Chinese / Japanese specialists
- FunASR toolkit (Alibaba DAMO): https://github.com/modelscope/FunASR · https://modelscope.github.io/FunASR/
- SenseVoice (CN/Cantonese/EN/JP/KO, 15× faster than Whisper): https://github.com/FunAudioLLM/SenseVoice · https://huggingface.co/FunAudioLLM/SenseVoiceSmall · https://www.funasr.com/en/blog/sensevoice-deployment-guide.html
- FunAudioLLM paper: https://arxiv.org/pdf/2407.04051
- Paraformer (non-autoregressive Mandarin): via FunASR docs above · https://arxiv.org/pdf/2305.11013
- Kotoba-Whisper (Japanese, distilled large-v3): https://huggingface.co/kotoba-tech/kotoba-whisper-bilingual-v1.0
- ReazonSpeech (Japanese ASR): referenced via Kotoba/HF ecosystem

> ⚠️ **Disclaimer:** Quotas, prices, params, and benchmark ranks reflect public info around **June 2026** and will drift. Treat the numbers as directional; verify the exact current values from the primary links above before committing.
