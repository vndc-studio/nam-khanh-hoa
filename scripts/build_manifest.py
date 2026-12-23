import glob
import json
import os
import re
import yaml

DAYS_DIR = "content/days"
SITE_FILE = "content/site.json"
OUT_FILE = os.path.join(DAYS_DIR, "manifest.json")


def parse_frontmatter(path):
    with open(path, "r", encoding="utf-8") as f:
        text = f.read()
    m = re.match(r"^---\s*\n(.*?)\n---\s*(?:\n|$)", text, re.S)
    if not m:
        return {}, text
    try:
        meta = yaml.safe_load(m.group(1)) or {}
    except yaml.YAMLError as e:
        raise SystemExit(f"::error file={path}::Frontmatter YAML bi loi, khong the deploy: {e}")
    body = text[m.end():]
    return meta, body


def text(meta, key):
    value = meta.get(key)
    return "" if value is None else str(value).strip()


def load_site_config():
    if not os.path.exists(SITE_FILE):
        return {}
    with open(SITE_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def main():
    site = load_site_config()
    show_upcoming = bool(site.get("upcoming_placeholder", True))
    upcoming_label = str(site.get("upcoming_label", "Đang biên tập") or "Đang biên tập").strip()

    items = []
    drafts = []
    for path in sorted(glob.glob(os.path.join(DAYS_DIR, "day-*.md"))):
        meta, body = parse_frontmatter(path)
        status = str(meta.get("status", "draft")).strip().lower()
        day_num = str(meta.get("day_number", "")).zfill(2)
        if status == "published":
            if not day_num.isdigit():
                raise SystemExit(f"::error file={path}::day_number khong hop le: {day_num!r}")
            docs = meta.get("tai_lieu_chuyen_sau") or []
            items.append({
                "file": os.path.basename(path),
                "day_number": day_num,
                "date": text(meta, "date"),
                "status": "published",
                "kicker": text(meta, "kicker"),
                "nav_label": text(meta, "nav_label"),
                "title": text(meta, "title"),
                "sapo": text(meta, "sapo"),
                "hero_image": text(meta, "hero_image"),
                "hero_caption": text(meta, "hero_caption"),
                "is_latest": bool(meta.get("is_latest", False)),
                "has_du_khao": bool(text(meta, "du_khao")),
                "has_goc_nhin": bool(body.strip()),
                "has_tai_lieu": bool(isinstance(docs, list) and len(docs) > 0),
            })
        elif status == "draft" and day_num.isdigit():
            drafts.append({
                "day_number": day_num,
                "date": text(meta, "date"),
            })

    items.sort(key=lambda x: int(x["day_number"]))
    max_pub = max((int(x["day_number"]) for x in items), default=-1)

    # Quen bo tick "ngay moi nhat" o bai cu: chi giu nhan Moi cho ngay lon nhat duoc tick
    for old in [x for x in items if x["is_latest"]][:-1]:
        old["is_latest"] = False

    if show_upcoming:
        next_drafts = sorted(
            [d for d in drafts if int(d["day_number"]) > max_pub],
            key=lambda x: int(x["day_number"]),
        )
        if next_drafts:
            nd = next_drafts[0]
            next_num, next_date = nd["day_number"], nd["date"]
        else:
            next_num, next_date = str(max_pub + 1).zfill(2), ""

        # Zero draft content exposure: omit file, sapo, and all body flags
        items.append({
            "file": None,
            "day_number": next_num,
            "date": next_date,
            "status": "editing",
            "kicker": "",
            "nav_label": "",
            "title": upcoming_label,
            "sapo": "",
            "is_latest": False,
            "has_du_khao": False,
            "has_goc_nhin": False,
            "has_tai_lieu": False,
        })

    os.makedirs(DAYS_DIR, exist_ok=True)
    with open(OUT_FILE, "w", encoding="utf-8") as f:
        json.dump({"days": items}, f, ensure_ascii=False, indent=2)
    print(f"Manifest built: {len(items)} entries (upcoming={show_upcoming}) -> {OUT_FILE}")


if __name__ == "__main__":
    main()
