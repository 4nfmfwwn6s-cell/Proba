# A hit hangjai – újragenerálás

A `hithangjai.pdf`-ből (974 oldal) készül az alkalmazás adata.

```
pip install pymupdf pillow
pdftotext -layout ...   # p<N>.txt oldalak a tárgymutatóhoz (15–36. és 974. oldal) a munka mappába
python3 parse.py hithangjai.pdf work/heads.json
python3 build.py hithangjai.pdf work/heads.json work ..
```

- `enekek.json`: énekszám, cím, ✶ jelölés, kottarészek helye; tárgymutató.
- `szoveg.json`: az énekek szövege a szövegrészletes kereséshez.
- `kotta/kNN.webp`: 20 énekenként összefűzött WebP kottaképek (bájt-eltolással címezve).
