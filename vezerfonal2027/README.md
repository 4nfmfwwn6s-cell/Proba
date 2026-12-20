# Vezérfonal 2027 – asztali alkalmazás Linuxra

Bibliaolvasó naptár a *Vezérfonal 2027* alapján (2026. december 27. – 2028. január 1.).

- Indításkor a **mai napot** nyitja meg (ha a mai nap nincs benne, a legközelebbit).
- A naptárban bármelyik napra kattintva megjelenik a **reggeli** és az **esti ige**.
- **Vasárnap** ezen felül a hét **imaórája** és a **bibliaóra** igéje az **aranymondással**.
- Ünnepnapok (Húsvét, Pünkösd, Karácsony stb.) és a külön imaórák is megjelennek (• jel a naptárban).
- Billentyűk: ← → nap, ↑ ↓ hét, PgUp/PgDn hónap, Home: ma.

## Telepítés .deb csomagból (Ubuntu, Linux Mint, Debian)

```bash
sudo apt install ./dist/vezerfonal2027_1.0.0_all.deb
```

Az `apt` a szükséges `python3-tk` csomagot is feltelepíti. Eltávolítás: `sudo apt remove vezerfonal2027`.
A csomag újraépítése: `./build_deb.sh`.

## Telepítés szkripttel (bármely disztribúció)

Szükséges: Python 3 és Tkinter (`sudo apt install python3-tk` Debian/Ubuntu/Mint alatt).

```bash
cd vezerfonal2027
./install.sh
```

Ezután az alkalmazások menüjében (és az asztalon) megjelenik a **Vezérfonal 2027** ikon.
Telepítés nélkül is futtatható: `python3 vezerfonal2027.py`. Eltávolítás: `./uninstall.sh`.

## Adatok újragenerálása a PDF-ből

```bash
pdftotext -layout vezerfonal2027.pdf v.txt
python3 tools/parse_pdf.py v.txt vezerfonal_data.json
```

## Webes alkalmazás telefonra (Android és iPhone)

A `docs/` mappában van a telefonra telepíthető webes változat (PWA). Internet nélkül is működik:
az első megnyitáskor minden ige és a címlista a telefonra mentődik.

- **Igék** fül: naptár, a mai nap igéi, vasárnap imaóra és bibliaóra aranymondással.
- **Címlista** fül: missziókerületek, megyék, gyülekezetek, lelkipásztorok, presbiterek, diakónusok,
  intézmények; ékezet nélküli keresés név vagy település szerint. A személyes telefonszámok
  (lelkipásztorok, vezetők, presbiterek, diakónusok stb.) szándékosan nincsenek benne, csak a
  gyülekezetek és intézmények hivatali számai; ezekre koppintva hívás, e-mail-címre levélírás.

Felrakás a telefonra:
- **Android (Chrome):** nyisd meg az oldalt → ⋮ menü → „Telepítés” / „Hozzáadás a kezdőképernyőhöz”.
- **iPhone (Safari):** nyisd meg az oldalt → Megosztás gomb → „Főképernyőhöz adás”.

Az adatfájl újragenerálása a PDF-ből:

```bash
pdftotext -layout vezerfonal2027.pdf v.txt
python3 vezerfonal2027/tools/parse_pdf.py v.txt vezerfonal2027/vezerfonal_data.json
python3 vezerfonal2027/tools/parse_cimlista.py v.txt vezerfonal2027/cimlista.json
python3 vezerfonal2027/tools/build_web.py
```
