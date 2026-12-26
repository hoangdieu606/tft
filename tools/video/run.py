#!/usr/bin/env python3
"""Mỗi ngôn ngữ 1 video/ngày, chỉ lấy đội hình CHƯA đăng.
  vi: YouTube + TikTok (qua Buffer)      en: YouTube + Facebook Reels
  python tools/video/run.py             dựng thử cả 2 bản, không đăng, không đổi tiến độ
  python tools/video/run.py --post      dựng và đăng
  python tools/video/run.py --status    xem hàng chờ"""
import datetime, json, os, subprocess, sys
import facebook, youtube

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
STATE = os.path.join(HERE, "posted.json")
PLATFORMS = {"vi": ["youtube", "tiktok"], "en": ["youtube", "facebook"]}
MAX_TRIES = 3   # lỗi quá số lần này thì bỏ qua, để không kẹt hàng chờ

VI_TITLES = [
    "Đội hình trong tay nhà vô địch thế giới",
    "Đội hình leo rank đáng thử hôm nay",
    "Chưa biết chơi gì? Thử ngay đội này",
    "Lưu lại đội hình này trước khi vào trận",
    "Công thức leo top 4 cho bạn",
]
VI_REROLL = [
    "Bạn muốn thoát rank Cao Thủ không? Đội hình này dành cho bạn",
    "Mê reroll thì đừng bỏ qua đội này",
    "Roll chậm, ăn chắc cùng đội hình này",
]

EN_TITLES = [
    "A comp worth trying for your climb",
    "Not sure what to play? Try this",
    "Save this comp before your next game",
    "Your recipe for a top 4",
    "Climb with this board",
]
EN_REROLL = [
    "Stuck below Master? Try this reroll",
    "Love rerolling? Don't skip this one",
    "Slow roll your way up with this comp",
]

def title_for(g, lang, n):
    pool, reroll = (VI_TITLES, VI_REROLL) if lang == "vi" else (EN_TITLES, EN_REROLL)
    if "reroll" in g.get("style", "").lower():
        pool = [t for pair in zip(reroll, pool) for t in pair]
    season = f"TFT mùa {g['set']}" if lang == "vi" else f"TFT Set {g['set']}"
    tail = f"{g['title']} - {season}"
    full = f"{pool[n % len(pool)]}: {tail}".replace("<", "").replace(">", "")
    return full if len(full) <= 100 else tail[:100]

def description(g, lang):
    head = f"{g['title']} ({g.get('style', '')}) - "
    if lang == "vi":
        return (head + f"TFT mùa {g['set']}\n\n"
                "Follow để xem thêm đội hình!\n\n#tft #dtcl #dautruongchanly #shorts")
    return (head + f"TFT Set {g['set']}\n\n"
            "Follow for more comps!\n\n#tft #teamfighttactics #tftcomps #shorts")

def queue(lang, done):
    with open(os.path.join(REPO, "data", lang, "guides.json"), encoding="utf-8") as f:
        guides = json.load(f)["guides"]
    season = max(g["set"] for g in guides)
    rank = {"S": 0, "A": 1, "B": 2, "C": 3}
    L = [g for g in guides if g["set"] == season and g.get("isPublic") and g.get("finalComp")
         and not done.get(g["id"], {}).get("done")]
    L.sort(key=lambda g: g.get("created", ""), reverse=True)      # mới trước
    L.sort(key=lambda g: rank.get(g.get("tier"), 4))              # S trước
    L.sort(key=lambda g: g["id"] not in done)                     # đội đăng dở trước
    return L

def ready(platform, lang):
    if platform == "youtube": return not youtube.missing(lang)
    if platform == "facebook": return not facebook.missing()
    return bool(os.environ.get("BUFFER_API_KEY") and os.environ.get("BUFFER_TIKTOK_CHANNEL_ID"))

def send(platform, lang, g, file, title):
    desc = description(g, lang)
    if platform == "youtube":
        vid, privacy = youtube.upload(lang, file, title, desc, ["tft", "teamfight tactics", g["title"]])
        return f"{vid} ({privacy})"
    if platform == "facebook":
        return facebook.upload(file, f"{title}\n\n{desc}")
    with open(file + ".caption.txt", "w", encoding="utf-8") as f:
        f.write(f"{title}\n\n{desc.replace(' #shorts', '')}")
    out = subprocess.run(["node", os.path.join(HERE, "post-tiktok.js"), file], capture_output=True, text=True)
    if out.returncode:
        raise RuntimeError(out.stderr.strip())
    return out.stdout.split("BUFFER_ID=")[-1].strip()

