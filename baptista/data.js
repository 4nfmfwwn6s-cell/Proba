/*
 * Magyar baptista gyülekezetek – közvetítési jegyzék
 * ---------------------------------------------------
 * Minden bejegyzés nyilvános forrásból származik (lásd: "forras").
 * Ahol egy adat nem volt ellenőrizhető, az mező üres (null / []),
 * és az oldal "nincs adat" jelzést mutat. Ne írjunk be találgatott adatot!
 *
 * Mezők:
 *   id            egyedi azonosító (kisbetű, kötőjel)
 *   nev           a gyülekezet neve
 *   regio         "hu" | "erdely" | "felvidek" | "amerika" | "ausztralia" | "egyeb"
 *   orszag, varos, cim
 *   idozona       IANA időzóna (pl. "Europe/Budapest") – az alkalmak helyi idejéhez
 *   alkalmak      [{ nap: 0-6 (0 = vasárnap), ido: "HH:MM", leiras, kozvetites: true/false }]
 *   youtubeCsatornaId  "UC..." – ha ismert, az oldal beágyazza az élő adást és a legutóbbi videókat
 *   youtube       a csatorna URL-je (vagy @név)
 *   eloOldal      a gyülekezet saját élő közvetítés oldala
 *   honlap, facebook
 *   lelkipasztorok [{ nev, szerep, megjegyzes }]
 *   forras        [URL, ...] – honnan származik az adat
 *   megjegyzes    szabad szöveg (pl. ellentmondó források)
 *   ellenorizve   "ÉÉÉÉ-HH" – mikor néztük utoljára
 */

window.REGIOK = [
  { id: "hu",         nev: "Magyarország",            zaszlo: "🇭🇺" },
  { id: "erdely",     nev: "Erdély és Partium (RO)",  zaszlo: "🇷🇴" },
  { id: "felvidek",   nev: "Felvidék (SK)",           zaszlo: "🇸🇰" },
  { id: "amerika",    nev: "Észak-Amerika",           zaszlo: "🇺🇸" },
  { id: "ausztralia", nev: "Ausztrália",              zaszlo: "🇦🇺" },
  { id: "egyeb",      nev: "Helyszín nem ismert",     zaszlo: "🌐" }
];

