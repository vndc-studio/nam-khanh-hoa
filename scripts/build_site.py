"""Dong goi site tinh vao _site/ de deploy len GitHub Pages.

Chay sau build_manifest.py va build_thumbs.py:
  - Chi chep file web can; bai chua "published" KHONG duoc dua len site.
  - Gan ?v=<hash noi dung> cho assets nen khong can tang so phien ban bang tay.
  - Canh bao anh duoc bai viet tham chieu nhung khong ton tai.
"""
import hashlib
import json
import re
import shutil
from pathlib import Path

OUT = Path("_site")
FILES = ["index.html", "classic.html", "preview.html", "sw.js"]
DIRS = ["assets", "content", "media"]
ASSET_RE = re.compile(r'((?:href|src)="\./)(assets/[^"?]+)(?:\?v=[^"]*)?"')
MEDIA_RE = re.compile(r"media/[^\s\"'<>()]+\.(?:webp|jpe?g|png)", re.I)


def stamp_assets(html):
    def repl(m):
        digest = hashlib.sha256(Path(m.group(2)).read_bytes()).hexdigest()[:10]
        return f'{m.group(1)}{m.group(2)}?v={digest}"'

    return ASSET_RE.sub(repl, html)


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    for name in FILES:
        shutil.copy2(name, OUT / name)
    for name in DIRS:
        shutil.copytree(name, OUT / name, ignore=shutil.ignore_patterns(".*"))

    for page in OUT.glob("*.html"):
        page.write_text(stamp_assets(page.read_text(encoding="utf-8")), encoding="utf-8")

    manifest = json.loads(Path("content/days/manifest.json").read_text(encoding="utf-8"))
    published = {d["file"] for d in manifest["days"] if d.get("file")}
    for md in (OUT / "content/days").glob("*.md"):
        if md.name not in published:
            md.unlink()
            print(f"[SKIP] {md.name} chua xuat ban, khong dua len site.")
            continue
        for ref in sorted(set(MEDIA_RE.findall(md.read_text(encoding="utf-8")))):
            if not Path(ref).exists():
                print(f"::warning file=content/days/{md.name}::Anh khong ton tai: {ref}")

    print(f"Site built: {len(published)} published days -> {OUT}/")


if __name__ == "__main__":
    main()
