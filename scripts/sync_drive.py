import io
import json
import os
import re
import unicodedata
import yaml
from PIL import Image, ImageOps
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseDownload

try:
    import pillow_heif
    pillow_heif.register_heif_opener()
except Exception:
    pass

SCOPES = ["https://www.googleapis.com/auth/drive.readonly"]
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
MAX_WIDTH = 1600
WEBP_QUALITY = 82
DAYS_DIR = "content/days"
MEDIA_ROOT = "media/days"


def slugify_stem(filename):
    stem = os.path.splitext(filename)[0]
    norm = unicodedata.normalize("NFKD", stem).encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "-", norm).strip("-").lower()
    return slug or "image"


def get_drive_service():
    raw_sa = os.environ["GDRIVE_SA_JSON"]
    info = json.loads(raw_sa)
    creds = service_account.Credentials.from_service_account_info(info, scopes=SCOPES)
    return build("drive", "v3", credentials=creds, cache_discovery=False)


def list_children(svc, folder_id):
    items, page_token = [], None
    while True:
        res = svc.files().list(
            q=f"'{folder_id}' in parents and trashed=false",
            fields="nextPageToken,files(id,name,mimeType)",
            pageSize=200,
            pageToken=page_token,
        ).execute()
        items.extend(res.get("files", []))
        page_token = res.get("nextPageToken")
        if not page_token:
            break
    return items


def download_bytes(svc, file_id):
    req = svc.files().get_media(fileId=file_id)
    buf = io.BytesIO()
    dl = MediaIoBaseDownload(buf, req)
    done = False
    while not done:
        _, done = dl.next_chunk()
    return buf.getvalue()


def convert_to_webp(raw_bytes, out_path):
    with Image.open(io.BytesIO(raw_bytes)) as img:
        img = ImageOps.exif_transpose(img)
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGB")
        if img.width > MAX_WIDTH:
            new_h = int(img.height * (MAX_WIDTH / img.width))
            img = img.resize((MAX_WIDTH, new_h), Image.Resampling.LANCZOS)
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        tmp_path = out_path + ".tmp"
        try:
            img.save(tmp_path, "WEBP", quality=WEBP_QUALITY, method=6)
            os.replace(tmp_path, out_path)
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)


def rewrite_media_paths(text, mapping):
    if not text or not mapping:
        return text
    targets = {}
    for orig_name, rel_webp in mapping.items():
        targets[orig_name] = rel_webp
        targets.setdefault(os.path.splitext(orig_name)[0] + ".webp", rel_webp)
        targets.setdefault(os.path.basename(rel_webp), rel_webp)
    # Thay 1 luot duy nhat, nuot luon thu muc dung truoc ten anh: neu ban nhap da ghi san
    # "media/days/day-12/x.webp" thi khong bi nhan doi thanh "media/days/day-12/media/days/day-12/x.webp".
    # Ten dai xet truoc va phai dung tron ven, de "1.jpg" khong an vao "01.jpg".
    names = "|".join(re.escape(n) for n in sorted(targets, key=len, reverse=True))
    pattern = re.compile(rf"(?:(?:\.?/)?media/(?:[\w.-]+/)+|\./)?(?<![\w-])({names})(?!\w)")
    return pattern.sub(lambda m: targets[m.group(1)], text)


def process_markdown(raw_text, day_num, mapping):
    m = re.match(r"^---\s*\n(.*?)\n---\s*(?:\n|$)", raw_text, re.S)
    if m:
        meta = yaml.safe_load(m.group(1)) or {}
        if not isinstance(meta, dict):
            raise ValueError("frontmatter khong phai dang key: value")
        body = raw_text[m.end():]
    else:
        meta, body = {}, raw_text

    meta["day_number"] = day_num
    meta["status"] = "draft"
    for key in ("du_khao", "hero_image"):
        if isinstance(meta.get(key), str):
            meta[key] = rewrite_media_paths(meta[key], mapping)
    body = rewrite_media_paths(body, mapping)

    fm = yaml.safe_dump(meta, allow_unicode=True, sort_keys=False, width=1000)
    return f"---\n{fm}---\n\n{body.lstrip()}"


def main():
    queue_id = os.environ["GDRIVE_QUEUE_FOLDER_ID"].strip()
    svc = get_drive_service()
    folders = list_children(svc, queue_id)

    synced_imgs, synced_mds = 0, 0
    for item in folders:
        if item.get("mimeType") != "application/vnd.google-apps.folder":
            continue
        m = re.match(r"^day[-_\s]*(\d{1,2})$", item["name"].strip(), re.I)
        if not m:
            continue

        day_num = m.group(1).zfill(2)
        media_dir = os.path.join(MEDIA_ROOT, f"day-{day_num}")
        md_target = os.path.join(DAYS_DIR, f"day-{day_num}.md")
        children = list_children(svc, item["id"])

        img_map = {}
        md_file = None
        for ch in children:
            name = ch["name"].strip()
            ext = os.path.splitext(name)[1].lower()
            if ext in IMAGE_EXTS:
                webp_name = f"{slugify_stem(name)}.webp"
                rel_path = f"{MEDIA_ROOT}/day-{day_num}/{webp_name}"
                if rel_path in img_map.values():
                    print(f"::warning::day-{day_num}: '{name}' trung ten voi anh khac sau khi doi sang {webp_name}, bo qua. Hay doi ten tren Drive.")
                    continue
                img_map[name] = rel_path
                if not os.path.exists(rel_path):
                    # 1 anh hong khong duoc lam dung ca luot dong bo; lan chay sau se thu lai
                    try:
                        convert_to_webp(download_bytes(svc, ch["id"]), rel_path)
                    except Exception as e:
                        print(f"::warning::day-{day_num}: khong dong bo duoc anh '{name}': {e}")
                        continue
                    synced_imgs += 1
                    print(f"[IMG] {name} -> {rel_path}")
            elif ext == ".md" and md_file is None:
                md_file = ch

        if md_file:
            if os.path.exists(md_target):
                print(f"[SKIP MD] {md_target} da ton tai tren GitHub (chong ghi de).")
            else:
                try:
                    raw_md = download_bytes(svc, md_file["id"]).decode("utf-8-sig")
                    clean_md = process_markdown(raw_md, day_num, img_map)
                except Exception as e:
                    print(f"::warning::day-{day_num}: khong doc duoc ban nhap '{md_file['name']}': {e}")
                    continue
                os.makedirs(DAYS_DIR, exist_ok=True)
                with open(md_target, "w", encoding="utf-8") as f:
                    f.write(clean_md)
                synced_mds += 1
                print(f"[MD] {md_file['name']} -> {md_target} (status=draft)")

    print(f"Sync done: {synced_mds} markdown(s), {synced_imgs} webp image(s).")


if __name__ == "__main__":
    main()
