#!/usr/bin/env python3
"""Tạo YouTube Short từ guides.json.
Dùng: python make_short.py --repo <thư mục repo> [--comp "<slug|title>"] [--out file.mp4]"""
import argparse, json, math, os, subprocess, tempfile, wave
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument("--repo", default="."); ap.add_argument("--comp", default="Draven Kai'Sa")
ap.add_argument("--out", default="short.mp4"); ap.add_argument("--lang", default="vi")
ap.add_argument("--font", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "Montserrat.ttf"))
ap.add_argument("--strict", action="store_true", help="dừng nếu thiếu ảnh")
a = ap.parse_args()
W, H, FPS = 1080, 1920, 30
GOLD, WHITE, GREY = (255, 200, 70), (255, 255, 255), (165, 180, 205)

EN = {"ĐỘI HÌNH TFT MÙA %s": "TFT SET %s TEAM COMP", "TỘC / HỆ": "TRAITS", "Đội hình cuối trận": "Final board",
      "ĐẦU TRẬN": "EARLY GAME", "TRANG BỊ CHỦ LỰC": "CARRY ITEMS", "XẾP ĐỘI HÌNH": "POSITIONING", "LÕI MẠNH": "BEST AUGMENTS",
      "Ưu tiên: ": "Priority: ", "CÁCH CHƠI": "GAME PLAN", "TẠO TÁC NẾU CÓ": "IF YOU HAVE ARTIFACTS",
      "Ảnh nhỏ: tướng được thay thế": "Small icon: unit being replaced", "Copy đội hình tại:": "Copy this comp at:",
      "Follow để xem thêm đội hình!": "Follow for more comps!"}
def T(s): return EN.get(s, s) if a.lang == "en" else s

def load(n):
    return json.load(open(f"{a.repo}/data/{a.lang}/{n}.json", encoding="utf-8"))
def index(n):
    d = load(n)
    if isinstance(d, dict):
        d = next((v for v in d.values() if isinstance(v, list)), list(d.values()))
    return {x["apiName"]: x for x in d if isinstance(x, dict) and "apiName" in x}
CH, IT, TR, AU = map(index, ["champions", "items", "traits", "augments"])
G = next(g for g in load("guides")["guides"]
         if a.comp in (g["id"], g.get("slug"), g.get("compSlug")) or a.comp.lower() == g["title"].lower())

@lru_cache(None)
def font(size, wght=800):
    f = ImageFont.truetype(a.font, size)
    try: f.set_variation_by_axes([wght])
    except Exception: pass
    return f

@lru_cache(None)
def raw(path):
    p = f"{a.repo}/public{path}"
    if not path or not os.path.isfile(p):
        if a.strict: raise SystemExit("Thiếu ảnh: " + (path or "(không có đường dẫn)"))
        print("Thiếu ảnh:", path); return Image.new("RGBA", (128, 128), (60, 70, 95, 255))
    return Image.open(p).convert("RGBA")

