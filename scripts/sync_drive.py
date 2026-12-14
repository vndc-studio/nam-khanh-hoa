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
        img.save(out_path, "WEBP", quality=WEBP_QUALITY, method=6)


def rewrite_media_paths(text, mapping):
    if not text or not mapping:
        return text
    for orig_name, rel_webp in mapping.items():
        text = text.replace(orig_name, rel_webp)
        webp_alias = os.path.splitext(orig_name)[0] + ".webp"
        if webp_alias != orig_name:
            text = text.replace(webp_alias, rel_webp)
    return text


def process_markdown(raw_text, day_num, mapping):
    m = re.match(r"^---\s*\n(.*?)\n---\s*(?:\n|$)", raw_text, re.S)
    if m:
        meta = yaml.safe_load(m.group(1)) or {}
        body = raw_text[m.end():]
    else:
        meta, body = {}, raw_text

    meta["day_number"] = day_num
    meta["status"] = "draft"
    if isinstance(meta.get("du_khao"), str):
        meta["du_khao"] = rewrite_media_paths(meta["du_khao"], mapping)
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
                img_map[name] = rel_path
                if not os.path.exists(rel_path):
                    raw = download_bytes(svc, ch["id"])
                    convert_to_webp(raw, rel_path)
                    synced_imgs += 1
                    print(f"[IMG] {name} -> {rel_path}")
            elif ext == ".md" and md_file is None:
                md_file = ch

        if md_file:
            if os.path.exists(md_target):
                print(f"[SKIP MD] {md_target} da ton tai tren GitHub (chong ghi de).")
            else:
                raw_md = download_bytes(svc, md_file["id"]).decode("utf-8-sig")
                clean_md = process_markdown(raw_md, day_num, img_map)
                os.makedirs(DAYS_DIR, exist_ok=True)
                with open(md_target, "w", encoding="utf-8") as f:
                    f.write(clean_md)
                synced_mds += 1
                print(f"[MD] {md_file['name']} -> {md_target} (status=draft)")

    print(f"Sync done: {synced_mds} markdown(s), {synced_imgs} webp image(s).")


if __name__ == "__main__":
    main()
