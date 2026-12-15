"""Movie reel banao: tasveerein (laptop par free model) + awaaz (ElevenLabs cache) + Remotion 'Movie' video.
python movie_make.py avengers-doomsday        script: out/<slug>/script-movie.json
Awaaz sirf wahi paise lagati hai jo cache me nahi (script ka say_dev badla ho)."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import make_reel

ROOT = Path(__file__).resolve().parent


def images(out):
    script = out / "script-movie.json"
    beats = json.loads(script.read_text(encoding="utf-8"))["beats"]
    if all((out / "img" / f"{b['n']:02d}.png").exists() for b in beats):
        return
    py = ROOT / ".venv-img" / "Scripts" / "python.exe"
    subprocess.run([str(py), str(ROOT / "gen_images.py"), str(script)], check=True)


def drone(path, secs):
    """Dark background drone (sirf is laptop par banta hai, koi copyright music nahi)."""
    d = f"{secs:.1f}"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"sine=f=55:d={d}", "-f", "lavfi", "-i", f"sine=f=82.4:d={d}",
         "-f", "lavfi", "-i", f"anoisesrc=d={d}:c=pink:a=0.1", "-filter_complex",
         "[0][1]amix=inputs=2:normalize=0[a];[a][2]amix=inputs=2:normalize=0,lowpass=f=420,tremolo=f=0.25:d=0.6,volume=2.2", str(path)],
        check=True,
    )


def main(slug, voice=None):
    out = ROOT / "out" / slug
    data = json.loads((out / "script-movie.json").read_text(encoding="utf-8"))
    beats = data["beats"]
    print("1/4 tasveerein...")
    images(out)
    print("2/4 awaaz...")
    spans, duration = make_reel.speak({"scenes": [{"say": b["say_dev"]} for b in beats]}, voice, out / "voice.wav")
    print("3/4 taiyari...")
    props_beats = []
    for i, (b, (s, e)) in enumerate(zip(beats, spans)):
        words = b["say"].split()
        # bolne ke shabd ek ek karke, awaaz ke time me barabar baante (pehla shabd turant)
        step = (e - s) / max(1, len(words))
        props_beats.append({
            "image": f"img/{b['n']:02d}.png", "key": b["key"], "label": b["label"], "color": b["color"],
            "start": s if i else 0.0, "end": e,
            "words": [{"text": w, "start": s + step * k} for k, w in enumerate(words)],
        })
    drone(out / "music.mp3", duration + 2)
    props = {"duration": duration, "music": True, "series": "GET READY · DOOMSDAY", "beats": props_beats}
    (out / "props-movie.json").write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    print("4/4 video...")
    version = 1 + len(list(out.glob("reel*.mp4")))
    video, raw = out / f"reel-v{version}.mp4", out / "raw.mp4"
    subprocess.run(
        [shutil.which("npx"), "remotion", "render", "src/remotion/index.tsx", "Movie", str(raw),
         f"--props={out / 'props-movie.json'}", f"--public-dir={out}", "--concurrency=4", "--gl=angle"],
        cwd=ROOT / "web", check=True,
    )
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", str(video)], check=True)
    raw.unlink()
    print("ban gayi:", video, f"({duration:.1f} sec)")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
