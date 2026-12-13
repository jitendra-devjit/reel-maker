"""Script se pehle tool ki asli research: GitHub ke facts, README, commands aur screenshots.

python research.py "Ponytail"   ->  out/ponytail/research/ (png + research.json)
"""
import json
import re
import shutil
import struct
import subprocess
import sys
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent
NEEDYKIT = Path.home() / "needykit"


def needykit_info(topic):
    return subprocess.run(
        [sys.executable, str(NEEDYKIT / "tools" / "find_tools.py"), "--info", topic],
        capture_output=True, text=True, encoding="utf-8", check=True,
    ).stdout


def github_facts(repo):
    """Public API, bina login. Na mile to khaali: research phir bhi chalti hai."""
    facts = {}
    try:
        api = f"https://api.github.com/repos/{repo}"
        r = requests.get(api, timeout=20)
        r.raise_for_status()
        d = r.json()
        facts = {
            "stars": d.get("stargazers_count"),
            "description": d.get("description"),
            "homepage": d.get("homepage"),
            "license": (d.get("license") or {}).get("spdx_id"),
        }
        raw = requests.get(api + "/readme", headers={"Accept": "application/vnd.github.raw+json"}, timeout=20)
        raw.raise_for_status()
        facts["readme"] = raw.text
    except requests.RequestException as e:
        print("GitHub API:", e)
    return facts


def capture(link, homepage, out):
    """Browser me page kholo aur kaam ke hisso ki tasveer lo."""
    from playwright.sync_api import sync_playwright

    assets = []

    def add(name, kind, desc, shoot):
        try:
            shoot(str(out / name))
            w, h = struct.unpack(">II", (out / name).read_bytes()[16:24])  # PNG header
            assets.append({"file": name, "kind": kind, "desc": desc[:500], "w": w, "h": h})
        except Exception as e:  # ek tasveer fail ho to baaki chalein
            print(name, "nahi mili:", str(e).splitlines()[0])

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 720, "height": 900}, device_scale_factor=1.5, color_scheme="dark")

        def go(url):
            page.goto(url, wait_until="domcontentloaded", timeout=45000)
            page.wait_for_timeout(3500)

        try:
            go(link)
            add("repo.png", "repo", "GitHub repo ka upar ka hissa (naam, stars)", lambda f: page.screenshot(path=f))
            article = page.locator("article").first
            if article.count():
                article.evaluate("e => e.scrollIntoView()")
                page.wait_for_timeout(1500)
                add("readme.png", "readme", "README ki shuruaat", lambda f: page.screenshot(path=f))

                images = article.locator("img")
                found = 0
                for i in range(min(images.count(), 40)):
                    if found == 7:
                        break
                    img = images.nth(i)
                    try:
                        img.scroll_into_view_if_needed(timeout=3000)
                        page.wait_for_timeout(600)
                        box = img.bounding_box()
                    except Exception:
                        continue
                    if not box or box["width"] < 280 or box["height"] < 140:  # badge aur icon chhodo
                        continue
                    found += 1
                    alt = img.get_attribute("alt") or "README ki tasveer"
                    add(f"image{found}.png", "image", alt, lambda f, el=img: el.screenshot(path=f))

                blocks = article.locator("pre")
                found = 0
                for i in range(min(blocks.count(), 40)):
                    if found == 5:
                        break
                    pre = blocks.nth(i)
                    text = pre.inner_text().strip()
                    if not text or len(text) > 500 or text.count("\n") > 9:
                        continue
                    found += 1
                    add(f"code{found}.png", "code", text, lambda f, el=pre: el.screenshot(path=f))
        except Exception as e:
            print("repo page nahi khula:", str(e).splitlines()[0])

        if homepage and homepage.startswith("http") and "github.com" not in homepage:
            try:
                go(homepage)
                add("site.png", "site", "tool ki apni website: " + homepage, lambda f: page.screenshot(path=f))
            except Exception as e:
                print("website nahi khuli:", str(e).splitlines()[0])
        browser.close()
    return assets


def research(topic, folder):
    """Ek baar ki research cache rehti hai; dobara chahiye to research/ folder hata do."""
    out = Path(folder) / "research"
    path = out / "research.json"
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    info = needykit_info(topic)
    link = re.search(r"^link: (https://\S+)", info, re.M)
    if not link:
        raise ValueError(f"needykit me '{topic}' ka link nahi mila")
    link = link.group(1).rstrip("/")
    repo = re.match(r"https://github\.com/([\w.-]+/[\w.-]+)$", link)
    facts = github_facts(repo.group(1)) if repo else {}
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)
    data = {"link": link, "needykit": info, **facts, "assets": capture(link, facts.get("homepage"), out)}
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    return data


if __name__ == "__main__":
    name = re.sub(r"[^a-z0-9]+", "-", sys.argv[1].lower()).strip("-")
    d = research(sys.argv[1], ROOT / "out" / name)
    for a in d["assets"]:
        print(a["file"], a["w"], a["h"], a["desc"].replace("\n", " ")[:80])
    print("stars", d.get("stars"), "| license", d.get("license"), "| readme", len(d.get("readme", "")))
