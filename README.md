# Reel Maker

Tech tools par faceless Hinglish reels banane wala local web app (1080x1920, 45-65 sec).

1. Tool chuno. Uska GitHub page, README, commands aur screenshots research hote hain.
2. Claude script likhta hai, alag reviewer call use jaanchti hai.
3. Aap script padhte, badalte aur haan bolte ho.
4. ElevenLabs ya Supertonic awaaz, whisper captions, Remotion motion graphics, FFmpeg se video.
5. Feedback `lessons.md` me jaata hai aur agli script me lagta hai.

## Chahiye
- Windows, Python 3.11, Node.js, FFmpeg, [Claude Code](https://claude.com/claude-code) (login kiya hua)
- [needykit](https://github.com/jitendra-devjit/needykit) `~/needykit` me (tool ki jaankari yahin se aati hai)
- `.env` me `ELEVENLABS_API_KEY` aur `ELEVENLABS_VOICE` (bina key ke `--voice F2` chalta hai)

## Lagana
```bat
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\playwright install chromium
cd web && npm install && cd ..
reel-app.bat
```

App sirf `127.0.0.1` par chalta hai aur usme login nahi hai. Ise internet par deploy mat karo.

## Dhyan rahe
- Background music repo me nahi hai. Apna track `assets/music/tech-house.mp3` me rakho, ya bina music ke banega.
- ElevenLabs free plan non-commercial hai aur "elevenlabs.io" credit maangta hai.
- Remotion ka apna [license](https://www.remotion.dev/license) hai.
- `.claude/skills/` me dusron ke skills unke license ke saath hain; sources `docs/tools.md` me.

## Har reel alag
`director.py` har reel ke liye 8 looks (`docs/art-directions.md`) aur 5 formats me se pichli reels se alag chunta hai. `trends.py` `docs/trends.md` ko 7 din me khud taaza karta hai. Dusre resources: `docs/resources.md`, `python setup_refs.py`.
