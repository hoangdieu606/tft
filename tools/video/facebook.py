"""Đăng Reels lên Fanpage (trang tiếng Anh)."""
import json, os, urllib.error, urllib.parse, urllib.request

KEYS = ("FB_PAGE_ID_EN", "FB_PAGE_TOKEN_EN")

def missing():
    return [k for k in KEYS if not os.environ.get(k)]

def call(url, data, headers=None):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data, headers or {}), timeout=300) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"Facebook {e.code}: {e.read().decode(errors='replace')[:500]}")

def upload(file, description):
    page, token = (os.environ[k] for k in KEYS)
    url = f"https://graph.facebook.com/{os.environ.get('FB_API_VERSION') or 'v25.0'}/{page}/video_reels"
    form = lambda d: urllib.parse.urlencode({**d, "access_token": token}).encode()
    start = call(url, form({"upload_phase": "start"}))
    data = open(file, "rb").read()
    call(start["upload_url"], data, {"Authorization": f"OAuth {token}", "offset": "0",
         "file_size": str(len(data)), "Content-Type": "application/octet-stream"})
    res = call(url, form({"upload_phase": "finish", "video_id": start["video_id"],
                          "video_state": "PUBLISHED", "description": description}))
    if not res.get("success"):
        raise RuntimeError(f"Facebook chưa xác nhận đăng: {res}")
    return start["video_id"]
