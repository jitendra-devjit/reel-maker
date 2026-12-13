# Claude ke tools (2026-12-13)

Saare needykit se chune. Skills aur agents sirf is project ke `.claude/` me hain.

| Tool | Kaam | Source (commit) |
|---|---|---|
| remotion-best-practices (maps, saas hataye) | Remotion video sahi banana | remotion-dev/skills (95b307d) |
| ffmpeg-skill | cut, 9:16, captions, audio level | kajisho5/ffmpeg-skill (041d3f3) |
| frontend-design | app aur video ka design | anthropics/claude-plugins-official (c976f69) |
| content-engine | script aur caption likhna | affaan-m/ECC (4adeee6) |
| short-video-distribution | YouTube/Instagram post ke niyam (Phase 4-5) | affaan-m/ECC (4adeee6) |
| fastapi-reviewer, react-reviewer | code jaanch (Phase 2) | affaan-m/ECC (4adeee6) |
| motion-design | animation ka timing aur easing | LottieFiles/motion-design-skill (d77a9fc) |
| sound-effects | CC0 sound effects (har ek ka licence `LICENSES.md` me) | Barty-Bart/motion-graphics (3d83d98) |
| Music "Tech House vibes" (Alejandro Magaña) | background; Mixkit free licence, git me nahi | mixkit.co #130 |
| @remotion/google-fonts | Anton, Poppins, JetBrains Mono | npm |
| RTK 1.3.0 | terminal output chhota, token bachat | winget `rtk-ai.rtk`, hook `.claude/settings.json` |

## Nahi liya
- Poora ECC: 4900+ files, bahut hooks; sirf 4 cheezein liya.
- claude-mem: background worker, khud bhi model use karta hai; built-in memory + PROGRESS.md kaafi.
- Superpowers, GSD, BMAD: plan ban chuka hai, ye sirf token badhate.
- Headroom: proxy, setup bhaari. Caveman: jawab bahut chhote, samajhna mushkil.
- claude-video: ffmpeg + faster-whisper se wahi kaam ho jata hai.

## RTK hatana
`.claude/settings.json` se hook hatao, phir `winget uninstall rtk-ai.rtk`.

Script/design skills (`.claude/skills/`): reel-script-writer, viral-hooks, ui-ux-pro-max.
