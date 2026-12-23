"""Tao thumbnail WebP 480px tai media/thumbs/days/... cho moi anh trong media/days/.

  python3 scripts/build_thumbs.py                 # chi tao thumbnail con thieu
  python3 scripts/build_thumbs.py --force         # tao lai toan bo (deploy dung, de anh thay cung ten luon dung)
  python3 scripts/build_thumbs.py --optimize-jpg  # nen them cac file JPG goc > 250KB
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path("media/days")
THUMBS = Path("media/thumbs/days")
EXTS = {".webp", ".jpg", ".jpeg", ".png"}
THUMB_WIDTH = 480
JPG_MAX_WIDTH = 1600
JPG_HEAVY_BYTES = 250 * 1024


def shrink(im, max_width):
    if im.width <= max_width:
        return im
    height = max(1, int(im.height * max_width / im.width))
    return im.resize((max_width, height), Image.Resampling.LANCZOS)


def optimize_jpg(src):
    """Nen tai cho, giu nguyen ten file de khong hong link Markdown."""
    if src.suffix.lower() not in {".jpg", ".jpeg"} or src.stat().st_size <= JPG_HEAVY_BYTES:
        return False
    tmp = src.with_name(src.name + ".tmp")
    try:
        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im)
            if im.mode not in ("RGB", "L"):
                im = im.convert("RGB")
            shrink(im, JPG_MAX_WIDTH).save(tmp, format="JPEG", quality=78, optimize=True, progressive=True)
        if tmp.stat().st_size < src.stat().st_size * 0.92:
            tmp.replace(src)
            return True
        return False
    finally:
        tmp.unlink(missing_ok=True)


def make_thumb(src, dst):
    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp = dst.with_name(dst.name + ".tmp")
    try:
        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im)
            if im.mode not in ("RGB", "RGBA"):
                im = im.convert("RGB")
            shrink(im, THUMB_WIDTH).save(tmp, format="WEBP", quality=74, method=4)
        tmp.replace(dst)
    finally:
        tmp.unlink(missing_ok=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--optimize-jpg", action="store_true")
    args = ap.parse_args()

    sources = sorted(p for p in ROOT.rglob("*") if p.is_file() and p.suffix.lower() in EXTS)

    # a.jpg va a.webp dung chung 1 thumbnail: uu tien ban .webp
    jobs = {}
    for src in sources:
        dst = (THUMBS / src.relative_to(ROOT)).with_suffix(".webp")
        if dst not in jobs or src.suffix.lower() == ".webp":
            jobs[dst] = src

    def guarded(fn, src, *rest):
        try:
            return fn(src, *rest)
        except Exception as e:
            print(f"::warning::Khong xu ly duoc anh {src}: {e}")
            return False

    optimized = sum(guarded(optimize_jpg, s) for s in sources) if args.optimize_jpg else 0

    todo = [(src, dst) for dst, src in jobs.items() if args.force or not dst.exists()]
    with ThreadPoolExecutor() as pool:
        results = list(pool.map(lambda j: guarded(make_thumb, *j), todo))
    created = sum(r is not False for r in results)
    print(f"Done: created/updated {created} thumbs, optimized {optimized} heavy JPGs.")


if __name__ == "__main__":
    main()
