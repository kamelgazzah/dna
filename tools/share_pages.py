"""Share images of the pages: img/share/<page>_<lang>.jpg (1200 × 630), from tools/share_page.html rendered by Chrome.

A page gets its own share image when img/share/<page>.png exists (a background without text, made from a prompt);
its title in each language is written by tools/share_page.html (TITLES). img/share/couverture.png gives the card of the
pages without their own image. tools/og_tags.py then points og:image / twitter:image of each page to these images.

    python tools/share_pages.py .            (all the backgrounds found)
    python tools/share_pages.py . salar      (one page)

Needs Google Chrome (or Edge) and Pillow. The fonts come from Google Fonts: run it online.
"""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

LANGS = {"en": "en", "fr": "fr", "ar": "ar", "zh": "cn", "tr": "tur", "ru": "ru"}   # language of the template → suffix of the pages
CHROME = [r"C:\Program Files\Google\Chrome\Application\chrome.exe", r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
          r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", "google-chrome", "chromium", "chromium-browser"]


def chrome():
    for c in CHROME:
        if Path(c).exists() or shutil.which(c):
            return c
    sys.exit("Chrome introuvable")


def render(root: Path, page: str, exe: str):
    tpl = (root / "tools" / "share_page.html").resolve().as_uri()
    out = []
    with tempfile.TemporaryDirectory() as tmp:
        for lang, suffix in LANGS.items():
            if suffix == "ru" and not (root / f"{page}_ru.html").exists():    # Russian: only the pages translated into it
                continue
            png = Path(tmp) / f"{page}_{suffix}.png"
            subprocess.run([exe, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                            "--allow-file-access-from-files", "--virtual-time-budget=15000", "--window-size=1200,630",
                            f"--screenshot={png}", f"{tpl}?page={page}&lang={lang}"], check=True, capture_output=True, timeout=120)
            im = Image.open(png).convert("RGB")
            if im.size != (1200, 630):
                im = im.crop((0, 0, 1200, 630))
            dest = root / "img" / "share" / f"{page}_{suffix}.jpg"
            im.save(dest, "JPEG", quality=84, optimize=True, progressive=True)
            out.append(dest.name)
    return out


if __name__ == "__main__":
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
    pages = sys.argv[2:] or sorted(p.stem for p in (root / "img" / "share").glob("*.png"))
    exe = chrome()
    for p in pages:
        print(p, ", ".join(render(root, p, exe)))
