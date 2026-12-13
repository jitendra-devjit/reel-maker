# Plan

| Phase | Kya banega | Test (saboot) |
|---|---|---|
| 0. Mobile | Remote Control se phone par Claude Code | phone se ek message bhejo, laptop par jawab aaye |
| 1. Pehli reel | topic -> Hinglish script -> awaaz -> captions -> 1080x1920 MP4 (command se) | 30-45 sec ki MP4 chale; awaaz sun ke pasand aaye |
| 2. Browser app | needykit se tool chuno, script edit, preview, render | browser me shuru se MP4 tak bina terminal ke |
| 3. Sundar reels | repo screenshots, animations, 2-3 templates | 3 alag tools ki 3 reels dekh ke pass |
| 4. YouTube upload | app se "Approve" dabao, upload ho | ek private test upload, phir ek public |
| 5. Instagram upload | wahi button Instagram par bhi | ek asli reel account par dikhe |
| 6. Weekly queue | 5-7 reels ek saath, time set karke auto-post | 2 reels set time par post hon |
| 7. Sikhna | views/likes/watch time padh ke agli script behtar | stats report bane aur `lessons.md` me naye niyam judein |

## Reel agent (`.claude/agents/reel-agent.md`)
1. Banata hai: topic, script, awaaz, captions, video.
2. Jaanchta hai: video ke frames dekhta hai (text kata, khali screen, galat screenshot); awaaz ko whisper se wapas text bana kar script se milata hai.
3. Sudharta hai: zyada se zyada 2 round (Pro limit bachane ke liye), phir tumhe preview.
4. Edit karta hai: tum likho "hook tez karo" ya "caption bada karo".
5. Sikhta hai: tumhari pasand aur post ke stats `lessons.md` me, agli reel se pehle padhta hai.

Phase 1 me agent banata hai, Phase 3 me khud jaanch, Phase 7 me stats se seekhna.

Rules: test upload aur pehli public post se pehle poochna. Keys `.env` me.
Phase 1 me awaaz pasand na aaye to Indic Parler-TTS try karenge.
