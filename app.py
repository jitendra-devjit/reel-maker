"""Reel Maker app: tool chuno -> script -> review/badlo -> haan -> video -> feedback.

Chalao: reel-app.bat (ya .venv\\Scripts\\python app.py), phir http://127.0.0.1:8765
"""
import json
import re
import subprocess
import sys
import threading
import webbrowser
from datetime import date

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel

from make_reel import ROOT, check_script, review_script, slug, write_script
from research import research
from thumbnail import choose as choose_thumb
from thumbnail import make as make_thumbs

OUT = ROOT / "out"
app = FastAPI()
# sirf isi laptop se: dusri website ka naam yahan tak nahi pahunchta
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])
job = {"slug": None, "busy": False, "msg": "", "error": ""}
lock = threading.Lock()


class Text(BaseModel):
    text: str = ""


class Feedback(BaseModel):
    text: str
    kind: str  # "script" ya "video"


def folder(name):
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", name):
        raise HTTPException(400, "galat naam")
    return OUT / name


def script_of(name):
    path = folder(name) / "script.json"
    if not path.exists():
        raise HTTPException(404, "script nahi mili")
    return path


def start(name, work):
    """Ek baar me ek hi kaam: GPU aur Claude dono ek hi hain."""
    with lock:
        if job["busy"]:
            raise HTTPException(409, "pehla kaam chal raha hai, ruko")
        job.update(slug=name, busy=True, msg="shuru...", error="")

    def run():
        try:
            work()
            job.update(msg="ho gaya")
        except subprocess.CalledProcessError as e:
            job.update(error=(e.stderr or e.stdout or str(e))[-600:])
        except Exception as e:  # app chalti rahe, galti screen par dikhe
            job.update(error=str(e)[-600:])
        finally:
            job.update(busy=False)

    threading.Thread(target=run, daemon=True).start()
    return {"slug": name}


def note(path, line):
    with path.open("a", encoding="utf-8") as f:
        f.write(line + "\n")


@app.get("/")
def home():
    return FileResponse(ROOT / "app.html")


@app.get("/api/state")
def state():
    reels = sorted(p.parent.name for p in OUT.glob("*/script.json"))
    return {"job": job, "reels": reels}


@app.get("/api/reel/{name}")
def reel(name: str):
    path = script_of(name)
    review = path.with_name("review.json")
    videos = sorted(path.parent.glob("reel-v*.mp4"), key=lambda p: p.stat().st_mtime, reverse=True)
    found = path.parent / "research" / "research.json"
    return {
        "assets": json.loads(found.read_text(encoding="utf-8"))["assets"] if found.exists() else [],
        "thumbs": [f"thumb-{k}.png" for k in "abc" if (path.parent / f"thumb-{k}.png").exists()],
        "thumbnail": (path.parent / "thumbnail.png").exists(),
        "script": json.loads(path.read_text(encoding="utf-8")),
        "review": json.loads(review.read_text(encoding="utf-8")) if review.exists() else None,
        "videos": [v.name for v in videos],
    }


@app.get("/asset/{name}/{file}")
def asset(name: str, file: str):
    path = folder(name) / "research" / file
    if not re.fullmatch(r"\w+\.png", file) or not path.exists():
        raise HTTPException(404)
    return FileResponse(path, media_type="image/png")


@app.get("/thumb/{name}/{file}")
def thumb(name: str, file: str):
    path = folder(name) / file
    if not re.fullmatch(r"thumb(nail|-[abc])\.png", file) or not path.exists():
        raise HTTPException(404)
    return FileResponse(path, media_type="image/png", headers={"Cache-Control": "no-store"})


@app.get("/video/{name}/{file}")
def video(name: str, file: str):
    path = folder(name) / file
    if not re.fullmatch(r"reel(-v\d+)?\.mp4", file) or not path.exists():
        raise HTTPException(404)
    return FileResponse(path, media_type="video/mp4")


@app.post("/api/script")
def new_script(body: Text):
    topic = body.text.strip()
    name = slug(topic)
    path = folder(name) / "script.json"
    if path.exists():
        return {"slug": name}  # pehle se bani hai, wahi kholo

    def work():
        path.parent.mkdir(parents=True, exist_ok=True)
        job.update(msg="research: repo, README, screenshots...")
        research(topic, path.parent)
        job.update(msg="script likh raha hai...")
        write_script(topic, path)
        job.update(msg="reviewer jaanch raha hai...")
        review_script(topic, path)

    return start(name, work)


@app.put("/api/reel/{name}")
def save(name: str, script: dict):
    path = script_of(name)
    try:
        check_script(script, path.parent)
    except (ValueError, AttributeError, TypeError) as e:
        raise HTTPException(400, str(e))
    path.write_text(json.dumps(script, ensure_ascii=False, indent=2), encoding="utf-8")
    return {"ok": True}


@app.post("/api/reel/{name}/feedback")
def feedback(name: str, body: Feedback):
    path = script_of(name)
    text = " ".join(body.text.split())
    if not text or body.kind not in ("script", "video"):
        raise HTTPException(400, "feedback likho")
    line = f"{date.today()} [{name}, {body.kind}]: {text}"
    if body.kind == "video":
        # video ka design code me hai: ise Claude Code ka /reel skill lagata hai
        note(ROOT / "lessons.md", f"- {line}")
        note(ROOT / "docs" / "video-feedback.md", f"- [ ] {line}")
        return {"slug": name}

    def work():
        job.update(msg="feedback se script sudhaar raha hai...")
        write_script(name, path, text)
        path.with_name("review.json").unlink(missing_ok=True)
        note(ROOT / "lessons.md", f"- {line}")

    return start(name, work)


@app.post("/api/reel/{name}/thumbnail")
def thumbnail(name: str):
    """Reel pakki: user ne haan ki, ab thumbnail agent ke 3 design."""
    script_of(name)
    if not list(folder(name).glob("reel-v*.mp4")):
        raise HTTPException(400, "pehle video banao")

    def work():
        job.update(msg="thumbnail: hook likh raha hai aur 3 design bana raha hai...")
        for f in folder(name).glob("thumb*.png"):
            f.unlink()
        make_thumbs(name)

    return start(name, work)


@app.post("/api/reel/{name}/thumbnail/{which}")
def pick_thumbnail(name: str, which: str):
    script_of(name)
    try:
        choose_thumb(name, which)
    except ValueError as e:
        raise HTTPException(400, str(e))
    return {"ok": True}


@app.post("/api/reel/{name}/render")
def render(name: str):
    script_of(name)

    def work():
        log = []
        p = subprocess.Popen(
            [sys.executable, "-u", str(ROOT / "make_reel.py"), name],
            cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace",
        )
        for line in p.stdout:
            if line.strip():
                log.append(line.strip())
                job.update(msg=log[-1][:160])
        if p.wait():
            raise RuntimeError("\n".join(log[-8:]))

    return start(name, work)


if __name__ == "__main__":
    if "--open" in sys.argv:  # server chalu hone ke baad browser
        threading.Timer(1.5, webbrowser.open, ["http://127.0.0.1:8765"]).start()
    print("Reel Maker chal raha hai: http://127.0.0.1:8765  (band karne ke liye window band karo)")
    uvicorn.run(app, host="127.0.0.1", port=8765, access_log=False)
