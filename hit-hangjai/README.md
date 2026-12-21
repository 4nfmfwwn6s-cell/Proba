# A hit hangjai – kottás énekeskönyv telefonra és tabletre

> **Lezárva új felhasználók elől (2026. december).** A nyitóoldal (`index.html`) és a telepítési
> leíró (`manifest.webmanifest`) a `hit-hangjai/forras/` mappába került, így a
> `…/hit-hangjai/` cím új látogatónak „nem található” oldalt ad, és nem telepíthető.
> Akik korábban megnyitották vagy telepítették, azoknál a telefonon tárolt példány tovább működik;
> a kották, szövegek és kíséretek ezért maradtak a `docs/hit-hangjai/` mappában.
> **Fontos:** a `docs/hit-hangjai/` mappába ne kerüljön új `index.html`, mert a régi telefonok
> azzal felülírnák a tárolt alkalmazást.
> **Újranyitás:** a két fájlt vissza kell másolni a `docs/hit-hangjai/` mappába.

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

Jelenleg 752 ének kísérete és 53 kánon van benne. Ahol az ének oldalán kánon is van,
a lejátszó fölött választani lehet: „Ének” vagy „Kánon: …”. A kánonok címére is lehet keresni.

Fájlnevek: `NNN.mid` az ének kísérete (ha nincs, `NNN_2.mid`), `NNNA.mid` / `NNNB.mid` az ének
oldalán lévő kánon; a kánon címét a szkript a kottaszövegből veszi.

Fájlok betöltése (a fájlnévben lévő énekszám alapján, pl. `002.mid` → 2. ének):

```bash
python3 hit-hangjai/tools/import_midi.py <MIDI-mappa> docs/hit-hangjai
```

## Látogatásszámláló

GoatCounter (`vefraim.goatcounter.com`): az alkalmazás megnyitásait (böngésző / telepített
alkalmazás) és az énekenkénti megnyitásokat számolja. Sütit és személyes adatot nem tárol.
A fiók nevét az `index.html`-ben a `GC_CODE` állandó tartalmazza.
