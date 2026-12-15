"""Director: har nayi reel ke liye look (style) aur format chunta hai, pichli reels se alag.

Ledger alag file nahi: out/*/script.json ke "style" aur "format" hi record hain.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent

# docs/art-directions.md me inka matlab likha hai
STYLES = ["neon", "sunset", "ocean", "matrix", "brutal", "hud", "sticker", "editorial"]

# topic ke shabd -> kaun se look ache lagte hain (pehla = sabse fit)
FIT = [
    (("security", "hack", "vulnerab", "pentest", "privacy"), ["hud", "matrix"]),
    (("terminal", "cli", "command line", "shell", "code editor", "debug"), ["matrix", "brutal", "hud"]),
    (("design", "ui", "figma", "font", "color", "image", "illustrat"), ["sticker", "brutal", "editorial"]),
    (("video", "reel", "motion", "animation", "edit", "caption", "music", "voice"), ["sunset", "editorial", "sticker", "neon"]),
    (("agent", "claude", "llm", "model", "prompt", "token", "memory", "mcp"), ["neon", "ocean", "hud"]),
    (("free", "list", "directory", "resources", "awesome"), ["brutal", "sticker", "ocean"]),
    (("productivity", "automation", "workflow", "schedule", "notes"), ["ocean", "editorial", "brutal"]),
]

# (naam, ek line: script ka dhaancha). Har reel me alag; user ka 7-hisse wala kram wahi rehta hai.
FORMATS = {
    "kahani": "Ek insaan, ek mushkil waqt par (jaise deadline se ek ghanta pehle kuch toot gaya), tool se hal. Hook me kahani, jawab baad me.",
    "ginti": "Ginti wali: 'N cheezein/commands'. Har ek par number saaf bolo, aur tool ka naam aakhir me ya beech me kholo.",
    "pehle-baad": "Ek hi kaam bina tool aur tool ke saath, asli udaharan README se. Farq ginti me dikhao.",
    "cheatsheet": "Commands type hote dikhao; har command ke saath ek line fayda. Kam bolo, zyada dikhao.",
    "gehri-jaanch": "Ek tool ka saboot: benchmark ya graph se pehle dawa, phir jaanch, phir sach (imaandaar chetavni ke saath).",
}


def history():
    """Purani se nayi tak [(style, format)]."""
    rows = []
    for f in (ROOT / "out").glob("*/script.json"):
        d = json.loads(f.read_text(encoding="utf-8"))
        rows.append((f.stat().st_mtime, d.get("style"), d.get("format")))
    return [(s, fm) for _, s, fm in sorted(rows)]


def pick(options, recent, used):
    """Haal ki pichli reels me jo nahi aaya, aur sabse kam use hua."""
    for ban in (3, 2, 1, 0):
        pool = [o for o in options if o not in recent[len(recent) - ban :]] if ban else list(options)
        if pool:
            return min(pool, key=lambda o: (used.count(o), options.index(o)))


def direct(topic_text):
    rows = history()
    styles, formats = [s for s, _ in rows if s], [f for _, f in rows if f]
    text = topic_text.lower()
    fit = []
    for words, looks in FIT:
        if any(w in text for w in words):
            fit += [x for x in looks if x not in fit]
    options = fit + [s for s in STYLES if s not in fit]  # fit pehle, baaki bhi khule
    style = pick(fit or STYLES, styles, styles) if fit and any(o not in styles[-2:] for o in fit) else pick(options, styles, styles)
    return style, pick(list(FORMATS), formats, formats)
