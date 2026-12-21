# A hit hangjai – kottás énekeskönyv telefonra és tabletre

Mind a 774 ének kottával: keresés énekszámra, címre vagy szövegrészletre, tárgymutató,
kedvencek, legutóbbiak, nagyítás, előző–következő ének. Telepíthető webalkalmazás (PWA),
Androidon és iPhone-on / iPaden is működik, internet nélkül is.

Az alkalmazás a `docs/hit-hangjai/` mappában van, GitHub Pages-en a
`https://4nfmfwwn6s-cell.github.io/Proba/hit-hangjai/` címen érhető el
(ha a Pages forrása ez az ág és a `/docs` mappa).

## Felrakás a telefonra

- **Android (Chrome):** nyisd meg a címet → ⋮ menü → „Alkalmazás telepítése” / „Hozzáadás a kezdőképernyőhöz”.
- **iPhone / iPad (Safari):** nyisd meg a címet → Megosztás gomb → „Főképernyőhöz adás”.

Az ikon ezután a többi alkalmazás között jelenik meg, és teljes képernyőn nyílik.
Az alkalmazás alján lévő **„Összes kotta letöltése”** gombbal (kb. 56 MB, Wi-Fi-n ajánlott)
minden kotta a telefonra kerül, utána internet nélkül is minden ének megnyílik.
Letöltés nélkül a már egyszer megnyitott énekek érhetők el net nélkül.

## GitHub Pages beállítása (egyszer kell)

A repó **Settings → Pages** oldalán: *Source:* „Deploy from a branch”, *Branch:* ez az ág,
*Folder:* `/docs` → Save. Pár perc múlva él az oldal.

## Adatok újragenerálása a PDF-ből

```bash
pip install pymupdf pillow
mkdir work && for i in $(seq 15 36) 974; do pdftotext -f $i -l $i -layout hithangjai.pdf work/p$i.txt; done
python3 hit-hangjai/tools/parse.py hithangjai.pdf work/heads.json
python3 hit-hangjai/tools/build.py hithangjai.pdf work/heads.json work docs/hit-hangjai
```

- `enekek.json`: énekszám, cím, ✶ jelölés (közös a BGyÉ-vel), kottarészek helye; tárgymutató.
- `szoveg.json`: az énekek szövege a szövegrészletes kereséshez.
- `kotta/kNN.webp`: 20 énekenként összefűzött WebP kottaképek (bájt-eltolással címezve).
- Új adatok után a `sw.js`-ben emeld a `SHELL` és `KOTTA` verziószámát, hogy a telefonok frissüljenek.

## MIDI-kíséret

Az ének oldalán a **▶ Kíséret** gomb lejátssza az ének MIDI-fájlját: van szünet, tekerés
(a sávra koppintva) és tempóállítás (50–150%). A hangot az alkalmazás maga állítja elő
(orgonaszerű hang), internet nélkül is működik. iPhone-on a némítókapcsoló elnémíthatja.

Fájlok betöltése (a fájlnévben lévő énekszám alapján, pl. `002.mid` → 2. ének):

```bash
python3 hit-hangjai/tools/import_midi.py <MIDI-mappa> docs/hit-hangjai
```
