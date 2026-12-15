---
name: reel
description: Reel banane, sudharne ya feedback lagane ka poora tareeka (tool chuno, script, review, haan, video, jaanch, seekhna). Use for "reel banao", "/reel <tool>", "video feedback lagao".
---

# Reel

Pehle `lessons.md`, `docs/style.md`, `docs/reel-craft.md`, `docs/trends.md` padho; look chunne ke liye `reel-director` skill.

## A. Baaki video feedback (hamesha pehle)
`docs/video-feedback.md` ki har `- [ ]` line: `web/src/remotion/index.tsx` me badlaav karo (pehle `.bak` copy), render karke frames se jaancho, phir `- [x]` karo. Har tool ke liye chalne wala badlaav ho; tool ka text script.json me rahe, code me nahi.

## B. Nayi reel (`/reel <tool>`)
0. Research: `.venv/Scripts/python research.py "<tool>"`; tasveerein khud dekho, ad/waitlist wali mat lo (script likhne wala bhi yahi research padhta hai).
1. Script: app (`reel-app.bat`) ya `.venv/Scripts/python -c "from make_reel import *; p=ROOT/'out'/slug('<tool>')/'script.json'; p.parent.mkdir(parents=True,exist_ok=True); write_script('<tool>',p); review_script('<tool>',p)"`.
2. Script aur reviewer ka score user ko dikhao. **Haan ke bina awaaz/video nahi** (ElevenLabs credits).
3. Video: `.venv/Scripts/python make_reel.py "<tool>"`.
4. Jaanch: `ffmpeg -y -loglevel error -i <video> -vf "fps=1/2.7,scale=240:-1,tile=6x3" -frames:v 1 out/<slug>/frames.png`, image padho. Text takraye, kate ya khaali screen ho to theek karo. Awaaz tum nahi sun sakte: ye user ko bolo.
5. Video bhejo. User ki pasand/napasand usi waqt `lessons.md` me.

## Automate karte waqt
Queue ya schedule script aur review tak bina pooche chal sakta hai. Video (credits) aur upload/post par user ki haan zaroori, jab tak user saaf na kahe ki bina pooche karo.