def fit(im, s):
    w, h = im.size; m = min(w, h)
    return im.crop(((w-m)//2, (h-m)//2, (w+m)//2, (h+m)//2)).resize((s, s), Image.LANCZOS)

def hexmask(s):
    k = 4; m = Image.new("L", (s*k, s*k), 0); c = s*k/2
    ImageDraw.Draw(m).polygon([(c+c*math.cos(math.radians(60*i-90)), c+c*math.sin(math.radians(60*i-90))) for i in range(6)], fill=255)
    return m.resize((s, s), Image.LANCZOS)

COST = {1: (150,160,175), 2: (50,200,100), 3: (30,140,255), 4: (190,80,255), 5: (255,190,40)}
@lru_cache(None)
def champ(api, s):
    c = CH.get(api, {}); out = Image.new("RGBA", (s, s))
    out.paste(Image.new("RGBA", (s, s), COST.get(c.get("cost"), (90,200,120)) + (255,)), (0, 0), hexmask(s))
    i = s - max(8, s//12)
    out.paste(fit(raw(c.get("icon", "")), i), ((s-i)//2, (s-i)//2), hexmask(i))
    return out

@lru_cache(None)
def icon(path, s, r=18):
    im = fit(raw(path), s); m = Image.new("L", (s, s), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, s-1, s-1), r, fill=255)
    out = Image.new("RGBA", (s, s)); out.paste(im, (0, 0), Image.composite(im.split()[3], m, m)); return out

def wrap(text, f, width):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if f.getlength(t) <= width or not cur: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]

def txt(d, y, s, size, fill=WHITE, x=W//2, wght=800, anchor="ma", width=980):
    while font(size, wght).getlength(s) > width: size -= 2
    d.text((x, y), s, font=font(size, wght), fill=fill, anchor=anchor, stroke_width=3, stroke_fill=(0,0,0))

def ease(t):
    t = min(max(t, 0), 1); return 1 - (1-t)**3

def put(base, im, cx, cy, p=1.0):
    if p <= 0: return
    e = ease(p); s = .6 + .4*e
    if s < .999: im = im.resize((max(1, int(im.width*s)), max(1, int(im.height*s))), Image.BILINEAR)
    if e < .999:
        im = im.copy(); im.putalpha(im.split()[3].point(lambda v: int(v*e)))
    base.alpha_composite(im, (int(cx-im.width/2), int(cy-im.height/2)))

def stars(d, cx, cy, n, r=17):
    for k in range(n):
        x = cx + (k-(n-1)/2)*r*2.1
        d.polygon([(x+(r if j%2==0 else r*.45)*math.cos(math.radians(36*j-90)), cy+(r if j%2==0 else r*.45)*math.sin(math.radians(36*j-90))) for j in range(10)], fill=GOLD, outline=(0,0,0))

def header(d, title, sub=None):
    txt(d, 190, title, 76, GOLD)
    if sub: txt(d, 290, sub, 40, GREY, wght=600)

def traits():
    count, seen = {}, set()
    names = {}
    for k, v in TR.items():
        for n in (v.get("name"), v.get("en_name")):
            if n: names[n.lower()] = k
    for u in G["finalComp"]:
        keys = []
        if u["apiName"] not in seen:
            seen.add(u["apiName"])
            keys = [names.get(str(t).lower()) for t in CH.get(u["apiName"], {}).get("traits", [])]
        keys += [IT.get(i, {}).get("trait") for i in u.get("items", [])]
        for k in keys:
            if k in TR: count[k] = count.get(k, 0) + 1
    on = [(k, n) for k, n in count.items() if n >= min(TR[k].get("breakpoints") or [1])]
    return sorted(on, key=lambda x: -x[1])[:6]
TRAITS = traits()
main_champion_api = G["mainChampion"]["apiName"]
main_champion_items = next((
    unit["items"][:3] for unit in G["finalComp"]
    if unit["apiName"] == main_champion_api and unit.get("items")
), [])
carries = sorted([u for u in G["finalComp"] if len(u["items"]) >= 2], key=lambda u: u["apiName"] != main_champion_api)[:3]

def s_hook(c, d, t):
    txt(d, 210, T("ĐỘI HÌNH TFT MÙA %s") % G["set"], 54, GREY)
    if G.get("tier") == "S": txt(d, 300, "TIER S", 150, (255, 70, 90))
    put(c, champ(main_champion_api, 620), W/2, 860, t/.5)
    for i, api in enumerate(main_champion_items):
        x = W/2 + (i - (len(main_champion_items) - 1)/2) * 146
        put(c, icon(IT.get(api, {}).get("icon", ""), 128), x, 1138, (t - .35)/.3)
    txt(d, 1220, G["title"].upper(), 92, GOLD)
    txt(d, 1350, G.get("style", ""), 56)

def s_traits(c, d, t):
    header(d, T("TỘC / HỆ"), T("Đội hình cuối trận"))
    for i, (k, n) in enumerate(TRAITS):
        x, y = (290 if i % 2 == 0 else 790), 480 + (i//2)*170
        if t > i*.12:
            d.rounded_rectangle((x-230, y-65, x+230, y+65), 30, fill=(32, 44, 70))
            put(c, icon(TR[k]["icon"], 84, 8), x-160, y, (t-i*.12)/.3)
            txt(d, y, f"{n}  {TR[k]['name']}", 36, x=x+45, anchor="mm", width=300)
    txt(d, 1070, T("ĐẦU TRẬN"), 60, GOLD)
    units = G["earlyComp"][:5]; step = 920/len(units)
    for i, u in enumerate(units):
        x = 80 + step*(i+.5); put(c, champ(u["apiName"], int(min(step-16, 220))), x, 1270, (t-.8-i*.15)/.35)
        txt(d, 1400, CH.get(u["apiName"], {}).get("name", ""), 34, x=x, width=step-10)

def s_items(c, d, t):
    header(d, T("TRANG BỊ CHỦ LỰC"))
    for r, u in enumerate(carries):
        y = 490 + r*360; p = (t-r*.7)/.4
        if p <= 0: continue
        d.rounded_rectangle((50, y-150, 1030, y+170), 36, fill=(24, 34, 58))
        put(c, champ(u["apiName"], 240), 205, y-15, p)
        txt(d, y+110, CH[u["apiName"]]["name"], 40, x=205, width=290)
        for i, api in enumerate(u["items"][:3]):
            x = 485 + i*200; put(c, icon(IT.get(api, {}).get("icon", ""), 160), x, y-30, p-.2-i*.15)
            f = font(28, 600)
            for j, line in enumerate(wrap(IT.get(api, {}).get("name", api), f, 185)[:2]):
                txt(d, y+66+j*34, line, 28, x=x, wght=600, width=195)

def s_board(c, d, t):
    header(d, T("XẾP ĐỘI HÌNH"), G["title"])
    R = 76; dx = R*math.sqrt(3)+4; dy = R*1.5+4; x0 = (W - dx*7.5)/2 + dx/2; y0 = 700
    pos = lambda i: (x0 + (i % 7)*dx + (dx/2 if (i//7) % 2 else 0), y0 + (i//7)*dy*1.25)
    for i in range(28):
        x, y = pos(i)
        d.polygon([(x+R*math.cos(math.radians(60*k-90)), y+R*math.sin(math.radians(60*k-90))) for k in range(6)], fill=(30, 40, 64))
    units = sorted(G["finalComp"], key=lambda u: u["boardIndex"])
    for n, u in enumerate(units):
        x, y = pos(u["boardIndex"]); p = (t-.2-n*.18)/.3
        put(c, champ(u["apiName"], 148), x, y, p)
        if p < 1: continue
        if u["stars"] == 3: stars(d, x, y-R-10, 3)
        for i, api in enumerate(u["items"][:3]):
            put(c, icon(IT.get(api, {}).get("icon", ""), 44, 6), x+(i-1)*44, y+52)
        txt(d, y+78, CH.get(u["apiName"], {}).get("name", ""), 24, x=x, width=dx+10)

def s_augs(c, d, t):
    header(d, T("LÕI MẠNH"), T("Ưu tiên: ") + "  •  ".join(G.get("augmentTypes", [])))
    L = [x["apiName"] for x in G["augments"] if x["apiName"] in AU and not x.get("disabled")][:8]
    for i, api in enumerate(L):
        x, y = (290 if i % 2 == 0 else 790), 510 + (i//2)*265; p = (t-i*.18)/.35
        put(c, icon(AU[api]["icon"], 150, 20), x, y, p)
        if p >= 1:
            f = font(34, 700)
            for j, line in enumerate(wrap(AU[api]["name"], f, 430)[:2]):
                txt(d, y+85+j*40, line, 34, x=x, wght=700, width=450)

def s_tips(c, d, t):
    header(d, T("CÁCH CHƠI"))
    y = 350
    for i, tp in enumerate(G["tips"][:3]):
        first = tp["tip"].split(". ")[0].rstrip(".") + "."
        lines = wrap(first, font(42, 600), 880)
        h = 120 + 56*len(lines)
        if t > i*.6:
            d.rounded_rectangle((60, y, 1020, y+h), 32, fill=(24, 34, 58))
            txt(d, y+28, tp["stage"].upper(), 44, GOLD, x=100, anchor="la")
            for j, l in enumerate(lines): txt(d, y+100+j*56, l, 42, x=100, wght=600, anchor="la")
        y += h + 40

ALT = (G.get("altBuilds") or [])[:3]
FLEX = (G.get("maxCap") or [])[:4]

def s_flex(c, d, t):
    y = 190
    if ALT:
        txt(d, y, T("TẠO TÁC NẾU CÓ"), 72, GOLD); step = 960/len(ALT)
        for i, u in enumerate(ALT):
            x = 60 + step*(i+.5); p = (t-i*.2)/.35
            put(c, champ(u["apiName"], 260), x, y+270, p)
            txt(d, y+415, CH.get(u["apiName"], {}).get("name", ""), 38, x=x, width=step-20)
            L = u.get("items", [])[:3]
            for j, api in enumerate(L):
                put(c, icon(IT.get(api, {}).get("icon", ""), 100, 12), x+(j-(len(L)-1)/2)*108, y+530, p-.3)
        y += 700
    if FLEX:
        txt(d, y+30, "FLEX", 72, GOLD); step = 960/len(FLEX)
        for i, u in enumerate(FLEX):
            x = 60 + step*(i+.5); p = (t-.8-i*.2)/.35; s = int(min(step-40, 260))
            put(c, champ(u["apiName"], s), x, y+310, p)
            for j, old in enumerate((u.get("predecessors") or [])[:1]):
                put(c, champ(old, 110), x-s*.38, y+310-s*.42, p-.4)
            txt(d, y+460, CH.get(u["apiName"], {}).get("name", ""), 38, x=x, width=step-20)
        txt(d, y+530, T("Ảnh nhỏ: tướng được thay thế"), 30, GREY, wght=600)

def s_outro(c, d, t):
    put(c, champ(G["mainChampion"]["apiName"], 420), W/2, 560, t/.4)
    txt(d, 860, T("Copy đội hình tại:"), 62)
    d.rounded_rectangle((120, 980, 960, 1140), 40, fill=GOLD)
    d.text((W//2, 1060), "tftguide.org", font=font(94), fill=(15, 20, 40), anchor="mm")
    if t > .6: txt(d, 1240, T("Follow để xem thêm đội hình!"), 52, (80, 230, 140))

SCENES = [(s_hook, 2), (s_traits, 4), (s_items, 4), (s_board, 5)]
if ALT or FLEX: SCENES.append((s_flex, 4.5))
if G.get("augments"): SCENES.append((s_augs, 3.5))
if G.get("tips"): SCENES.append((s_tips, 4.5))
SCENES.append((s_outro, 3))
TOTAL = sum(s for _, s in SCENES)

# nền: ảnh tướng chính làm mờ
bg = fit(raw(CH[G["mainChampion"]["apiName"]]["icon"]), H).crop(((H-W)//2, 0, (H+W)//2, H)).filter(ImageFilter.GaussianBlur(45))
BG = Image.alpha_composite(bg, Image.new("RGBA", (W, H), (8, 12, 28, 215)))

# nhạc nền tự tổng hợp (không dính bản quyền)
def music(path):
    sr = 44100; out = np.zeros(int(sr*TOTAL)); beat = 60/110
    rng = np.random.default_rng(1)
    def add(at, sig):
        i = int(at*sr); n = min(len(sig), len(out)-i)
        if n > 0: out[i:i+n] += sig[:n]
    tt = lambda dur: np.arange(int(sr*dur))/sr
    roots = [110, 87.31, 130.81, 98]
    for b in range(int(TOTAL/beat)+1):
        at = b*beat; root = roots[(b//4) % 4]
        t = tt(.25); add(at, .7*np.sin(2*np.pi*(50*t+80*(1-np.exp(-t*30))/30))*np.exp(-t*14))
        t = tt(.05); add(at+beat/2, .09*rng.standard_normal(len(t))*np.exp(-t*90))
        t = tt(beat); add(at, .18*np.sin(2*np.pi*root/2*t)*np.minimum(1, t*40)*np.exp(-t*2))
        for k, m in enumerate([1, 1.5, 2, 1.5]):
            t = tt(beat/4); add(at+k*beat/4, .07*np.sin(2*np.pi*root*4*m*t)*np.exp(-t*18))
    fade = np.minimum(1, np.minimum(np.arange(len(out))/sr, (len(out)-np.arange(len(out)))/sr/1.5))
    out = np.clip(out*fade*.8, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype(np.int16).tobytes())

wav = tempfile.mktemp(suffix=".wav"); music(wav)
ff = subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-i",wav,
    "-c:v","libx264","-preset","veryfast","-crf","21","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-shortest","-movflags","+faststart",a.out], stdin=subprocess.PIPE)
done = 0
for fn, sec in SCENES:
    for i in range(int(sec*FPS)):
        t = i/FPS; c = BG.copy(); d = ImageDraw.Draw(c)
        fn(c, d, t)
        if t < .25: c = Image.blend(BG, c, t/.25)
        d = ImageDraw.Draw(c); done += 1
        d.rectangle((0, 0, W*done/(TOTAL*FPS), 12), fill=GOLD)
        ff.stdin.write(c.convert("RGB").tobytes())
ff.stdin.close(); ff.wait(); os.remove(wav)
print("Xong:", a.out, TOTAL, "giây")
