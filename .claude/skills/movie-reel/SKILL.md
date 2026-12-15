---
name: movie-reel
description: Movie, web-series, Marvel/Avengers Doomsday jaise entertainment topics par faceless Hinglish reel banane ka poora tareeka (channel se seekhna, research, kahani wali script, asli tasveerein, video, yaaddasht). TOOLS (GitHub repo) wali reels ke liye nahi. Use for "doomsday par reel", "movie reel", "marvel reel".
---
Ye tools wali `reel` skill se ALAG hai. Dono ko mat milao.

## Alag cheezein
| | Tools reels | Movie reels |
|---|---|---|
| Agent | reel-agent | movie-reel-agent |
| Collector | reel-collector | movie-collector |
| Dashboard | needykit dashboard | `data/movie/dashboard.html` (`python movie_dash.py`) |
| Niyam/yaaddasht | docs/style.md, lessons.md, docs/learned | `docs/movie/` (style, lessons, memory, learned) |
| Research | GitHub + screenshots | web search + source page screenshots (`research.py topic_research/more_shots`) |
| Study | `study.py` | `movie_study.py` |

Movie ka kuch bhi needykit dashboard ya docs/learned me nahi jaata; tools ka kuch bhi docs/movie me nahi.

## Har movie reel
1. Padho (sirf ye, chhote): `docs/movie/style.md`, `memory.md`, `lessons.md`, `learned/*.md`. Ye code khud `make_reel.movie_guides()` se prompt me daalta hai (token cap).
2. Seekho (jab user nayi channel/reels bheje): `movie-collector` (Instagram, sirf padhna) -> `data/movie/inbox.json` -> `python movie_study.py 5` -> learned files + memory + dashboard badal jaate hain.
3. Research: `research.py` (needykit me na ho to topic mode). Zyada tasveer chahiye to `research.more_shots(folder)`. Asli screenshot/crop hi; poster, trailer clip nahi jab tak user na bole.
4. Script: `make_reel.write_script(topic, path)` ya khud likho, phir `script-reviewer`. Score <85 to sudharo. User ko dikhao; haan ke baad hi awaaz/video.
5. Video: `python make_reel.py "<topic>"` (out/<slug>/), phir frames dekh kar jaanch, `reel-editor` se polish.
6. Feedback: user ki har pasand/napasand `docs/movie/lessons.md` me ek line. Memory (`memory.md`) 20 line se chhoti, purani baatein hatao.
7. Dashboard: `python movie_dash.py`.

## Token bachao
- Poori file nahi, zaroori hissa. Learned files 40 line se chhoti. Subagent tabhi jab user bole.
- Research ek baar cache (out/<slug>/research/); dobara web search mat chalao.
- Awaaz cache me hai to render dobara free; script ka say-text badla to naya voice (credits): pehle user se pucho.

## Kabhi nahi
Instagram par message/like/follow/save; keys `.env` ke bahar; bina haan ke post/upload; kisi ki line ya design copy; apne se tathya.
