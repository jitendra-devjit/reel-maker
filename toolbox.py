"""needykit se har kaam ke liye tools ki shortlist -> docs/toolbox.md (bina tokens ke).

python toolbox.py
Faisla project-helper agent karta hai (kaun sa lena hai, kaise lagana hai); ye sirf shortlist hai.
"""
import subprocess
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FIND = Path.home() / "needykit" / "tools" / "find_tools.py"

JOBS = {
    "Video quality": "video quality upscale sharpen enhance",
    "Script aur hook": "script writing hook humanizer copywriting",
    "Motion aur animation": "motion graphics animation",
    "Editing": "video editing cut captions",
    "Export aur render": "render export video encode",
    "Awaaz": "voice speech tts narration",
    "Thumbnail aur design": "image design poster ai looking unslop",
    "Reels se seekhna": "reel video watch transcript analyze",
}


def main():
    out = [f"# Toolbox ({date.today()}), needykit se shortlist\n", "Sirf shortlist; kaun sa lena hai ye `project-helper` agent batata hai. Install bina user ki haan ke nahi.\n"]
    for job, words in JOBS.items():
        done = subprocess.run([sys.executable, str(FIND), *words.split(), "-n", "5"], capture_output=True, text=True, encoding="utf-8", errors="replace")
        lines = [l for l in done.stdout.splitlines()[1:] if l.strip()]
        out.append(f"## {job}\n" + "\n".join(f"- {l[:230]}" for l in lines) + "\n")
    (ROOT / "docs" / "toolbox.md").write_text("\n".join(out), encoding="utf-8")
    print("docs/toolbox.md bana")


if __name__ == "__main__":
    main()
