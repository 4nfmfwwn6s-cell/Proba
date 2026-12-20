import sys, json, re, io, os
sys.path.insert(0, os.path.dirname(__file__))
import pymupdf
from PIL import Image
from parse import fix
PDF, HEADS, WORK, OUT = sys.argv[1:5]
doc = pymupdf.open(PDF)
heads = sorted(json.load(open(HEADS)), key=lambda h:(h["page"], h["y"]))
LAST_PAGE = 973
Z = 2.5
CHUNK = 20
os.makedirs(OUT+"/kotta", exist_ok=True)

# ---- topics
codes = {}
for line in open(WORK+"/p974.txt", encoding="utf-8"):
    m = re.match(r'\s*(\d+(?:\.\d+)?)\.\s+(.+)', line)
    if m: codes[m.group(1)] = re.sub(r'\s*[\x96–]\s*|\s{2,}', ' – ', fix(m.group(2).strip()))
topics = []; cur = None
for p in range(15, 37):
    for line in open(f"{WORK}/p{p}.txt", encoding="utf-8"):
        ents = re.findall(r'(?:^|\s)(\d{1,3})\.\s+[^\d\s]', line)
        hm = re.match(r'^\s{5,}(\d+(?:\.\d+)?)\.\s', line)
        if hm and not ents and hm.group(1) in codes:
            cur = dict(code=hm.group(1), name=codes[hm.group(1)], songs=[]); topics.append(cur); continue
        if cur:
            for e in ents:
                n = int(e)
                if n not in cur["songs"]: cur["songs"].append(n)
seen = {t["code"] for t in topics}
print("topics", len(topics), "missing codes", [c for c in codes if c not in seen])

# ---- songs
songs = {}
for i, h in enumerate(heads):
    start = (h["page"], max(0, h["y"]-8))
    nxt = heads[i+1] if i+1 < len(heads) else None
    segs = []
    p = h["page"]; y0 = start[1]
    while True:
        H = doc[p-1].rect.height
        if nxt and nxt["page"] == p:
            y1 = nxt["y"]-8
            if y1 - y0 > 20: segs.append((p, y0, y1))
            break
        segs.append((p, y0, H))
        p += 1; y0 = 0
        if p > LAST_PAGE: break
        if nxt and nxt["page"] == p and nxt["y"] < 70: break
    songs[h["num"]] = dict(n=h["num"], t=h["title"], s=h["star"], segs=segs, page=h["page"])

def render(p, y0, y1):
    pg = doc[p-1]
    clip = pymupdf.Rect(0, y0, pg.rect.width, y1)
    pm = pg.get_pixmap(matrix=pymupdf.Matrix(Z, Z), colorspace=pymupdf.csGRAY, clip=clip)
    im = Image.frombytes('L', (pm.width, pm.height), pm.samples)
    # trim white bottom/top
    inv = Image.eval(im, lambda v: 255 if v < 200 else 0)
    bb = inv.getbbox()
    if not bb: return None
    top = max(0, bb[1]-12); bot = min(im.height, bb[3]+16)
    return im.crop((0, top, im.width, bot)), bb

def words_text(p, y0, y1):
    pg = doc[p-1]
    ws = pg.get_text("words", clip=pymupdf.Rect(0, y0, pg.rect.width, y1))
    rows = {}
    for w in ws:
        key = round(w[3])  # baseline-ish
        k = next((k for k in rows if abs(k-key) <= 2), key)
        rows.setdefault(k, []).append(w)
    out = []
    for k in sorted(rows):
        out.append(" ".join(w[4] for w in sorted(rows[k], key=lambda w: w[0])))
    return fix("\n".join(out))

index = []; lyrics = {}
nums = sorted(songs)
for c0 in range(0, len(nums), CHUNK):
    cid = c0 // CHUNK
    buf = bytearray()
    for n in nums[c0:c0+CHUNK]:
        s = songs[n]; parts = []; txt = []
        rs = [(seg, render(*seg)) for seg in s["segs"]]
        rs = [(seg, r) for seg, r in rs if r]
        L = max(0, min(r[1][0] for _, r in rs) - 18); R = max(r[1][2] for _, r in rs) + 18
        for (p, y0, y1), (im, bb) in rs:
            im = im.crop((L, 0, min(im.width, R), im.height))
            b = io.BytesIO(); im.save(b, 'WEBP', quality=50, method=5)
            data = b.getvalue()
            parts.append([cid, len(buf), len(data), im.width, im.height])
            buf += data
            txt.append(words_text(p, y0, y1))
        lyrics[n] = "\n".join(txt)
        index.append(dict(n=n, t=s["t"], s=1 if s["s"] else 0, p=s["page"], i=parts))
    open(f"{OUT}/kotta/k{cid:02d}.webp", "wb").write(buf)
    print("chunk", cid, len(buf)//1024, "KB", flush=True)

json.dump(dict(songs=index, topics=topics), open(OUT+"/enekek.json", "w"), ensure_ascii=False, separators=(',',':'))
json.dump(lyrics, open(OUT+"/szoveg.json", "w"), ensure_ascii=False, separators=(',',':'))
print("done", len(index))
