# Decisions (2026-12-13)

| Part | Chosen | Source | Why | Cost | Licence | Risk |
|---|---|---|---|---|---|---|
| Topic | needykit `shared/reels` + `find_tools.py` | needykit | apna data, koi naya tool nahi | free | apna | repo purana ho to topics kam |
| Script | `claude -p` (Claude Code) | web | pehle se installed, Pro login | Pro limit me se | - | limit khatam ho to script haath se paste |
| Awaaz | Supertonic 3 | web | CPU par chalta hai, Hindi, koi key nahi | free | OpenRAIL-M (AI-generated batana zaroori) | Hinglish uchcharan abhi test nahi hua |
| Captions timing | faster-whisper (CPU int8) | needykit | har word ka time | free | MIT | Roman captions ka mapping khud likhna hoga |
| Video | Remotion | needykit | React se sundar motion, browser preview | free (individual) | Remotion licence | company 3 se badi ho to paid |
| Visuals | Playwright screenshots + motion graphics | web | tool ka asli page dikhta hai | free | Apache-2.0 | page ke logo/images unke maalik ke |
| App | FastAPI + React (Vite) | web | Python tools aur UI dono jud jaate hain | free | MIT | - |
| YouTube upload | YouTube Data API v3 | web | official; 2 Nov 2026 se unverified app public upload kar sakta hai | free | Google terms | OAuth app ko "In production" karna, warna token 7 din me khatam |
| Instagram upload | Graph API (Facebook Login) | web | official, local file upload | free | Meta terms | Creator account + Facebook Page chahiye; setup sabse lamba |
| Mobile control | Claude Code Remote Control | web | built-in, Pro me chalta hai | free | - | laptop on aur jaaga rehna chahiye |

## Backup
- Awaaz: Indic Parler-TTS (Apache-2.0). edge-tts sirf draft ke liye (unofficial).
- Upload: Buffer free plan (file ka public URL chahiye).

## Rejected
- edge-tts (final awaaz): commercial licence nahi mila.
- Piper Hindi: voice data non-commercial / licence unclear.
- Kokoro Hindi: voices ki quality grade C.
- whisperX: bhaari; digits ko time nahi milta.
- HyperFrames: achha hai, par abhi 1.0 se pehle; Remotion ka backup.
- MoviePy: animation kamzor.
- OpenShorts, claude-shorts, Clips Kitty, SupoClip: lambi video se clips ke liye, faceless nahi.
- Upload-Post free: sirf 10 upload/month. Metricool free: scheduled posts ki cap.
- Flow / ElevenLabs wale tools: credits ya key chahiye.

## Free me kya nahi ho sakta / seema
- Laptop band ho to na video banegi, na Instagram par post hogi (cloud server nahi hai).
- Ek jaisi AI reels ko platforms kam dikha sakte hain ya monetise na karein; har script me apni raay rakhenge.
