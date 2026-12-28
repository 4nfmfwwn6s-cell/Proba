# Alkalom-beküldés beállítása (Google Űrlap + Táblázat)

Kb. 10 perc. A végén **két linket** kell elküldeni: az űrlapét és a jóváhagyott sorokét (CSV).

## 1. Az űrlap létrehozása

1. Nyisd meg: **forms.google.com** → **Üres űrlap**.
2. Cím: **Alkalom beküldése – Baptista Iránytű**
3. Leírás (ezt bemásolhatod):
   > Itt jelezheted a gyülekezeted, intézményed vagy szolgálatod alkalmát (evangelizáció, konferencia, tábor, bemerítés, hálaadó stb.). Jóváhagyás után megjelenik a Baptista Iránytű „Alkalmak” fülén. A neved és elérhetőséged nem jelenik meg, csak a szerkesztő látja, hogy szükség esetén visszakérdezhessen.

4. A kérdések **pontosan ezekkel a nevekkel**, ebben a sorrendben (a név eleje fontos, ebből ismeri fel az alkalmazás):

| # | Kérdés neve | Típus | Kötelező |
|---|---|---|---|
| 1 | **Alkalom neve** | Rövid válasz | igen |
| 2 | **Fajta** | Legördülő lista: Evangelizáció · Hitmélyítő alkalom · Konferencia · Ifjúsági alkalom · Gyermekalkalom · Női alkalom · Tábor · Bemerítés · Hálaadó ünnep · Koncert · Egyéb | igen |
| 3 | **Kezdőnap** | Dátum | igen |
| 4 | **Utolsó nap** (ha több napos) | Dátum | nem |
| 5 | **Időpont** | Időpont | nem |
| 6 | **Gyülekezet vagy intézmény** | Legördülő lista – a lehetőségeket a `gyulekezetek-listaja.txt` fájlból egyben bemásolhatod (az első mezőbe illesztve a Google minden sort külön lehetőséggé tesz) | nem |
| 7 | **Szervező (ha nincs a listában)** | Rövid válasz | nem |
| 8 | **Helyszín (ha nem a gyülekezet imaháza)** | Rövid válasz | nem |
| 9 | **Szolgál** (igehirdető, evangélista, előadó) | Rövid válasz | nem |
| 10 | **Leírás** | Bekezdés | nem |
| 11 | **Link** (plakát, Facebook-esemény, YouTube) | Rövid válasz | nem |
| 12 | **Beküldő neve** | Rövid válasz | igen |
| 13 | **Beküldő elérhetősége** (telefon vagy e-mail) | Rövid válasz | igen |

Ha a 6. kérdésnél a listából választanak gyülekezetet, és a 8. üres, az Iránytű magától az imaház címét és térképét teszi az alkalomhoz.

## 2. A válaszok táblázata

1. Az űrlapon: **Válaszok** fül → **Összekapcsolás a Táblázatokkal** → **Új táblázat létrehozása**.
2. A táblázatban az utolsó kérdés utáni első üres oszlop (**O**) fejlécébe írd: **Jóváhagyva**
3. Jelöld ki az egész O oszlopot (a fejléc kivételével) → **Beszúrás → Jelölőnégyzet**.

## 3. A nyilvános lap (csak a jóváhagyott sorok)

1. A táblázat alján **+** → új lap, nevezd el: **Kiadott**
2. Az **A1** cellába írd be ezt a képletet (ha a válaszlap neve más, azt írd az aposztrófok közé):

```
=QUERY('Űrlapválaszok 1'!A:O; "select D, E, F, B, C, G, H, I, J, K, L where O = true"; 1)
```

Ebben a lapban csak azok a sorok jelennek meg, amelyeket kipipáltál, és **nincs benne a beküldő neve és elérhetősége**.

3. **Fájl → Megosztás → Közzététel az interneten** → a „Teljes dokumentum” helyett válaszd a **Kiadott** lapot, a formátum legyen **Vesszővel elválasztott értékek (.csv)** → **Közzététel**.
   ⚠️ Fontos: csak a *Kiadott* lapot tedd közzé, a teljes dokumentumot ne!
4. Másold ki a kapott linket (így kezdődik: `https://docs.google.com/spreadsheets/d/e/…output=csv`).

## 4. Küldd el nekem

- az **űrlap linkjét** (az űrlapon **Küldés** → 🔗 link),
- a **CSV linkjét** a 3. pontból.

Ezeket bekötöm, és az Alkalmak fülön megjelenik a **„+ Alkalom beküldése”** gomb.

## Hogyan működik utána?

- Valaki kitölti az űrlapot → új sor a táblázatban.
- Ha jónak látod, kipipálod a **Jóváhagyva** négyzetet → kb. 5 percen belül megjelenik mindenkinek.
- Javítani is tudsz a sorban, mielőtt kipipálod. Ha visszaveszed a pipát, eltűnik.
- Segítőt úgy adhatsz hozzá, hogy a táblázatot **szerkesztőként** megosztod vele.
