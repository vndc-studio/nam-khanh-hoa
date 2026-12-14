import glob
import json
import os
import re
import yaml

DAYS_DIR = "content/days"
OUT_FILE = os.path.join(DAYS_DIR, "manifest.json")


def parse_frontmatter(path):
    with open(path, "r", encoding="utf-8") as f:
        text = f.read()
    m = re.match(r"^---\s*\n(.*?)\n---\s*(?:\n|$)", text, re.S)
    if not m:
        return {}, text
    meta = yaml.safe_load(m.group(1)) or {}
    body = text[m.end():]
    return meta, body


def main():
    items = []
    for path in sorted(glob.glob(os.path.join(DAYS_DIR, "day-*.md"))):
        meta, body = parse_frontmatter(path)
        if str(meta.get("status", "draft")).strip().lower() != "published":
            continue
        day_num = str(meta.get("day_number", "")).zfill(2)
        docs = meta.get("tai_lieu_chuyen_sau") or []
        items.append({
            "file": os.path.basename(path),
            "day_number": day_num,
            "date": str(meta.get("date", "")),
            "kicker": meta.get("kicker", ""),
            "title": meta.get("title", ""),
            "sapo": meta.get("sapo", ""),
            "is_latest": bool(meta.get("is_latest", False)),
            "has_du_khao": bool(str(meta.get("du_khao", "") or "").strip()),
            "has_goc_nhin": bool(body.strip()),
            "has_tai_lieu": bool(isinstance(docs, list) and len(docs) > 0),
        })

    items.sort(key=lambda x: int(x["day_number"]) if x["day_number"].isdigit() else 999)
    os.makedirs(DAYS_DIR, exist_ok=True)
    with open(OUT_FILE, "w", encoding="utf-8") as f:
        json.dump({"days": items}, f, ensure_ascii=False, indent=2)
    print(f"Manifest built: {len(items)} published entries -> {OUT_FILE}")


if __name__ == "__main__":
    main()
