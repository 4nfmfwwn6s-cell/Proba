"""MIDI-kíséretek betöltése a fájlnévben lévő énekszám alapján.

  NNN.mid        → az ének kísérete (ha nincs, a NNN_2.mid)
  NNNA.mid, NNNB → az ének oldalán lévő kánon(ok) (a kánon címe a kottaszövegből jön)

Kimenet: <app>/midi/NNN.mid, <app>/midi/NNNa.mid, <app>/midi/lista.json
         ({"13": {"m": 1, "k": [["a", "A szívem úgy vár"]]}, ...}),
         és az enekek.json énekeihez a kánonok címe ("k"), hogy kereshetők legyenek.
Használat: python3 import_midi.py <MIDI-mappa> docs/hit-hangjai
"""
import sys, os, re, json, shutil

src, app = sys.argv[1], sys.argv[2]
out = os.path.join(app, "midi")
if os.path.isdir(out):
    shutil.rmtree(out)
os.makedirs(out)

lyrics = json.load(open(os.path.join(app, "szoveg.json"), encoding="utf-8"))
canon_titles = {}
for n, t in lyrics.items():
    for m in re.finditer(r"(?m)^\s*(\d+)([ab])\s+(.+?)(?:\s*[-–]\s*kánon|\s*$)", t):
        if int(m.group(1)) != int(n):
            continue
        title = m.group(3).strip()
        if re.search(r"kánon", t[m.start():m.end() + 10], re.I) or (int(n), m.group(2).lower()) not in canon_titles:
            canon_titles[(int(n), m.group(2).lower())] = title

files = []
for root, _, fs in os.walk(src):
    files += [os.path.join(root, f) for f in fs if f.lower().endswith((".mid", ".midi"))]

main, second, canons, skipped = {}, {}, {}, []
for path in sorted(files):
    f = os.path.basename(path)
    with open(path, "rb") as fh:
        if fh.read(4) != b"MThd":
            skipped.append(f + " (nem MIDI)"); continue
    m = re.match(r"(\d+)([A-Za-z]?)(_2)?\.midi?$", f, re.I)
    if not m or not 1 <= int(m.group(1)) <= 774:
        skipped.append(f + " (nincs érvényes énekszám)"); continue
    n, v, two = int(m.group(1)), m.group(2).lower(), bool(m.group(3))
    if v:
        canons[(n, v)] = path
    elif two:
        second[n] = path
    else:
        main[n] = path
for n, p in second.items():
    main.setdefault(n, p)

lista = {}
for n, p in main.items():
    shutil.copyfile(p, os.path.join(out, f"{n:03d}.mid"))
    lista.setdefault(str(n), {"m": 1, "k": []})
for (n, v), p in sorted(canons.items()):
    shutil.copyfile(p, os.path.join(out, f"{n:03d}{v}.mid"))
    e = lista.setdefault(str(n), {"m": 0, "k": []})
    e["k"].append([v, canon_titles.get((n, v), f"{n}{v}")])
json.dump(lista, open(os.path.join(out, "lista.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

ej = os.path.join(app, "enekek.json")
d = json.load(open(ej, encoding="utf-8"))
for s in d["songs"]:
    s.pop("k", None)
    e = lista.get(str(s["n"]))
    if e and e["k"]:
        s["k"] = e["k"]
json.dump(d, open(ej, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

print(f"{len(main)} ének kísérete, {len(canons)} kánon betöltve")
no_title = [f"{n}{v}" for (n, v) in canons if (n, v) not in canon_titles]
if no_title: print("Kánon cím nélkül:", no_title)
if skipped: print("Kihagyva:", *skipped, sep="\n  ")
print("Kíséret nélküli énekek:", [n for n in range(1, 775) if n not in main])
