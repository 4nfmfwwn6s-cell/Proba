/* Baptista Iránytű – Bibliaolvasó: magyarul a Revideált Károli Biblia (1908), angolul a King James Version (1769) – mindkettő közkincs.
   A szöveg (biblia-karoli.json) első használatkor letöltődik, a service worker
   elmenti, utána internet nélkül is olvasható. */
(function () {
  "use strict";
  var DATA = null, STORE = {}, LOADING = {}, bsLang = null;
  var FILE = { hu: "biblia-karoli.json", en: "bible-kjv.json" };   // angolul a King James (1769, közkincs)
  var ALIAS_EN = { "Psalms": "Psalm", "SongofSongs": "SongofSolomon", "Song": "SongofSolomon", "Revelations": "Revelation" };
  var ALIAS = { "Bírák": "Bír", "Rút": "Ruth", "Én": "Énekek", "Énekek éneke": "Énekek", "Siral": "JSir", "JerSir": "JSir", "Csel": "ApCsel",
    "1Thess": "1Thessz", "2Thess": "2Thessz", "1Pét": "1Pt", "2Pét": "2Pt", "Fm": "Filem", "Filemon": "Filem", "Zof": "Zof", "Sof": "Zof" };
  var TX = {
    hu: { load: "A Biblia betöltése…", fail: "A Biblia szövege még nincs a telefonon. Kapcsolódj egyszer az internethez, utána offline is olvasható.", chap: "Teljes fejezet", back: "‹ Vissza az igéhez", prev: "‹ Előző", next: "Következő ›", close: "Bezárás", nf: "Ezt az igehelyet nem találom:" },
    en: { load: "Loading the Bible…", fail: "The Bible text is not on this device yet. Connect to the internet once; after that it works offline.", chap: "Whole chapter", back: "‹ Back to the passage", prev: "‹ Previous", next: "Next ›", close: "Close", nf: "Passage not found:" }
  };
  var lang = "hu", lastRef = null, el = null, mode = "pass";
  function t(k) { return TX[lang][k]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function load(lg) {
    var k = lg || lang;
    if (STORE[k]) { if (k === lang) DATA = STORE[k]; return Promise.resolve(STORE[k]); }
    if (!LOADING[k]) LOADING[k] = fetch(FILE[k]).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) { STORE[k] = d; return d; }, function (e) { LOADING[k] = null; throw e; });
    return LOADING[k].then(function (d) { if (k === lang) DATA = d; return d; });
  }
  function bookIdx(name) {
    name = name.replace(/\s+/g, "");
    if (lang === "en") { name = ALIAS_EN[name] || name; return DATA.n.map(function (x) { return x.replace(/\s+/g, ""); }).indexOf(name); }
    name = ALIAS[name] || name;
    return DATA.n.indexOf(name);
  }
  function nv(b, c) { var ch = DATA.b[b][c - 1]; return ch ? ch.length : 0; }
  function valid(b, r) { return r.c1 >= 1 && r.c2 <= DATA.b[b].length && r.v1 >= 1 && r.v1 <= nv(b, r.c1) && r.v2 <= nv(b, r.c2) && (r.c1 < r.c2 || r.v1 <= r.v2); }

  /* "Gal 4:4–5; 1Jn 4:9–10, 14–17" → [{b,c1,v1,c2,v2,label}] */
  function parseNums(s, chap) {
    var out = [];
    s.split(",").forEach(function (p) {
      p = p.replace(/[‒–—]/g, "-").replace(/\s+/g, "").replace(/[a-z]$/, "");
      if (!p) return;
      var m = p.match(/^(?:(\d+):)?(\d+)[a-z]?(?:-(?:(\d+):)?(\d+)[a-z]?)?$/);
      if (!m) { m = p.match(/^(\d+)$/); if (!m) return; }
      var c1, v1, c2, v2;
      if (m[1] === undefined && m[3] === undefined && p.indexOf(":") < 0 && chap === null) {
        c1 = +m[2]; v1 = 1; c2 = m[4] ? +m[4] : c1; v2 = 999;      // egész fejezet(ek): "Zsolt 23"
      } else {
        c1 = m[1] !== undefined ? +m[1] : chap; v1 = +m[2];
        c2 = m[3] !== undefined ? +m[3] : c1; v2 = m[4] !== undefined ? +m[4] : v1;
      }
      chap = c2;
      out.push({ c1: c1, v1: v1, c2: c2, v2: v2 });
    });
    return out;
  }
  function parse(ref) {
    var res = [], book = null;
    ref = ref.replace(/\s*[–-]\s*Károli:\s*([^;]+)/g, " (Károli: $1)")            // „Neh 4:8b – Károli: 4:14b”
      .replace(/(\d)\s+(?=(?:[1-5]\s?)?[A-ZÁÉÍÓÖŐÚÜŰ][a-záéíóöőúüű]+\s*\d)/g, function (m, d, i, s) { // hiányzó pontosvessző két könyv között
        return /(^|;)\s*[1-5]$/.test(s.slice(0, i + 1)) ? m : d + "; ";                     // de az „1 Corinthians” sorszáma marad
      });
    ref.split(";").forEach(function (seg) {
      seg = seg.trim(); if (!seg) return;
      var paren = null, pm = seg.match(/\(([^)]*)\)\s*$/);
      if (pm) { paren = pm[1]; seg = seg.slice(0, pm.index).trim(); }
      var bm = seg.match(/^((?:[1-5]\s?)?[A-ZÁÉÍÓÖŐÚÜŰ][A-Za-záéíóöőúüű]*(?:\s(?:of\s)?[A-Z][a-z]+)*)\s*(\d.*)$/);
      var nums = seg;
      if (bm) { var bi = bookIdx(bm[1]); if (bi < 0) return; book = bi; nums = bm[2]; }
      if (book === null) return;
      if (DATA.b[book].length === 1 && nums.indexOf(":") < 0) nums = "1:" + nums.replace(/,\s*/g, ",1:").replace(/1:(\d+[a-z]?)\s*[‒–—-]\s*(\d)/g, "1:$1-$2"); // egyfejezetes könyv: „Júd 3”
      var parts = parseNums(nums, bm ? null : (res.length ? res[res.length - 1].c2 : null));
      if (paren) {
        // A zárójeles szám a Károli-számozás (pl. „Neh 4:9–17 (4:15–23)”), ha az érvényes.
        var alt = parseNums(paren.replace(/^.*?:\s*(?=\d+:)/, "").replace(/^\D*(?=\d+:)/, ""), null);
        var at = parts.length - 1;
        for (var k = parts.length - 1; k >= 0; k--) if (alt.length && parts[k].c1 === alt[0].c1) { at = k; break; }
        var hit = alt.length && parts.some(function (x) { return x.c1 === alt[0].c1; });
        if (alt.length && !hit) {                       // a zárójel egy korábbi szakaszra vonatkozik (pl. Náh … 2:2–7; 3:1–3 (Károli: 2:1–6))
          var done = false;
          for (var j = res.length - 1; j >= 0; j--) if (res[j].b === book && res[j].c1 === alt[0].c1) { alt[0].b = book; if (valid(book, clamp(book, alt[0]))) res[j] = alt[0]; done = true; break; }
          if (!done && parts.length && valid(book, clamp(book, alt[0]))) parts.splice(parts.length - 1, 1, alt[0]);   // „Mal 3:19–21 (4:1–3)”
        } else if (alt.length && at >= 0 && valid(book, clamp(book, alt[0]))) parts.splice(at, 1, alt[0]);
      }
      parts.forEach(function (r) { r.b = book; r = clamp(book, r); if (valid(book, r)) res.push(r); });
    });
    return res;
  }
  function clamp(b, r) { var n = nv(b, r.c2); if (n && r.v2 > n) r.v2 = n; return r; }
  function label(r) {
    var s = DATA.n[r.b] + " " + r.c1 + ":" + r.v1;
    if (r.c2 !== r.c1) s += "–" + r.c2 + ":" + r.v2; else if (r.v2 !== r.v1) s += "–" + r.v2;
    return s;
  }
  function verses(r) {
    var h = "";
    for (var c = r.c1; c <= r.c2; c++) {
      var ch = DATA.b[r.b][c - 1], a = c === r.c1 ? r.v1 : 1, z = c === r.c2 ? r.v2 : ch.length;
      if (r.c2 !== r.c1) h += '<div class="bib-ch">' + c + ". " + (lang === "en" ? "chapter" : "rész") + "</div>";
      for (var v = a; v <= z; v++) h += '<p><sup>' + v + "</sup>" + esc(ch[v - 1]) + "</p>";
    }
    return h;
  }

  function ui() {
    if (el) return el;
    el = document.createElement("div");
    el.id = "bib"; el.className = "bib"; el.hidden = true;
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    el.innerHTML = '<div class="bib-box"><div class="bib-head"><button id="bibBack" class="bib-back"></button><b id="bibTitle"></b><button id="bibClose" class="bib-x"></button></div>' +
      '<div class="bib-nav" id="bibNav" hidden><select id="bibBook"></select><select id="bibChap"></select></div>' +
      '<div class="bib-body" id="bibBody"></div><div class="bib-foot" id="bibFoot"></div></div>';
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      if (e.target === el || e.target.id === "bibClose") return close();
      if (e.target.id === "bibBack") { if (mode === "chap" && lastRef) open(lastRef, lang, true); else close(); return; }
      var b = e.target.closest("[data-bc]");
      if (b) { var p = b.getAttribute("data-bc").split(","); chapter(+p[0], +p[1], p[2] ? { c1: +p[2], v1: +p[3], c2: +p[4], v2: +p[5] } : null); return; }
      if (e.target.closest("[data-back]")) open(lastRef, lang, true);
    });
    el.querySelector("#bibBook").onchange = function () { chapter(+this.value, 1); };
    el.querySelector("#bibChap").onchange = function () { chapter(+el.querySelector("#bibBook").value, +this.value); };
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !el.hidden) close(); });
    window.addEventListener("popstate", function () { if (!el.hidden) { el.hidden = true; document.body.classList.remove("bib-open"); } });
    return el;
  }
  function show(title) {
    ui();
    el.querySelector("#bibBack").textContent = lang === "en" ? "‹ Back" : "‹ Vissza";
    el.querySelector("#bibClose").textContent = "✕"; el.querySelector("#bibClose").setAttribute("aria-label", t("close"));
    el.querySelector("#bibTitle").textContent = title;
    if (el.hidden) { el.hidden = false; document.body.classList.add("bib-open"); history.pushState({ tab: history.state && history.state.tab, bib: 1 }, ""); }
  }
  function close() { if (el && !el.hidden) { if (history.state && history.state.bib) history.back(); else { el.hidden = true; document.body.classList.remove("bib-open"); } } }

  function open(ref, lg, keepHist) {
    lang = lg === "en" ? "en" : "hu"; lastRef = ref; mode = "pass";
    show(ref);
    var body = el.querySelector("#bibBody"), foot = el.querySelector("#bibFoot");
    el.querySelector("#bibNav").hidden = true; foot.innerHTML = "";
    body.innerHTML = '<div class="bib-msg">' + t("load") + "</div>";
    load().then(function () {
      var rs = parse(ref);
      if (!rs.length) { body.innerHTML = '<div class="bib-msg">' + t("nf") + " " + esc(ref) + "</div>"; return; }
      var h = "";
      rs.forEach(function (r) {
        h += '<div class="bib-pass">' + (rs.length > 1 ? '<div class="bib-ref">' + esc(label(r)) + "</div>" : "") + verses(r) +
          '<button class="bib-btn" data-bc="' + [r.b, r.c1, r.c1, r.v1, r.c2, r.v2].join(",") + '">📖 ' + t("chap") + " (" + esc(DATA.n[r.b] + " " + r.c1) + ")</button></div>";
      });
      body.innerHTML = h; body.scrollTop = 0;
      foot.innerHTML = '<span class="bib-src">' + esc(DATA.t) + "</span>";
    }, function () { body.innerHTML = '<div class="bib-msg">' + t("fail") + "</div>"; });
  }
  function chapter(b, c, hl) {
    mode = "chap";
    var body = el.querySelector("#bibBody"), nav = el.querySelector("#bibNav"), bs = el.querySelector("#bibBook"), cs = el.querySelector("#bibChap");
    if (!bs.options.length || bsLang !== lang) bsLang = lang, bs.innerHTML = DATA.f.map(function (f, i) { return '<option value="' + i + '">' + esc(f) + "</option>"; }).join("");
    bs.value = b;
    cs.innerHTML = DATA.b[b].map(function (_, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + ". " + (lang === "en" ? "chapter" : "rész") + "</option>"; }).join("");
    cs.value = c; nav.hidden = false;
    el.querySelector("#bibTitle").textContent = DATA.n[b] + " " + c;
    var ch = DATA.b[b][c - 1], h = "", first = null;
    ch.forEach(function (tx, i) {
      var v = i + 1, on = hl && (c > hl.c1 || (c === hl.c1 && v >= hl.v1)) && (c < hl.c2 || (c === hl.c2 && v <= hl.v2));
      if (on && first === null) first = v;
      h += '<p id="bv' + v + '"' + (on ? ' class="hl"' : "") + "><sup>" + v + "</sup>" + esc(tx) + "</p>";
    });
    body.innerHTML = h;
    var pb = c > 1 ? [b, c - 1] : b > 0 ? [b - 1, DATA.b[b - 1].length] : null;
    var nb = c < DATA.b[b].length ? [b, c + 1] : b < 65 ? [b + 1, 1] : null;
    var hk = hl ? "," + [hl.c1, hl.v1, hl.c2, hl.v2].join(",") : "";
    el.querySelector("#bibFoot").innerHTML =
      (pb ? '<button class="bib-btn" data-bc="' + pb.join(",") + hk + '">' + t("prev") + "</button>" : "<span></span>") +
      (lastRef ? '<button class="bib-btn" data-back="1">' + t("back") + "</button>" : "") +
      (nb ? '<button class="bib-btn" data-bc="' + nb.join(",") + hk + '">' + t("next") + "</button>" : "<span></span>");
    if (first) { var p = body.querySelector("#bv" + first); body.scrollTop = Math.max(0, p.offsetTop - body.offsetTop - 12); } else body.scrollTop = 0;
  }
  /* Könyvtől függetlenül: a Biblia elejéről, vagy a megadott könyv/fejezet */
  function browse(lg, b, c) { lang = lg === "en" ? "en" : "hu"; lastRef = null; show(lang === "en" ? "Bible" : "Biblia"); el.querySelector("#bibBody").innerHTML = '<div class="bib-msg">' + t("load") + "</div>"; load().then(function () { chapter(b || 0, c || 1); }, function () { el.querySelector("#bibBody").innerHTML = '<div class="bib-msg">' + t("fail") + "</div>"; }); }

  window.Biblia = { open: open, browse: browse, preload: function (lg) { return load(lg === "en" ? "en" : "hu").catch(function () {}); }, _parse: function (r) { return load().then(function () { return parse(r).map(label); }); } };
})();
