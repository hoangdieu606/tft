"""Đăng video lên YouTube bằng refresh token (cùng tên biến với dự án cũ)."""
import json, os, urllib.error, urllib.parse, urllib.request

def keys(lang):
    return ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN_" + lang.upper())

def missing(lang):
    return [k for k in keys(lang) if not os.environ.get(k)]

def send(req):
    try:
        return urllib.request.urlopen(req, timeout=300)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"YouTube {e.code}: {e.read().decode(errors='replace')[:500]}")

def upload(lang, file, title, description, tags):
    cid, secret, refresh = (os.environ[k] for k in keys(lang))
    body = urllib.parse.urlencode({"client_id": cid, "client_secret": secret,
                                   "refresh_token": refresh, "grant_type": "refresh_token"}).encode()
    token = json.load(send(urllib.request.Request("https://oauth2.googleapis.com/token", body)))["access_token"]
    meta = {"snippet": {"title": title, "description": description, "tags": tags, "categoryId": "20",
                        "defaultLanguage": lang, "defaultAudioLanguage": lang},
            "status": {"privacyStatus": os.environ.get("YT_PRIVACY") or "public", "selfDeclaredMadeForKids": False}}
    data = open(file, "rb").read()
    start = send(urllib.request.Request(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        json.dumps(meta).encode(),
        {"Authorization": f"Bearer {token}", "Content-Type": "application/json; charset=UTF-8",
         "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(len(data))}))
    res = json.load(send(urllib.request.Request(start.headers["Location"], data,
        {"Authorization": f"Bearer {token}", "Content-Type": "video/mp4"}, method="PUT")))
    return res["id"], res.get("status", {}).get("privacyStatus")
