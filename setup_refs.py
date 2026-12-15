"""Dusron ke chune hue repos se sirf padhne wali (text) files `.claude/skills/reel-director/refs/` me laata hai.

python setup_refs.py
Ye files git me nahi jaatin (unke apne licence hain); refs.json me repo aur commit likha hai.
"""
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DEST = ROOT / ".claude" / "skills" / "reel-director" / "refs"

for item in json.loads((ROOT / "refs.json").read_text(encoding="utf-8")):
    with tempfile.TemporaryDirectory() as tmp:
        try:
            subprocess.run(["git", "clone", "-q", "--depth", "1", f"https://github.com/{item['repo']}", tmp], check=True, timeout=600)
        except (subprocess.SubprocessError, OSError) as e:
            print("nahi aaya:", item["name"], e)
            continue
        for f in item["files"]:
            src, out = Path(tmp) / f, DEST / item["name"] / f
            if src.is_file():
                out.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy(src, out)
            else:
                print("file nahi mili:", item["name"], f)
    print("ok", item["name"])
