"""Movie reels ka APNA dashboard (tools wale needykit dashboard se bilkul alag): data/movie/dashboard.html"""
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data" / "movie"
LEARN = ROOT / "docs" / "movie"


def load(p, default):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def read(p):
    return p.read_text(encoding="utf-8") if p.exists() else ""


def build():
    rows = load(DATA / "reels.json", [])
    chans = load(DATA / "config.json", {}).get("channels", [])
    made = []
    for f in sorted((ROOT / "out").glob("*/script.json")):
        s = json.loads(f.read_text(encoding="utf-8"))
        if s.get("kind") == "movie":
            made.append((f.parent.name, s.get("tool"), len(s.get("scenes", []))))
    e = html.escape
    cards = "".join(
        f"<article><h3><a href='{e(r['url'])}' target=_blank>{e(str(r.get('owner') or r.get('code')))}</a> <small>{e(str(r.get('views') or ''))}</small></h3>"
        f"<p><b>Hook:</b> {e(str(r.get('hook', '')))}</p><p><b>Kram:</b> {e(str(r.get('structure', '')))}</p>"
        f"<p><b>Tasveerein:</b> {e(str(r.get('images', '')))}</p><p class=t>{e(str(r.get('takeaway', '')))}</p></article>"
        for r in rows
    )
    notes = "".join(f"<details><summary>{n}</summary><pre>{e(read(LEARN / 'learned' / (n + '.md')) or '(abhi khaali)')}</pre></details>" for n in ("scripts", "story", "visuals", "editing"))
    mem = e(read(LEARN / "memory.md") or "(abhi khaali)")
    ch = "".join(f"<li><a href='{e(c.get('url', ''))}' target=_blank>{e(c.get('handle', ''))}</a></li>" for c in chans) or "<li>(abhi koi nahi)</li>"
    mk = "".join(f"<li>{e(a)}: {e(str(b))} ({c} scenes)</li>" for a, b, c in made) or "<li>(abhi koi nahi)</li>"
    page = f"""<!doctype html><meta charset=utf-8><title>Movie Reels Dashboard</title>
<style>body{{background:#0b0b0d;color:#f5f5f6;font:15px/1.55 'Segoe UI',sans-serif;margin:0;padding:28px;max-width:1200px;margin:auto}}
h1{{font-size:22px}}h2{{font-size:12px;text-transform:uppercase;letter-spacing:.1em;color:#9b9ba6;margin-top:32px}}a{{color:#ff8a6b}}
.g{{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}}article,details{{background:#141417;border:1px solid #26262c;border-radius:14px;padding:16px}}
article h3{{margin:0 0 6px;font-size:15px}}small{{color:#9b9ba6}}.t{{color:#6ee7a0}}pre{{white-space:pre-wrap;color:#cfcfd6}}summary{{cursor:pointer;font-weight:600}}</style>
<h1>Movie Reels Dashboard <small>(tools ke needykit dashboard se alag)</small></h1>
<h2>Channels</h2><ul>{ch}</ul><h2>Banayi hui movie reels</h2><ul>{mk}</ul>
<h2>Seekha ({len(rows)} reels)</h2><div class=g>{cards or '<p>Abhi koi reel padhi nahi gayi.</p>'}</div>
<h2>Tareeke (docs/movie/learned)</h2>{notes}<h2>Yaaddasht (memory)</h2><pre>{mem}</pre>"""
    (DATA / "dashboard.html").write_text(page, encoding="utf-8")
    return DATA / "dashboard.html"


if __name__ == "__main__":
    print(build())
