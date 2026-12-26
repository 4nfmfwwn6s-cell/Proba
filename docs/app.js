/* Vezérfonal 2027 – webes alkalmazás (PWA) */
(function () {
  "use strict";

  var HONAPOK = ["január", "február", "március", "április", "május", "június", "július",
    "augusztus", "szeptember", "október", "november", "december"];
  var NAPOK = ["vasárnap", "hétfő", "kedd", "szerda", "csütörtök", "péntek", "szombat"];
  var DOW = ["H", "K", "Sze", "Cs", "P", "Szo", "V"];

  var EN = window.VEZERFONAL_EN || { t: {}, r: {}, s: {} };
  var LANG = localStorage.getItem("vf-lang") || ((navigator.language || "hu").slice(0, 2) === "hu" ? "hu" : "en");
  var UI = {
    hu: { prevDay: "‹ Előző nap", today: "Ma", nextDay: "Következő ›", tabHome: "Iránytű", hPre: "ERDÉLYI", hT1: "BAPTISTA", hT2: "IRÁNYTŰ", hIgek: "Igék", hUt: "Útvonalak", hKozv: "Közvetítések", tabIgek: "Vezérfonal", tabCim: "Címlista", tabKozv: "Közvetítések",
      prevMonth: "Előző hónap", nextMonth: "Következő hónap", week: ". hét", morning: "Reggeli ige", evening: "Esti ige",
      prayer: "Imaóra", prayerWeek: "Imaóra – a hét imaórája", study: "Bibliaóra", golden: "Aranymondás: ",
      noToday: function (d) { return "A mai naphoz (" + d + ") nincs ige a Vezérfonal 2027-ben; a legközelebbi nap látható."; },
      search: "Keresés: gyülekezet, település, lelkipásztor…", district: "Körzet", allSec: "Minden körzet és lista",
      items: " tétel", none: "Nincs találat.", hits: " találat", back: "‹ Vissza a listákhoz", map: "📍 Térkép", town: "📍 Település", yt: "▶ YouTube", sermons: "▶ Igehirdetései", roma: "roma",
      parent: function (x) { return x + " körzetéhez tartozik"; }, other: "🌐 English", otherLabel: "Switch to English" },
    en: { prevDay: "‹ Previous day", today: "Today", nextDay: "Next ›", tabHome: "Compass", hPre: "TRANSYLVANIAN", hT1: "BAPTIST", hT2: "COMPASS", hIgek: "Scripture", hUt: "Directions", hKozv: "Live streams", tabIgek: "Readings", tabCim: "Directory", tabKozv: "Live streams",
      prevMonth: "Previous month", nextMonth: "Next month", week: "", morning: "Morning reading", evening: "Evening reading",
      prayer: "Prayer meeting", prayerWeek: "Prayer meeting – topic of the week", study: "Bible study", golden: "Memory verse: ",
      noToday: function (d) { return "There is no reading for today (" + d + ") in Vezérfonal 2027; the nearest day is shown."; },
      search: "Search: church, town, pastor…", district: "District", allSec: "All districts and lists",
      items: " entries", none: "No results.", hits: " results", back: "‹ Back to lists", map: "📍 Map", town: "📍 Village", yt: "▶ YouTube", sermons: "▶ Sermons", roma: "Roma",
      parent: function (x) { return "Belongs to the district of " + x; }, other: "🌐 Magyar", otherLabel: "Váltás magyarra" }
  };
  function L(k) { return UI[LANG][k]; }
  function T(x) { return LANG === "en" && x ? (EN.t[x] || x) : x; }
  function RF(x) { return LANG === "en" && x ? (EN.r[x] || x) : x; }
  function S(x) { return LANG === "en" && x ? (EN.s[x] || x) : x; }
  var MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var DOW_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  var IGEK = window.VEZERFONAL_IGEK;
  var CIM = window.VEZERFONAL_CIMLISTA;
  var keys = Object.keys(IGEK).sort();
  var FIRST = keys[0], LAST = keys[keys.length - 1];

  function $(id) { return document.getElementById(id); }
  function iso(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function fromIso(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); }
  function huDate(s) {
    var d = fromIso(s);
    if (LANG === "en") return DAYS_EN[d.getDay()] + ", " + MONTHS_EN[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
    return d.getFullYear() + ". " + HONAPOK[d.getMonth()] + " " + d.getDate() + "., " + NAPOK[d.getDay()];
  }
  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------- Igék / naptár ---------------- */
  var todayIso = iso(new Date());
  var selected = IGEK[todayIso] ? todayIso : (todayIso < FIRST ? FIRST : LAST);
  var view = fromIso(selected); view.setDate(1);

  function renderCalendar() {
    var y = view.getFullYear(), m = view.getMonth();
    $("monthLabel").textContent = LANG === "en" ? MONTHS_EN[m] + " " + y : y + ". " + HONAPOK[m];
    var g = $("calGrid");
    var html = (LANG === "en" ? DOW_EN : DOW).map(function (n, i) { return '<div class="dow' + (i === 6 ? " sun" : "") + '">' + n + "</div>"; }).join("");
    var start = new Date(y, m, 1);
    var offset = (start.getDay() + 6) % 7; // hétfővel kezdődik
    start.setDate(1 - offset);
    var cells = Math.ceil((offset + new Date(y, m + 1, 0).getDate()) / 7) * 7;
    for (var i = 0; i < cells; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var k = iso(d), e = IGEK[k];
      var cls = [];
      if (d.getMonth() !== m) cls.push("out");
      if (d.getDay() === 0) cls.push("sun");
      if (k === todayIso) cls.push("today");
      if (k === selected) cls.push("sel");
      if (e && (e.unnep || e.kulon_imaora)) cls.push("special");
      html += '<button data-d="' + k + '" class="' + cls.join(" ") + '"' + (e ? "" : " disabled") +
        ' aria-label="' + huDate(k) + '">' + d.getDate() + "</button>";
    }
    g.innerHTML = html;
    var first = fromIso(FIRST), last = fromIso(LAST);
    $("prevMonth").disabled = (y * 12 + m) <= (first.getFullYear() * 12 + first.getMonth());
    $("nextMonth").disabled = (y * 12 + m) >= (last.getFullYear() * 12 + last.getMonth());
  }

  function block(label, ref, title, extra) {
    return '<div class="block' + (extra || "") + '"><div class="label">' + esc(label) + "</div>" +
      (ref ? '<div class="ref">' + esc(ref) + "</div>" : "") +
      (title ? '<div class="title">' + esc(title) + "</div>" : "") + "</div>";
  }

  function renderDay() {
    var e = IGEK[selected];
    var h = "<h2>" + huDate(selected) + "</h2>";
    h += '<div class="week">' + (LANG === "en" ? "Week " + e.het : e.het + L("week")) + "</div>";
    if (selected !== todayIso && !IGEK[todayIso] && (selected === FIRST || selected === LAST)) {
      h += '<div class="info">' + esc(L("noToday")(huDate(todayIso))) + "</div>";
    }
    if (e.unnep) h += '<div class="holiday">' + esc(T(e.unnep)) + "</div>";
    if (e.reggel) h += block(L("morning"), RF(e.reggel.ige), T(e.reggel.cim));
    if (e.este) h += block(L("evening"), RF(e.este.ige), T(e.este.cim));
    (e.kulon_imaora || []).forEach(function (im) { h += block(L("prayer"), RF(im.ige), T(im.szoveg)); });
    if (e.imaora) h += block(L("prayerWeek"), RF(e.imaora.ige), T(e.imaora.szoveg), " sunday");
    if (e.bibliaora) {
      var b = e.bibliaora;
      h += '<div class="block sunday"><div class="label">' + L("study") + '</div><div class="title">' + esc(T(b.cim)) +
        '</div><div class="ref">' + esc(RF(b.ige)) + "</div>" +
        (b.aranymondas ? '<div class="golden"><span class="label">' + L("golden") + "</span><b>" + esc(RF(b.aranymondas)) + "</b></div>" : "") +
        "</div>";
    }
    $("day").innerHTML = h;
  }

  function select(k, scroll) {
    if (!IGEK[k]) return;
    selected = k;
    view = fromIso(k); view.setDate(1);
    renderCalendar(); renderDay();
    if (scroll && window.innerWidth < 820) $("day").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("calGrid").addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-d]");
    if (b && !b.disabled) select(b.getAttribute("data-d"), true);
  });
  $("prevMonth").onclick = function () { view.setMonth(view.getMonth() - 1); renderCalendar(); };
  $("nextMonth").onclick = function () { view.setMonth(view.getMonth() + 1); renderCalendar(); };
  $("prevDay").onclick = function () { select(addDays(selected, -1)); };
  $("nextDay").onclick = function () { select(addDays(selected, 1)); };
  $("today").onclick = function () { select(IGEK[todayIso] ? todayIso : (todayIso < FIRST ? FIRST : LAST)); };

  // Ujjhúzás a napi igén: előző / következő nap
  var tx = null, ty = null;
  $("day").addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  $("day").addEventListener("touchend", function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) select(addDays(selected, dx < 0 ? 1 : -1));
    tx = null;
  });
  document.addEventListener("keydown", function (e) {
    if (document.activeElement && /INPUT|SELECT/.test(document.activeElement.tagName)) return;
    if ($("view-igek").hidden) return;
    var map = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (map[e.key]) { e.preventDefault(); select(addDays(selected, map[e.key])); }
  });

  // Ha a program éjfélen át nyitva marad vagy háttérből tér vissza, frissítjük a "ma"-t
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) return;
    var t = iso(new Date());
    if (t !== todayIso) { var wasToday = selected === todayIso; todayIso = t; if (wasToday && IGEK[t]) select(t); else renderCalendar(); }
  });

  /* ---------------- Címlista ---------------- */
  var PHONE = /(\+\d{1,2}(?:\s?-\d{1,3}){1,2}[\s-]\d{3,4}(?:\s\d{3,4})?|00\s?36\s?\d{9}|0\d{3}\s?\d{3}\s?\d{3}(?!\d)|0\d{3}\s\d{6}(?!\d)|0\d{2}\s\d{7}(?!\d))/g;
  var EMAIL = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;
  var WEB = /\b((?:https?:\/\/|www\.)[\w.\/-]+[\w\/])/g;

  function norm(s) {
    return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/ş|ș/g, "s").replace(/ţ|ț/g, "t");
  }

  // Szöveg -> HTML: linkek és kiemelés
  function rich(text, terms) {
    var parts = [], re = new RegExp(PHONE.source + "|" + EMAIL.source + "|" + WEB.source, "g"), last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parts.push(hl(text.slice(last, m.index), terms));
      var t = m[0];
      if (m[1]) parts.push('<a href="tel:' + t.replace(/[^\d+]/g, "").replace(/^0036/, "+36") + '">' + hl(t, terms) + "</a>");
      else if (m[2]) parts.push('<a href="mailto:' + esc(t) + '">' + hl(t, terms) + "</a>");
      else parts.push('<a href="' + esc(/^http/.test(t) ? t : "https://" + t) + '" target="_blank" rel="noopener">' + hl(t, terms) + "</a>");
      last = m.index + t.length;
    }
    parts.push(hl(text.slice(last), terms));
    return parts.join("");
  }
  // Kiemelés ékezet-független kereséssel
  function hl(text, terms) {
    if (!terms || !terms.length) return esc(text);
    var n = norm(text);
    if (n.length !== text.length) return esc(text);
    var marks = new Array(text.length).fill(false);
    terms.forEach(function (t) {
      var i = 0;
      while ((i = n.indexOf(t, i)) !== -1) { for (var j = i; j < i + t.length; j++) marks[j] = true; i += t.length; }
    });
    var out = "", open = false;
    for (var i = 0; i < text.length; i++) {
      if (marks[i] && !open) { out += "<mark>"; open = true; }
      if (!marks[i] && open) { out += "</mark>"; open = false; }
      out += esc(text[i]);
    }
    return out + (open ? "</mark>" : "");
  }

  // Indexelés
  var ALL = [];
  CIM.szekciok.forEach(function (s, si) {
    s.csoportok.forEach(function (g) {
      g.kartyak.forEach(function (c) {
        var txt = [s.cim, g.cim, EN.s[s.cim] || "", EN.s[g.cim] || "", c.cim, c.fo || "", c.cim_cim || ""]
          .concat((c.helyek || []).map(function (h) { return h.nev + " " + h.cim; }))
          .concat(c.sorok).join(" ");
        ALL.push({ si: si, sec: s.cim, grp: g.cim, c: c, key: norm(txt), digits: txt.replace(/\D/g, "") });
      });
    });
  });

  var sel = $("sectionSel");
  function fillSel() {
    var v = sel.value;
    sel.innerHTML = '<option value="">' + L("allSec") + "</option>" +
      CIM.szekciok.map(function (s, i) { return '<option value="' + i + '">' + esc(S(s.cim)) + "</option>"; }).join("");
    sel.value = v;
  }
  fillSel();

  // Egy szövegsorból kiszedi a postai címet (vagy GPS-koordinátát) a térképes kereséshez
  function addrOf(l){
  var g=l.match(/GPS[^\d]*(\d+\.\d+)[^\d]+(\d+\.\d+)/); if(g) return g[1]+","+g[2];
  var u=l.match(/\d+ [^–]*?USA/); if(u) return u[0];
  var h=l.match(/(\d{4} Budapest,[^,]*?\d+[^,\s]*)/); if(h) return h[1]+", Magyarország";
  var hm=l.match(/([A-ZÁÉÍÓÖŐÚÜŰ][\p{L}]+ \d{4}, [^E]*?\(Magyarország\))/u); if(hm) return hm[1];
  var m=/\b\d{6}\b/.exec(l); if(!m) return null;
  var ct=l.slice(m.index+6).match(/^\s+([A-ZĂÂÎŞŢȘȚ][\p{L} .\-]+?),\s*(.*)$/u);
  if(ct){var r3=ct[2], e3=r3.match(/^.*?\bjud\.?\s*[A-ZĂÂÎŞŢȘȚ][\p{L}]+(?:-[A-ZĂÂÎŞŢȘȚ][\p{L}]+| Mare)?/iu);
    return ct[1]+" "+m[0]+", "+(e3?e3[0]:r3.split(/\s*,?\s*(?:Tel|Mob|E-?mail|Fax)\b/i)[0])+", România";}
  var sb=l.slice(0,m.index).match(/(str\.\s[^,]+,?\s*nr\.?\s*[\w\/]+),\s*([^,:]+?)\s*$/);
  if(sb){var r2=l.slice(m.index+6), e2=r2.match(/^.*?\bjud\.?\s*[A-ZĂÂÎŞŢȘȚ][\p{L}]+(?:-[A-ZĂÂÎŞŢȘȚ][\p{L}]+| Mare)?/iu);
    return sb[2]+" "+m[0]+", "+sb[1]+(e2?e2[0]:"")+", România";}
  var before=l.slice(0,m.index), d=before.lastIndexOf(" - "), i=Math.max(before.lastIndexOf(","),before.lastIndexOf(":"),before.lastIndexOf("–"),d<0?-1:d+2,(before.lastIndexOf("lp.")<0?-1:before.lastIndexOf("lp.")+2));
  var town=before.slice(i+1).trim();
  if(!town){var b2=before.slice(0,i), j=Math.max(b2.lastIndexOf(","),b2.lastIndexOf(":"));town=b2.slice(j+1).trim()}
  var rest=l.slice(m.index), e=rest.match(/^.*?\bjud\.?\s*[A-ZĂÂÎŞŢȘȚ][\p{L}]+(?:-[A-ZĂÂÎŞŢȘȚ][\p{L}]+| Mare)?/iu);
  var tail=e?e[0]:rest.split(/\s*,?\s*(?:Tel|Mob|E-?mail|Fax)\b/i)[0];
  return (town?town+" ":"")+tail.replace(/[,\s]+$/,"")+", România";
}
  // A címet a Google Térkép számára egyértelmű sorrendbe teszi: utca házszám, irányítószám település, megye
  function normAddr(q){
  var m=q.match(/^(.*?)\s*(\d{6}),?\s*(.*?)(?:[,\s]*\bjud\.?\s*([^,]+?))?(?:,\s*România)?$/i);
  if(!m) return q.replace(/\bstr[.:]\s*/g,"Strada ").replace(/\bșos\.\s*/g,"Șoseaua ").replace(/\bnr[.:]?\s*/g,"").replace(/\bjud\.?\s*/gi,"").replace(/, România$/, ", Romania");
  var town=m[1].replace(/[,\s]+$/,"").trim(), code=m[2], mid=m[3], county=(m[4]||"").replace(/\s*(Tel|Mob|E-?mail).*$/i,"").trim();
  mid=mid.replace(/,?\s*\b(?:Bl|bl|Sc|sc|Et|et|Ap|ap)\.\s*[\w\/]+/g,"")
    .replace(/\bstr[.:]\s*/g,"Strada ").replace(/\bnr[.:]?\s*/g,"").replace(/,\s*(?=\d)/g," ")
    .replace(/[.,\s]+$/,"").replace(/^[,\s]+/,"").trim();
  mid=mid.replace(/^Strada (Calea|Aleea|Piața|Bd)/,"$1");
  var street=!mid?"":/Strada|sect|Calea|Piața|P-ța|Aleea|Bd/i.test(mid)?mid:(town+" "+mid).trim();
  return (street?street+", ":"")+code+" "+town+(county?", "+county:"")+", Romania";
}
  function placeAddr(p) {
    if (!p.cim) return null;
    var q = /^[\p{Lu}][\p{L}.\- ]*\s\d{6}/u.test(p.cim) ? p.cim : p.nev.replace(/\s*\(.*?\)/g, "") + " " + p.cim;
    return q + ", România";
  }
  var GEO = window.IRANYTU_GEO || {}, YT = window.IRANYTU_YT || {};
  // Térkép-link: ha van ismert koordináta (a Google Térképen jelölt imaház, vagy falunál a település közepe), arra mutat;
  // különben (városokban) a pontos címre keres.
  function mapLink(q, cls, key) {
    var g = GEO[key || q], query, label = L("map");
    if (g && g.c) { query = g.c[0] + "," + g.c[1]; if (g.t === "v") label = L("town"); }
    else query = g && g.q ? g.q : normAddr(q);
    query = query.replace(/ş/g, "ș").replace(/Ş/g, "Ș").replace(/ţ/g, "ț").replace(/Ţ/g, "Ț");
    return '<a class="maps' + (cls || "") + '" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(query) + '"' + (g && g.t === "v" ? ' title="A település közepe"' : "") + ">" + label + "</a>";
  }
  function ytLink(key) {
    var y = YT[key];
    return y ? ' <a class="yt sm" target="_blank" rel="noopener" href="' + esc(y.u) + '">' + L("yt") + "</a>" : "";
  }
  function sermonLink(name) {
    return ' <a class="yt sm alt" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' +
      encodeURIComponent('"' + name + '" baptista igehirdetés') + '">' + L("sermons") + "</a>";
  }
  function pastorName(line) {
    var m = line.match(/^(?:Ügyintéző |Meghívott |Megbízott |Korábbi )?[Ll]p\.?:?\s*(?:néhai\s+)?(?:dr\.\s*)?([A-ZÁÉÍÓÖŐÚÜŰ][^,:†]*?)(?:\s*[,:–†-]|\s+[A-ZĂÂÎŞŢȘȚ][\p{Ll}ăâîşţșț]+\s+\d{6}|\s*$)/u);
    return m ? m[1].trim() : null;
  }
  function romaBadge(name) { return /roma/i.test(name) ? ' <span class="rbadge">' + L("roma") + "</span>" : ""; }
  function cardHtml(c, terms, sec) {
    var h = '<div class="dcard card"><h4>' + hl(c.cim, terms) + romaBadge(c.cim) + "</h4>";
    if (c.fo) h += '<div class="parent">' + hl(L("parent")(c.fo), terms) + "</div>";
    if (c.cim_cim) {
      h += '<div class="addr">' + rich(c.cim_cim, terms) + "</div>";
      var addrOnly = c.cim_cim.split(/\s(?:Tel|Mob|E-mail)/)[0];
      h += "<div>" + mapLink(addrOnly) + ytLink(addrOnly) + "</div>";
    }
    if (c.helyek && c.helyek.length) {
      h += "<ul>" + c.helyek.map(function (p) {
        var pa = placeAddr(p);
        return "<li>" + hl(p.nev, terms) + romaBadge(p.nev) + (p.cim ? ' <span class="a">– ' + rich(p.cim, terms) + "</span>" : "") +
          (pa ? " " + mapLink(pa, " sm", p.cim) : "") + ytLink(p.cim) + "</li>";
      }).join("") + "</ul>";
    }
    if (sec === "Lelkipásztorok (diákok, nyugalmazottak)") h = h.replace("</h4>", "</h4>" + '<div class="plinks">' + sermonLink(c.cim) + "</div>");
    c.sorok.forEach(function (r) {
      var ad = addrOf(r);
      var pn = pastorName(r);
      h += "<p>" + rich(r, terms) + (ad ? " " + mapLink(ad, " sm", r) : "") + (pn ? sermonLink(pn) : "") + "</p>";
    });
    return h + "</div>";
  }

  function renderDir() {
    var q = $("q").value.trim();
    var si = sel.value;
    var out = $("dirResults");
    if (!q && si === "") {
      out.innerHTML = '<div class="tiles">' + CIM.szekciok.map(function (s, i) {
        var n = s.csoportok.reduce(function (a, g) { return a + g.kartyak.length; }, 0);
        return '<button class="tile" data-si="' + i + '"><b>' + esc(S(s.cim)) + "</b><span>" +
          s.csoportok.map(function (g) { return esc(S(g.cim).replace(/ \((Jude|[^)]* megye).*\)/, "")); }).slice(0, 6).join(" · ") +
          " · " + n + L("items") + "</span></button>";
      }).join("") + "</div>";
      return;
    }
    var terms = norm(q).split(/\s+/).filter(Boolean);
    var qDigits = q.replace(/\D/g, "");
    var list = ALL.filter(function (x) {
      if (si !== "" && String(x.si) !== si) return false;
      if (!terms.length) return true;
      if (qDigits.length >= 4 && /^[\d\s+\-]+$/.test(q)) return x.digits.indexOf(qDigits) !== -1;
      return terms.every(function (t) { return x.key.indexOf(t) !== -1; });
    });
    if (!list.length) { out.innerHTML = '<div class="empty">' + L("none") + "</div>"; return; }
    var h = terms.length ? '<div class="count">' + list.length + L("hits") + "</div>" : "";
    var lastSec = null, lastGrp = null;
    list.forEach(function (x) {
      if (x.sec !== lastSec) {
        if (lastGrp !== null) h += "</div>";
        h += '<h2 class="sec-title">' + esc(S(x.sec)) + "</h2>"; lastSec = x.sec; lastGrp = null;
      }
      if (x.grp !== lastGrp) {
        if (lastGrp !== null) h += "</div>";
        h += '<h3 class="group-title">' + esc(S(x.grp)) + '</h3><div class="dcards">'; lastGrp = x.grp;
      }
      h += cardHtml(x.c, terms, x.sec);
    });
    h += "</div>";
    if (!terms.length) h += '<button class="back" id="backTiles">' + L("back") + "</button>";
    out.innerHTML = h;
    var bt = $("backTiles"); if (bt) bt.onclick = function () { sel.value = ""; renderDir(); window.scrollTo(0, 0); };
  }

  var timer;
  $("q").addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(renderDir, 120); });
  sel.addEventListener("change", function () { renderDir(); window.scrollTo(0, 0); });
  $("dirResults").addEventListener("click", function (ev) {
    var t = ev.target.closest(".tile");
    if (t) { sel.value = t.getAttribute("data-si"); renderDir(); window.scrollTo(0, 0); }
  });

  /* ---------------- Fülek ---------------- */
  var curTab = null;
  function showTab(name, fromHistory) {
    if (!fromHistory && curTab && name !== curTab) {
      if (curTab === "home") history.pushState({ tab: name }, ""); else history.replaceState({ tab: name }, "");
    }
    curTab = name;
    document.body.classList.toggle("home", name === "home");
    $("view-home").hidden = name !== "home";
    document.querySelectorAll(".tabbar button").forEach(function (b) { b.classList.toggle("active", b.dataset.tab === name); });
    $("view-igek").hidden = name !== "igek";
    $("view-cimlista").hidden = name !== "cimlista";
    $("view-kozvetites").hidden = name !== "kozvetites";
    if (name === "kozvetites" && !$("ktFrame").src) $("ktFrame").src = "kozvetitesek.html#regio=erdely";
    window.scrollTo(0, 0);
  }
  document.querySelectorAll(".tabbar button").forEach(function (b) { b.onclick = function () { showTab(b.dataset.tab); }; });
  document.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { showTab(b.dataset.go); }; });
  $("goHome").onclick = function () { if (history.state && history.state.tab) history.back(); else showTab("home"); };
  window.addEventListener("popstate", function (e) { showTab(e.state && e.state.tab ? e.state.tab : "home", true); });

  /* ---------------- Offline ---------------- */
  function onlineState() { $("offline").hidden = navigator.onLine; }
  window.addEventListener("online", onlineState);
  window.addEventListener("offline", onlineState);
  onlineState();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(function () { /* offline mód nem érhető el */ });
    // Ha új változat érkezett, egyszer automatikusan újratöltjük az oldalt
    var hadCtl = !!navigator.serviceWorker.controller, reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (hadCtl && !reloaded) { reloaded = true; location.reload(); }
    });
  }

  /* ---------------- Nyelv / Language ---------------- */
  function applyLang() {
    document.documentElement.lang = LANG;
    document.querySelectorAll("[data-i]").forEach(function (el) { el.textContent = L(el.getAttribute("data-i")); });
    $("prevMonth").setAttribute("aria-label", L("prevMonth"));
    $("nextMonth").setAttribute("aria-label", L("nextMonth"));
    $("q").placeholder = L("search");
    sel.setAttribute("aria-label", L("district"));
    $("lang").textContent = L("other");
    $("langHome").textContent = L("other");
    $("lang").title = L("otherLabel");
    fillSel();
  }
  $("langHome").onclick = function () { $("lang").onclick(); };
  $("lang").onclick = function () {
    LANG = LANG === "en" ? "hu" : "en";
    localStorage.setItem("vf-lang", LANG);
    applyLang(); renderCalendar(); renderDay(); renderDir();
  };

  applyLang();
  renderCalendar();
  renderDay();
  renderDir();
  /* ---------------- Látogatásszámláló (GoatCounter: sütit, személyes adatot nem tárol) ---------------- */
  var GC_CODE = "vefraim";
  var SITE = (location.pathname.split("/").filter(Boolean)[0] || "iranytu").toLowerCase();
  var STANDALONE = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
  function gc(path, title) {
    if (!GC_CODE || !navigator.onLine || location.protocol !== "https:") return;
    try {
      var u = "https://" + GC_CODE + ".goatcounter.com/count?p=" + encodeURIComponent("/" + SITE + "/" + path) +
        "&t=" + encodeURIComponent(title) + "&s=" + encodeURIComponent([screen.width, screen.height, window.devicePixelRatio || 1].join(",")) +
        "&rnd=" + Math.random().toString(36).slice(2);
      if (navigator.sendBeacon) navigator.sendBeacon(u); else new Image().src = u;
    } catch (e) { /* nem baj */ }
  }
  gc(STANDALONE ? "megnyitas-telepitett" : "megnyitas-bongeszo", STANDALONE ? "Iránytű – megnyitás (telepített alkalmazás)" : "Iránytű – megnyitás (böngésző)");
  window.addEventListener("appinstalled", function () { gc("telepites", "Iránytű – telepítés (kezdőképernyőre téve)"); });
  var gcSeen = {};
  document.querySelectorAll("[data-go], .tabbar button").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.dataset.go || b.dataset.tab;
      if (t && t !== "home" && !gcSeen[t]) { gcSeen[t] = 1; gc("ful-" + t, "Iránytű – " + ({ igek: "Igék", cimlista: "Útvonalak / címlista", kozvetites: "Közvetítések" }[t] || t)); }
    });
  });

  // Indításkor az Iránytű kezdőlap jelenik meg
  history.replaceState(null, "");
  showTab("home", true);
})();