def save(state):
    with open(STATE, "w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, indent=1)

def run(lang, state, post):
    done = state.setdefault(lang, {})
    todo = queue(lang, done)
    print(f"\n[{lang}] còn chờ {len(todo)} đội hình.")
    active = [p for p in PLATFORMS[lang] if ready(p, lang)]
    if post:
        for p in set(PLATFORMS[lang]) - set(active): print(f"- Bỏ qua {p}: chưa có secret.")
        if not active: return True
    base = os.environ.get("OUT_DIR") or os.path.join(HERE, "out")
    out = os.path.join(base, f"short-{lang}.mp4")
    os.makedirs(base, exist_ok=True)
    for g in todo:
        cmd = [sys.executable, os.path.join(HERE, "make_short.py"), "--repo", REPO, "--lang", lang,
               "--comp", g["id"], "--out", out, "--strict"]
        if subprocess.run(cmd).returncode == 0: break
        print(f"Bỏ qua '{g['title']}' (chưa dựng được).")
    else:
        if todo: print("Không dựng được đội hình nào.")
        return not todo
    old = done.get(g["id"], {})
    title = title_for(g, lang, sum(1 for k in done if k != g["id"]))
    print("Tiêu đề:", title)
    if not post: return True
    entry = done[g["id"]] = {**old, "title": g["title"], "tries": old.get("tries", 0) + 1}
    ok = True
    for p in active:
        if p in entry: continue
        try:
            entry[p] = send(p, lang, g, out, title)
            entry["date"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
            print(f"Đã gửi {p}: {entry[p]}")
        except Exception as e:
            ok = False
            print(f"LỖI {p}: {e}")
        save(state)
    entry["done"] = all(p in entry for p in active) or entry["tries"] >= MAX_TRIES
    save(state)
    return ok

def tiktok_only(state, post):
    """Gửi lại lên TikTok đội hình mới nhất đã đăng nơi khác mà chưa có TikTok."""
    done = state.get("vi", {})
    if post and not ready("tiktok", "vi"):
        print("LỖI tiktok: thiếu BUFFER_API_KEY hoặc BUFFER_TIKTOK_CHANNEL_ID.")
        return False
    with open(os.path.join(REPO, "data", "vi", "guides.json"), encoding="utf-8") as f:
        guides = {g["id"]: g for g in json.load(f)["guides"]}
    ids = [k for k, v in done.items() if "tiktok" not in v and k in guides]
    if not ids:
        print("Không có đội hình nào đang thiếu TikTok.")
        return True
    gid = max(ids, key=lambda k: done[k].get("date", ""))
    g = guides[gid]
    base = os.environ.get("OUT_DIR") or os.path.join(HERE, "out")
    out = os.path.join(base, "short-vi.mp4")
    os.makedirs(base, exist_ok=True)
    cmd = [sys.executable, os.path.join(HERE, "make_short.py"), "--repo", REPO, "--lang", "vi",
           "--comp", gid, "--out", out, "--strict"]
    if subprocess.run(cmd).returncode:
        print(f"LỖI: không dựng được '{g['title']}'.")
        return False
    title = title_for(g, "vi", list(done).index(gid))
    print("Tiêu đề:", title)
    if not post:
        return True
    try:
        done[gid]["tiktok"] = send("tiktok", "vi", g, out, title)
    except Exception as e:
        print(f"LỖI tiktok: {e}")
        return False
    print("Đã gửi tiktok:", done[gid]["tiktok"])
    save(state)
    return True

def main():
    state = {}
    if os.path.exists(STATE):
        with open(STATE, encoding="utf-8") as f: state = json.load(f)
    if "--status" in sys.argv:
        for lang in PLATFORMS:
            L = queue(lang, state.get(lang, {}))
            print(f"{lang}: còn {len(L)}; kế tiếp: {[g['title'] for g in L[:3]]}")
        return
    if "--tiktok-only" in sys.argv:
        sys.exit(0 if tiktok_only(state, "--post" in sys.argv) else 1)
    results = [run(lang, state, "--post" in sys.argv) for lang in PLATFORMS]
    if not all(results): sys.exit(1)

if __name__ == "__main__":
    main()
