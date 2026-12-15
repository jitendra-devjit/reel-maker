---
name: reel-director
description: Har reel ka look aur format chunna (pichli reels se alag), trends dekhna aur khud update rakhna, dusre resources se seekhna. Use before writing a reel script or when the reels look the same.
---

# Reel director

Har reel alag dikhni chahiye, par script aur saboot wahi imaandaar.

## Ek reel se pehle
1. `docs/trends.md` padho (7 din se purani ho to `python trends.py --force`).
2. `docs/art-directions.md` aur `docs/reel-craft.md`.
3. Look aur format `director.direct(...)` chunta hai (`make_reel.write_script` khud karta hai). Dekho kya chuna: `out/<slug>/script.json` me `style`, `format`. Pichli 3 reels jaisa ho to badlo.
4. Research (`research.py`) ki asli tasveerein pehle; `shot` scene.

## Khud update
- `trends.py`: 7 din me ek baar, script likhte waqt khud chalta hai. Sirf web search wala call.
- Har reel ke baad user ki baat `lessons.md` me; look pasand/napasand to `docs/art-directions.md` ki table me ek line.
- Naye resources: `python setup_refs.py` se `refs/` bharo. Naya dhoondhna ho: `python ~/needykit/tools/find_tools.py <shabd>`; faisla `docs/resources.md` me.

## Gehra seekhna (zaroorat par hi padho, tokens bachao)
`refs/motionmaxxing/references/judgment.md` (kya accha hai), `refs/anidoodle/.../styles.md` (style kya hota hai), `refs/video-shotcraft/references/aesthetic-rules.md`, `refs/reanimate/skills/reanimate/SKILL.md` (kisi reference reel ko frame by frame padhna: ffmpeg se frame, phir tareeka likho, copy nahi).

## Naya look banana
`docs/art-directions.md` ke aakhir me tareeka. Bina awaaz ke frames se jaancho.