window.GYULEKEZETEK = [
  /* ============================ MAGYARORSZÁG ============================ */
  {
    id: "pesterzsebet",
    nev: "Pesterzsébeti Baptista Gyülekezet",
    regio: "hu", orszag: "Magyarország", varos: "Budapest (XX. ker.)", cim: null,
    idozona: "Europe/Budapest",
    alkalmak: [{ nap: 0, ido: "10:30", leiras: "Vasárnapi istentisztelet", kozvetites: true }],
    youtubeCsatornaId: null,
    youtube: null,
    eloOldal: "https://pbgy.hu/hu/e/",
    honlap: "https://pbgy.hu/",
    facebook: null,
    lelkipasztorok: [],
    forras: ["http://www.pbgy.hu/hu/e/"],
    megjegyzes: "A közvetítés YouTube-on fut, a gyülekezet élő oldalán automatikusan megjelenik.",
    ellenorizve: "2026-12"
  },
  {
    id: "jozsef-utca",
    nev: "József Utcai Baptista Gyülekezet",
    regio: "hu", orszag: "Magyarország", varos: "Budapest (VIII. ker.)", cim: "József utca, Budapest",
    idozona: "Europe/Budapest",
    alkalmak: [
      { nap: 0, ido: "10:00", leiras: "Délelőtti istentisztelet", kozvetites: true },
      { nap: 0, ido: "17:00", leiras: "Délutáni istentisztelet", kozvetites: true }
    ],
    youtubeCsatornaId: null,
    youtube: null,
    eloOldal: "https://jozsefutca.hu/component/content/article/69-honlaptartalom/321-elo-kozvetites",
    honlap: "https://jozsefutca.hu/",
    facebook: null,
    lelkipasztorok: [],
    forras: ["https://jozsefutca.hu/component/content/article/69-honlaptartalom/321-elo-kozvetites"],
    megjegyzes: "Az élő közvetítés helye a YouTube.",
    ellenorizve: "2026-12"
  },
  {
    id: "gyula",
    nev: "Gyulai Baptista Gyülekezet",
    regio: "hu", orszag: "Magyarország", varos: "Gyula", cim: null,
    idozona: "Europe/Budapest",
    alkalmak: [
      { nap: 0, ido: "10:00", leiras: "Délelőtti istentisztelet", kozvetites: true },
      { nap: 0, ido: "17:00", leiras: "Délutáni istentisztelet", kozvetites: true }
    ],
    youtubeCsatornaId: null,
    youtube: null,
    eloOldal: "https://gyulaibaptista.hu/elo-kozvetites/",
    honlap: "https://gyulaibaptista.hu/",
    facebook: null,
    lelkipasztorok: [],
    forras: ["https://gyulaibaptista.hu/elo-kozvetites/"],
    megjegyzes: null,
    ellenorizve: "2026-12"
  },
  {
    id: "koszikla-budaors",
    nev: "Kőszikla Baptista Gyülekezet",
    regio: "hu", orszag: "Magyarország", varos: "Budaörs", cim: "2040 Budaörs, Liget u. 3/2 (Terrapark irodaház)",
    idozona: "Europe/Budapest",
    alkalmak: [],
    youtubeCsatornaId: null,
    youtube: null,
    eloOldal: null,
    honlap: "https://www.kosziklagyulekezet.hu/",
    facebook: null,
    lelkipasztorok: [],
    forras: ["https://www.kosziklagyulekezet.hu/hu/kapcsolat", "https://www.baptist.hu/tag/koszikla-gyulekezet/"],
    megjegyzes: "Budapesten is vannak kiscsoportjai (XI. és XXII. ker.). Istentiszteleti felvételek a baptist.hu oldalon is.",
    ellenorizve: "2026-12"
  },

  /* ======================== ERDÉLY ÉS PARTIUM ========================= */
  {
    id: "nagyvarad-belvarosi",
    nev: "Nagyvárad Belvárosi Magyar Baptista Gyülekezet",
    regio: "erdely", orszag: "Románia", varos: "Nagyvárad (Oradea)", cim: "Strandului utca 10, Nagyvárad",
    idozona: "Europe/Bucharest",
    alkalmak: [
      { nap: 0, ido: "11:00", leiras: "Délelőtti istentisztelet", kozvetites: true },
      { nap: 0, ido: "18:00", leiras: "Esti istentisztelet", kozvetites: true }
    ],
    youtubeCsatornaId: "UCSC1OXKJF4cZJepS-r8s6yw",
    youtube: "https://www.youtube.com/channel/UCSC1OXKJF4cZJepS-r8s6yw",
    eloOldal: null,
    honlap: "https://nbbgy.ro/",
    facebook: null,
    lelkipasztorok: [],
    forras: ["https://www.youtube.com/channel/UCSC1OXKJF4cZJepS-r8s6yw", "https://www.rmbgysz.ro/media-linkek/"],
    megjegyzes: null,
    ellenorizve: "2026-12"
  },
  {
    id: "szatmarnemeti",
    nev: "Szatmárnémeti Magyar Baptista Gyülekezet",
    regio: "erdely", orszag: "Románia", varos: "Szatmárnémeti (Satu Mare)", cim: null,
    idozona: "Europe/Bucharest",
    alkalmak: [{ nap: 0, ido: null, leiras: "Vasárnapi istentiszteletek (élő adás)", kozvetites: true }],
    youtubeCsatornaId: null,
    youtube: null,
    eloOldal: "https://www.szatmaribaptista.ro/",
    honlap: "https://www.szatmaribaptista.ro/",
    facebook: null,
    lelkipasztorok: [],
    forras: ["http://www.szatmaribaptista.ro/"],
    megjegyzes: "2020 óta közvetít élőben YouTube-on és Facebookon; a felvételek a honlapon visszanézhetők.",
    ellenorizve: "2026-12"
  },
  {
    id: "kolozsvar-koszikla",
    nev: "Kőszikla Baptista Gyülekezet (Kolozsvár)",
    regio: "erdely", orszag: "Románia", varos: "Kolozsvár (Cluj-Napoca)", cim: null,
    idozona: "Europe/Bucharest",
    alkalmak: [],
    youtubeCsatornaId: null, youtube: null, eloOldal: null, honlap: null, facebook: null,
    lelkipasztorok: [],
    forras: ["https://kronika.ro/erdelyi-hirek/baptista-gyulekezet-kolozsvar-otthont-kozosseget-nyujt"],
    megjegyzes: "Fiatalokat befogadó gyülekezet; közvetítési adatot nem találtunk.",
    ellenorizve: "2026-12"
  },
  /* Az RMBGySz média-oldala szerint élő közvetítéssel rendelkeznek – csatorna-link még pótolandó */
  ...[
    ["arad-belvarosi", "Arad Belvárosi Magyar Baptista Gyülekezet", "Arad"],
    ["arad-2", "Arad II. Magyar Baptista Gyülekezet", "Arad"],
    ["agya", "Ágyai Magyar Baptista Gyülekezet", "Ágya (Adea)"],
    ["bihar", "Bihari Magyar Baptista Gyülekezet", "Bihar (Biharia)"],
    ["erszollos", "Érszőllősi Magyar Baptista Gyülekezet", "Érszőllős (Săuca)"],
    ["rogerius", "Rogériuszi Magyar Baptista Gyülekezet", "Nagyvárad (Rogériusz negyed)"],
    ["zilah", "Zilahi Magyar Baptista Gyülekezet", "Zilah (Zalău)"]
  ].map(([id, nev, varos]) => ({
    id, nev, regio: "erdely", orszag: "Románia", varos, cim: null,
    idozona: "Europe/Bucharest",
    alkalmak: [],
    youtubeCsatornaId: null, youtube: null,
    eloOldal: "https://www.rmbgysz.ro/media-linkek/",
    honlap: null, facebook: null,
    lelkipasztorok: [],
    forras: ["https://www.rmbgysz.ro/media-linkek/"],
    megjegyzes: "A Romániai Magyar Baptista Gyülekezetek Szövetsége média-oldala élő közvetítéssel szerepelteti; a pontos csatorna-link pótolandó.",
    ellenorizve: "2026-12"
  })),

  /* ============================ FELVIDÉK ============================== */
  /* Egyelőre nem találtunk ellenőrizhető, közvetítő felvidéki magyar baptista gyülekezetet. */

  /* ========================== ÉSZAK-AMERIKA =========================== */
  {
    id: "chicago",
    nev: "Hungarian Baptist Church of Chicago – Chicagói Magyar Baptista Gyülekezet",
    regio: "amerika", orszag: "USA", varos: "Chicago, IL", cim: "5757 W Windsor Ave, Chicago, IL 60630",
    idozona: "America/Chicago",
    alkalmak: [],
    youtubeCsatornaId: null,
    youtube: "https://www.youtube.com/@hungarianbaptistchurchchicago",
    eloOldal: null,
    honlap: "https://hungarianchicagobaptist.org/",
    facebook: null,
    lelkipasztorok: [{ nev: "Lukács János", szerep: "vezető lelkipásztor", megjegyzes: null }],
    forras: ["https://www.faithstreet.com/church/hungarian-baptist-church-chicago-il", "https://www.amhirlap.com/2020/01/hungarian-baptist-church-chicago.html"],
    megjegyzes: "Egy régebbi lista 3827 N Oak Park Ave címet is említ – ellenőrizendő.",
    ellenorizve: "2026-12"
  },
  {
    id: "cleveland-betania",
    nev: "Hungarian Bethany Baptist Church – Clevelandi Magyar Bétánia Baptista Gyülekezet",
    regio: "amerika", orszag: "USA", varos: "Cleveland, OH", cim: "4124 Stickney Ave, Cleveland, OH",
    idozona: "America/New_York",
    alkalmak: [
      { nap: 0, ido: "10:45", leiras: "Magyar nyelvű istentisztelet", kozvetites: null },
      { nap: 0, ido: "17:00", leiras: "Magyar nyelvű istentisztelet", kozvetites: null }
    ],
    youtubeCsatornaId: null, youtube: null, eloOldal: null,
    honlap: null, facebook: null,
    lelkipasztorok: [{ nev: "Pintér Zoltán", szerep: "lelkipásztor", megjegyzes: "Az Amerikai Magyar Hírlap 2020-as listája szerint; egy régebbi lista Tóth L. Pétert említi." }],
    forras: ["https://www.amhirlap.com/2020/01/hungarian-bethany-bapt-church.html", "https://hungariancleveland.org/hungarian-church-services/"],
    megjegyzes: "YouTube-közvetítést nem találtunk.",
    ellenorizve: "2026-12"
  },
  {
    id: "new-york",
    nev: "First Hungarian Baptist Church of New York (FHBCNYC)",
    regio: "amerika", orszag: "USA", varos: "New York, NY", cim: null,
    idozona: "America/New_York",
    alkalmak: [],
    youtubeCsatornaId: null, youtube: null, eloOldal: null, honlap: null, facebook: null,
    lelkipasztorok: [],
    forras: ["https://www.youtube.com/watch?v=pzSrsUGE9tg", "https://www.hungarianchristian.org/baptist-churches"],
    megjegyzes: "Van YouTube-videóoldala; a csatorna pontos címe pótolandó.",
    ellenorizve: "2026-12"
  },
  {
    id: "alhambra",
    nev: "American Hungarian Baptist Church – Alhambra",
    regio: "amerika", orszag: "USA", varos: "Alhambra, CA", cim: null,
    idozona: "America/Los_Angeles",
    alkalmak: [],
    youtubeCsatornaId: null, youtube: null, eloOldal: null, honlap: null, facebook: null,
    lelkipasztorok: [],
    forras: ["https://www.hungarianchristian.org/baptist-churches"],
    megjegyzes: "YouTube-videóoldallal szerepel a Hungarian Christian Resources listáján; link pótolandó.",
    ellenorizve: "2026-12"
  },
  {
    id: "toronto",
    nev: "First Hungarian Baptist Church Toronto",
    regio: "amerika", orszag: "Kanada", varos: "Toronto, ON", cim: null,
    idozona: "America/Toronto",
    alkalmak: [],
    youtubeCsatornaId: null, youtube: null, eloOldal: null, honlap: null, facebook: null,
    lelkipasztorok: [],
    forras: ["https://www.hungarianchristian.org/baptist-churches"],
    megjegyzes: "Videóoldallal szerepel a Hungarian Christian Resources listáján; link pótolandó.",
    ellenorizve: "2026-12"
  },

  /* ============================ AUSZTRÁLIA ============================ */
  {
    id: "melbourne",
    nev: "The First Hungarian Baptist Church – Melbourne-i Első Magyar Baptista Gyülekezet",
    regio: "ausztralia", orszag: "Ausztrália", varos: "Noble Park (Melbourne), VIC", cim: "130 Railway Pde, Noble Park VIC 3174",
    idozona: "Australia/Melbourne",
    alkalmak: [],
    youtubeCsatornaId: null, youtube: null, eloOldal: null, honlap: null, facebook: null,
    lelkipasztorok: [],
    forras: ["https://www.buv.com.au/find-a-church/"],
    megjegyzes: "Sydney-ben magyar baptista gyülekezetet nem találtunk – ha ismer egyet, kérjük, jelezze.",
    ellenorizve: "2026-12"
  },

  /* ======================= HELYSZÍN NEM ISMERT ======================== */
  {
    id: "elo-remeny",
    nev: "Élő Remény Baptista Gyülekezet",
    regio: "egyeb", orszag: null, varos: null, cim: null,
    idozona: "Europe/Budapest",
    alkalmak: [],
    youtubeCsatornaId: "UCSGjEV34fH8FEXTQ-x3e3mA",
    youtube: "https://www.youtube.com/channel/UCSGjEV34fH8FEXTQ-x3e3mA",
    eloOldal: null, honlap: null, facebook: null,
    lelkipasztorok: [],
    forras: ["https://www.youtube.com/channel/UCSGjEV34fH8FEXTQ-x3e3mA"],
    megjegyzes: "A csatorna élő istentiszteleteket közvetít; a gyülekezet helye pótolandó.",
    ellenorizve: "2026-12"
  }
];
