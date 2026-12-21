"""MIDI-kíséretek betöltése: a fájlnévben lévő énekszám alapján (pl. 002.mid, "002 A Bárány vére.mid")
a docs/hit-hangjai/midi/NNN.mid helyre másol, és elkészíti a midi/lista.json-t.
Használat: python3 import_midi.py <MIDI-mappa> docs/hit-hangjai"""
import sys, os, re, json, shutil
src, app = sys.argv[1], sys.argv[2]
out = os.path.join(app, "midi"); os.makedirs(out, exist_ok=True)
found, skipped, dup = {}, [], []
for root, _, files in os.walk(src):
    for f in sorted(files):
        if not f.lower().endswith((".mid", ".midi", ".kar")): continue
        path = os.path.join(root, f)
        with open(path, "rb") as fh:
            if fh.read(4) != b"MThd": skipped.append(f + " (nem MIDI)"); continue
        m = re.search(r"\d+", f)
        n = int(m.group()) if m else 0
        if not 1 <= n <= 774: skipped.append(f + " (nincs érvényes énekszám)"); continue
        if n in found: dup.append(f"{n}: {found[n]} / {f}"); continue
        found[n] = f
        shutil.copyfile(path, os.path.join(out, f"{n:03d}.mid"))
json.dump(sorted(found), open(os.path.join(out, "lista.json"), "w"))
print(f"{len(found)} kíséret betöltve")
if skipped: print("Kihagyva:", *skipped, sep="\n  ")
if dup: print("Ugyanaz a szám többször (az elsőt használtam):", *dup, sep="\n  ")
missing = [n for n in range(1, 775) if n not in found]
print(f"Kíséret nélkül maradt {len(missing)} ének:", missing[:80], "..." if len(missing) > 80 else "")
