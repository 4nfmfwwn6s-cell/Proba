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
    hu: { prevDay: "‹ Előző nap", today: "Ma", nextDay: "Következő ›", tabHome: "Iránytű", hPre: "ERDÉLYI", hT1: "BAPTISTA", hT2: "IRÁNYTŰ", hIgek: "Igék", hUt: "Útvonalak", hKozv: "Közvetítések", hAlk: "Események", tabAlk: "Események", evPast: "Elmúlt események is", evSubmit: "+ Esemény beküldése", evIntroT: "Különleges alkalmak", evIntro: "Evangelizációk, konferenciák, táborok, bemerítések, hálaadó ünnepek, gyülekezeti jubileumok. A rendszeres vasárnapi és hétközi alkalmak a Címlistában találhatók.", evHint: "Csak különleges alkalmat küldj be, rendszeres istentiszteletet ne.", tabIgek: "Vezérfonal", tabCim: "Címlista", tabKozv: "Közvetítések",
      prevMonth: "Előző hónap", nextMonth: "Következő hónap", week: ". hét", morning: "Reggeli ige", evening: "Esti ige",
      prayer: "Imaóra", prayerWeek: "Imaóra – a hét imaórája", study: "Bibliaóra", golden: "Aranymondás: ", bibOpen: "Az ige elolvasása (Károli)", hymns: "Ajánlott ének:", hymnOpen: "Az ének szövege és kísérete", eneBrowse: "Énekek", eneSub: "(dallammal)", bibBrowse: "Biblia olvasása (Károli)",
      noToday: function (d) { return "A mai naphoz (" + d + ") nincs ige a Vezérfonal 2027-ben; a legközelebbi nap látható."; },
      search: "Keresés: gyülekezet, település, lelkipásztor…", district: "Körzet", allSec: "Minden körzet és lista",
      items: " tétel", none: "Nincs találat.", hits: " találat", back: "‹ Vissza a listákhoz", map: "📍 Térkép", town: "📍 Település", yt: "▶ YouTube", sermons: "▶ Igehirdetései", roma: "roma",
      evAll: "Minden esemény", evKorAll: "Minden missziókerület", evNone: "Ebben az időszakban nincs esemény.", evToday: "Ma", evCal: "📅 Naptáramba", evDir: "📇 Címlista", evBy: "Szervező: ", evChurch: "Gyülekezet: ", evServes: "Szolgál: ", evLink: "🔗 Részletek", evDay: "Esemény ezen a napon", evPlaceLater: "helyszín később", evSrcF: "RMBGYSZ eseménynaptár", evSrcG: "gyülekezeti beküldés",
      evF: { konferencia: "Konferencia", noi: "Női alkalom", ifjusagi: "Ifjúsági, gyermek", tabor: "Tábor", lelkipasztori: "Lelkipásztori", valaszto: "Választó, kongresszus", unnep: "Hálaadó, ünnepély, koncert", evangelizacio: "Evangelizáció", bemerites: "Bemerítés", jubileum: "Jubileum, évforduló", egyeb: "Egyéb" },
      parent: function (x) { return x + " körzetéhez tartozik"; }, other: "🌐 English", otherLabel: "Switch to English" },
    en: { prevDay: "‹ Previous day", today: "Today", nextDay: "Next ›", tabHome: "Compass", hPre: "TRANSYLVANIAN", hT1: "BAPTIST", hT2: "COMPASS", hIgek: "Scripture", hUt: "Directions", hKozv: "Live streams", hAlk: "Events", tabAlk: "Events", evPast: "Show past events", evSubmit: "+ Submit an event", evIntroT: "Special events", evIntro: "Evangelistic meetings, conferences, camps, baptisms, thanksgiving celebrations, church anniversaries. Regular Sunday and weekday services are listed in the Directory.", evHint: "Please submit only special events, not regular services.", tabIgek: "Readings", tabCim: "Directory", tabKozv: "Live streams",
      prevMonth: "Previous month", nextMonth: "Next month", week: "", morning: "Morning reading", evening: "Evening reading",
      prayer: "Prayer meeting", prayerWeek: "Prayer meeting – topic of the week", study: "Bible study", golden: "Memory verse: ", bibOpen: "Read the passage (King James Version)", hymns: "Suggested hymns:", hymnOpen: "Hymn text and accompaniment (Hungarian)", eneBrowse: "Hymns", eneSub: "(with melody)", bibBrowse: "Read the Bible (KJV)",
      noToday: function (d) { return "There is no reading for today (" + d + ") in Vezérfonal 2027; the nearest day is shown."; },
      search: "Search: church, town, pastor…", district: "District", allSec: "All districts and lists",
      items: " entries", none: "No results.", hits: " results", back: "‹ Back to lists", map: "📍 Map", town: "📍 Village", yt: "▶ YouTube", sermons: "▶ Sermons", roma: "Roma",
      evAll: "All events", evKorAll: "All mission districts", evNone: "No events in this period.", evToday: "Today", evCal: "📅 Add to calendar", evDir: "📇 Directory", evBy: "Organiser: ", evChurch: "Church: ", evServes: "Speaker: ", evLink: "🔗 Details", evDay: "Event on this day", evPlaceLater: "venue to be announced", evSrcF: "RMBGYSZ calendar", evSrcG: "submitted by a church",
      evF: { konferencia: "Conference", noi: "Women", ifjusagi: "Youth & children", tabor: "Camp", lelkipasztori: "Pastors", valaszto: "Elections, congress", unnep: "Thanksgiving, celebration, concert", evangelizacio: "Evangelism", bemerites: "Baptism", jubileum: "Anniversary", egyeb: "Other" },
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
      if (eventsOn(k).length) cls.push("ev");
      html += '<button data-d="' + k + '" class="' + cls.join(" ") + '"' + (e ? "" : " disabled") +
        ' aria-label="' + huDate(k) + '">' + d.getDate() + "</button>";
    }
    g.innerHTML = html;
    var first = fromIso(FIRST), last = fromIso(LAST);
    $("prevMonth").disabled = (y * 12 + m) <= (first.getFullYear() * 12 + first.getMonth());
    $("nextMonth").disabled = (y * 12 + m) >= (last.getFullYear() * 12 + last.getMonth());
  }

  function refBtn(raw, inner) {
    return '<button class="ref bibref" data-bib="' + esc(raw) + '" title="' + esc(L("bibOpen")) + '">' + (inner || esc(RF(raw))) + ' <span class="bibico">📖</span></button>';
  }
  function hymns(list) {
    var EN_ = window.IRANYTU_ENEK; if (!EN_ || !list || !list.length) return "";
    return '<div class="hymns"><span class="hl-lab">🎵 ' + L("hymns") + "</span> " + list.map(function (n) {
      return '<button class="hymn" data-ene="' + n + '" title="' + esc(L("hymnOpen")) + '"><u>' + esc(EN_.t[n] || n) + "</u></button>";
    }).join('<span class="hsep"> · </span>') + "</div>";
  }
  function block(label, ref, title, extra, songs) {
    return '<div class="block' + (extra || "") + '"><div class="label">' + esc(label) + "</div>" +
      (ref ? refBtn(ref) : "") +
      (title ? '<div class="title">' + esc(title) + "</div>" : "") + hymns(songs) + "</div>";
  }

  function renderDay() {
    var e = IGEK[selected];
    var h = "<h2>" + huDate(selected) + "</h2>";
    h += '<div class="week">' + (LANG === "en" ? "Week " + e.het : e.het + L("week")) + "</div>";
    if (selected !== todayIso && !IGEK[todayIso] && (selected === FIRST || selected === LAST)) {
      h += '<div class="info">' + esc(L("noToday")(huDate(todayIso))) + "</div>";
    }
    if (e.unnep) h += '<div class="holiday">' + esc(T(e.unnep)) + "</div>";
    var ej = (window.IRANYTU_ENEK && IRANYTU_ENEK.d[selected]) || {};
    if (e.reggel) h += block(L("morning"), e.reggel.ige, T(e.reggel.cim), "", ej.r);
    if (e.este) h += block(L("evening"), e.este.ige, T(e.este.cim), "", ej.e);
    (e.kulon_imaora || []).forEach(function (im) { h += block(L("prayer"), im.ige, T(im.szoveg)); });
    if (e.imaora) h += block(L("prayerWeek"), e.imaora.ige, T(e.imaora.szoveg), " sunday");
    if (e.bibliaora) {
      var b = e.bibliaora;
      h += '<div class="block sunday"><div class="label">' + L("study") + '</div><div class="title">' + esc(T(b.cim)) +
        "</div>" + (b.ige ? refBtn(b.ige) : "") +
        (b.aranymondas ? '<div class="golden"><span class="label">' + L("golden") + "</span>" + refBtn(b.aranymondas, "<b>" + esc(RF(b.aranymondas)) + "</b>") + "</div>" : "") +
        "</div>";
    }
    var evs = eventsOn(selected);
    if (evs.length) h += '<div class="block evday"><div class="label">' + L("evDay") + "</div>" + evs.map(function (x) {
      return '<button class="evlink" data-ev="' + esc(x.id) + '">📅 <b>' + esc(evTitle(x)) + "</b>" + (x.ido ? " · " + esc(x.ido) : "") + (x.hely ? " · " + esc(x.hely) : "") + "</button>";
    }).join("") + "</div>";
    h += '<div class="bib-browses"><button class="bib-browse" data-bibb="1">📖 ' + L("bibBrowse") + '</button><button class="bib-browse" data-eneb="1">🎵 ' + L("eneBrowse") + '<small class="bib-sub">' + L("eneSub") + "</small></button></div>";
    $("day").innerHTML = h;
  }
  $("day").addEventListener("click", function (ev) {
    var r = ev.target.closest("[data-bib]"); if (r && window.Biblia) { Biblia.open(LANG === "en" ? RF(r.getAttribute("data-bib")) : r.getAttribute("data-bib"), LANG); return; }
    if (ev.target.closest("[data-bibb]") && window.Biblia) { Biblia.browse(LANG); return; }
    if (ev.target.closest("[data-eneb]") && window.Enekek) { Enekek.browse(LANG); return; }
    var hy = ev.target.closest("[data-ene]"); if (hy && window.Enekek) { Enekek.open(hy.getAttribute("data-ene"), LANG); return; }
    var b = ev.target.closest("[data-ev]"); if (b) openEvent(b.getAttribute("data-ev"));
  });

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


  /* ---------------- Alkalmak (eseménynaptár) ---------------- */
  var ESD = window.IRANYTU_ESEMENYEK || { rovid: {}, lista: [] };
  var BEK = window.IRANYTU_BEKULDES || {};
  var EVENTS = [];
  var KOR = { NMK: "Nagyváradi Missziókerület", SZIMK: "Szilágysági Missziókerület", SZEMK: "Székelyföldi Missziókerület", KMK: "Kolozsvári Missziókerület" };
  var KOR_EN = { NMK: "Oradea Mission District", SZIMK: "Sălaj Mission District", SZEMK: "Szeklerland Mission District", KMK: "Cluj Mission District" };
  function evTitle(x) { return LANG === "en" && x.cim_en ? x.cim_en : x.cim; }
  function evKor(x) {
    if (x.korzet) return x.korzet;
    var m = (x.szervezo + " " + x.cim).match(/\b(NMK|SZIMK|SZEMK|KMK)\b/); if (m) return m[1];
    if (/CsJOK|Szilágy|Hadad|Bagos|Perecsen|Nagyfalu|SziBB/.test(x.hely || "")) return "SZIMK";
    if (/Nagyvárad|Paptamási|Sólyomkő/.test(x.hely || "")) return "NMK";
    if (/Hargita/.test(x.hely || "")) return "SZEMK";
    if (/Kolozsvár|Magyarlóna/.test(x.hely || "")) return "KMK";
    return "";
  }
  function eventsOn(k) { return EVENTS.filter(function (x) { return x.tol <= k && k <= (x.ig || x.tol); }); }
  function evById(id) { for (var i = 0; i < EVENTS.length; i++) if (EVENTS[i].id === id) return EVENTS[i]; return null; }
  function rebuildEvents(extra) {
    EVENTS = ESD.lista.concat(extra || []).filter(function (x) { return /^\d{4}-\d\d-\d\d$/.test(x.tol); });
    EVENTS.sort(function (a, b) { return a.tol < b.tol ? -1 : a.tol > b.tol ? 1 : (a.ido || "") < (b.ido || "") ? -1 : 1; });
  }
  rebuildEvents();

  // Gyülekezetek által beküldött, jóváhagyott alkalmak (közzétett Google Táblázat, CSV)
  function parseCsv(t) {
    var rows = [], row = [], f = "", q = false;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  function isoOf(v) {
    var n = (v || "").match(/\d+/g); if (!n || n.length < 3) return "";
    var y, m, d;
    if (n[0].length === 4) { y = n[0]; m = n[1]; d = n[2]; } else if (n[2].length === 4) { y = n[2]; d = n[0]; m = n[1]; } else return "";
    return y + "-" + String(+m).padStart(2, "0") + "-" + String(+d).padStart(2, "0");
  }
  var FAJTA_KEY = { konferencia: "konferencia", "női": "noi", "noi": "noi", "ifjúsági": "ifjusagi", gyermek: "ifjusagi", "tábor": "tabor", "lelkipásztori": "lelkipasztori", "evangelizáció": "evangelizacio", "hitmélyítő": "evangelizacio", "bemerítés": "bemerites", jubileum: "jubileum", "évforduló": "jubileum", "hálaadó": "unnep", "ünnep": "unnep", koncert: "unnep" };
  function fajtaOf(v) { v = (v || "").toLowerCase(); for (var k in FAJTA_KEY) if (v.indexOf(k) !== -1) return FAJTA_KEY[k]; return "egyeb"; }
  function fromCsv(text) {
    var rows = parseCsv(text); if (rows.length < 2) return [];
    var h = rows[0].map(function (x) { return norm(x.trim()); });
    function col(re) { for (var i = 0; i < h.length; i++) if (re.test(h[i])) return i; return -1; }
    var C = { tol: col(/^kezd|^mettol|^datum/), ig: col(/^utolso|^meddig|^veg/), ido: col(/^idopont|^ora/), cim: col(/^alkalom|^cim|^esemeny/), fajta: col(/^fajta|^tipus/),
      sz: col(/^gyulekezet/), sz2: col(/^szervezo/), hely: col(/^helyszin|^hely/), szolgal: col(/^szolgal|^igehirdeto|^eloado/), leiras: col(/^leiras/), link: col(/^link|^plakat/) };
    var out = [];
    rows.slice(1).forEach(function (r, i) {
      function g(k) { return C[k] >= 0 ? (r[C[k]] || "").trim() : ""; }
      var tol = isoOf(g("tol")); if (!tol || !g("cim")) return;
      var ig = isoOf(g("ig"));
      var x = { id: "bek-" + i + "-" + tol, tol: tol, cim: g("cim"), szervezo: g("sz") || g("sz2"), fajta: fajtaOf(g("fajta")), forras: "bek" };
      if (ig && ig > tol) x.ig = ig;
      var tm = g("ido").match(/(\d\d?):(\d\d)(?::\d\d)?\s*$/); if (tm) x.ido = (+tm[1]) + ":" + tm[2];
      if (g("hely")) { x.hely = g("hely"); x.terkep = { q: g("hely") }; }
      if (g("szolgal")) x.szolgal = g("szolgal");
      if (g("leiras")) x.leiras = g("leiras");
      if (/^https?:\/\//.test(g("link"))) x.link = g("link");
      if (g("sz")) { x.cimlista = g("sz").split(" / ").pop(); churchPlace(x, g("sz")); }
      out.push(x);
    });
    return out;
  }
  // Ha a beküldő a listából választott gyülekezetet, és nem írt más helyszínt, az imaház címe és térképe kerül az alkalomhoz
  function churchPlace(x, name) {
    var hit = null, sp = name.split(" / "), full = norm(sp[sp.length - 1]), par = sp.length > 1 ? norm(sp[0]) : null;
    ALL.some(function (y) {
      var c = y.c, cn = norm(c.cim);
      if (!par && cn === full && c.cim_cim) { hit = c.cim_cim.split(/\s(?:Tel|Mob|E-mail)/)[0]; return true; }
      return (c.helyek || []).some(function (h) { if (norm(h.nev) === full && (!par || cn === par) && h.cim) { hit = h.cim; return true; } });
    });
    if (!hit) return;
    x.gyul = sp.length > 1 ? sp[1] + " (" + sp[0] + ")" : sp[0];
    if (!x.hely) x.hely = hit;
    if (!x.terkep || x.hely === hit) { var g = GEO[hit]; x.terkep = g && g.c ? { c: g.c } : { q: g && g.q ? g.q : normAddr(hit) }; }
  }
  function loadSubmitted() {
    if (!BEK.csv) return;
    var cached = localStorage.getItem("ir-bek");
    if (cached) { rebuildEvents(fromCsv(cached)); }
    if (!navigator.onLine) return;
    fetch(BEK.csv + (BEK.csv.indexOf("?") < 0 ? "?" : "&") + "t=" + Date.now()).then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (t) {
      if (!/^\s*[^\n]*,/.test(t) || /<html/i.test(t.slice(0, 200))) return;
      localStorage.setItem("ir-bek", t); rebuildEvents(fromCsv(t));
      renderEvents(); renderCalendar(); renderDay();
    }).catch(function () { /* offline vagy nem elérhető: marad a tárolt példány */ });
  }

  var evView = fromIso(todayIso < "2027-01-01" ? "2027-01-01" : todayIso); evView.setDate(1);
  var evSel = null;
  function fillEvSel() {
    var f = $("evFajta"), k = $("evKor"), fv = f.value, kv = k.value, F = L("evF");
    var used = {}; EVENTS.forEach(function (x) { used[x.fajta] = 1; });
    f.innerHTML = '<option value="">' + L("evAll") + "</option>" + Object.keys(F).filter(function (x) { return used[x]; }).map(function (x) { return '<option value="' + x + '">' + esc(F[x]) + "</option>"; }).join("");
    k.innerHTML = '<option value="">' + L("evKorAll") + "</option>" + Object.keys(KOR).map(function (x) { return '<option value="' + x + '">' + esc((LANG === "en" ? KOR_EN : KOR)[x]) + " (" + x + ")</option>"; }).join("");
    f.value = fv; k.value = kv;
  }
  function evFiltered() {
    var fv = $("evFajta").value, kv = $("evKor").value;
    return EVENTS.filter(function (x) { return (!fv || x.fajta === fv) && (!kv || evKor(x) === kv); });
  }
  function shortDate(k) {
    var d = fromIso(k);
    return LANG === "en" ? MONTHS_EN[d.getMonth()].slice(0, 3) + " " + d.getDate() : HONAPOK[d.getMonth()].slice(0, 3) + ". " + d.getDate() + ".";
  }
  function rangeText(x) {
    if (!x.ig) return huDate(x.tol);
    var a = fromIso(x.tol), b = fromIso(x.ig);
    if (LANG === "en") return MONTHS_EN[a.getMonth()] + " " + a.getDate() + " – " + (a.getMonth() !== b.getMonth() ? MONTHS_EN[b.getMonth()] + " " : "") + b.getDate() + ", " + b.getFullYear();
    return a.getFullYear() + ". " + HONAPOK[a.getMonth()] + " " + a.getDate() + "–" + (a.getMonth() !== b.getMonth() ? HONAPOK[b.getMonth()] + " " : "") + b.getDate() + ".";
  }
  function abbrHtml(t) {
    return esc(t).replace(/\b(RMBGYSZ|UBR|EBF|MABAVISZ|EMABISZ|EBAVISZ|LMK|NMK|SZEMK|SZIMK|KMK|TELEK|SziBB|CsJOK)\b/g, function (m) {
      return ESD.rovid[m] ? '<abbr title="' + esc(ESD.rovid[m]) + '">' + m + "</abbr>" : m;
    });
  }
  function evMapLink(x) {
    if (!x.terkep) return "";
    var q = x.terkep.c ? x.terkep.c[0] + "," + x.terkep.c[1] : x.terkep.q;
    return '<a class="maps sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) + '">' + L("map") + "</a>";
  }
  function evCard(x) {
    var d = fromIso(x.tol), past = (x.ig || x.tol) < todayIso, now = x.tol <= todayIso && todayIso <= (x.ig || x.tol);
    var h = '<div class="evcard card' + (past ? " past" : "") + (now ? " now" : "") + (evSel && x.tol <= evSel && evSel <= (x.ig || x.tol) ? " hit" : "") + '" id="ev-' + esc(x.id) + '">';
    h += '<div class="evdate"><b>' + d.getDate() + "</b><span>" + (LANG === "en" ? MONTHS_EN[d.getMonth()].slice(0, 3) : HONAPOK[d.getMonth()].slice(0, 3)) + "</span>" + (x.ig ? '<i>–' + shortDate(x.ig) + "</i>" : "") + "</div>";
    h += '<div class="evbody"><h4>' + abbrHtml(evTitle(x)) + (now ? ' <span class="nowb">' + L("evToday") + "</span>" : "") + "</h4>";
    h += '<div class="evmeta">' + esc(rangeText(x)) + (x.ido ? " · " + esc(x.ido) : "") + "</div>";
    h += '<div class="evmeta">📍 ' + (x.hely ? abbrHtml(x.hely) : '<i>' + L("evPlaceLater") + "</i>") + "</div>";
    if (x.szolgal) h += '<div class="evmeta">' + L("evServes") + esc(x.szolgal) + "</div>";
    if (x.gyul) h += '<div class="evmeta">' + L("evChurch") + esc(x.gyul) + (LANG === "en" ? " Baptist Church" : " – baptista gyülekezet") + "</div>";
    else if (x.szervezo && x.szervezo !== "RMBGYSZ") h += '<div class="evmeta">' + L("evBy") + abbrHtml(x.szervezo) + (ESD.rovid[x.szervezo] ? " – " + esc(ESD.rovid[x.szervezo]) : "") + "</div>";
    if (x.leiras) h += '<p class="evdesc">' + esc(x.leiras) + "</p>";
    h += '<div class="evbtns"><span class="evtag">' + esc(L("evF")[x.fajta] || "") + "</span>" + evMapLink(x) +
      (x.cimlista ? '<button class="evbtn" data-dir="' + esc(x.cimlista) + '">' + L("evDir") + "</button>" : "") +
      (x.link ? '<a class="evbtn" target="_blank" rel="noopener" href="' + esc(x.link) + '">' + L("evLink") + "</a>" : "") +
      (past ? "" : '<button class="evbtn" data-ics="' + esc(x.id) + '">' + L("evCal") + "</button>") + "</div>";
    h += '<div class="evsrc">' + (x.forras === "bek" ? L("evSrcG") : L("evSrcF")) + "</div>";
    return h + "</div></div>";
  }
  function renderEvCal() {
    var y = evView.getFullYear(), m = evView.getMonth(), list = evFiltered();
    $("evMonth").textContent = LANG === "en" ? MONTHS_EN[m] + " " + y : y + ". " + HONAPOK[m];
    var html = (LANG === "en" ? DOW_EN : DOW).map(function (n, i) { return '<div class="dow' + (i === 6 ? " sun" : "") + '">' + n + "</div>"; }).join("");
    var start = new Date(y, m, 1), offset = (start.getDay() + 6) % 7; start.setDate(1 - offset);
    var cells = Math.ceil((offset + new Date(y, m + 1, 0).getDate()) / 7) * 7;
    for (var i = 0; i < cells; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var k = iso(d), n = list.filter(function (x) { return x.tol <= k && k <= (x.ig || x.tol); }).length, cls = [];
      if (d.getMonth() !== m) cls.push("out");
      if (d.getDay() === 0) cls.push("sun");
      if (k === todayIso) cls.push("today");
      if (k === evSel) cls.push("sel");
      if (n) cls.push("ev");
      html += '<button data-d="' + k + '" class="' + cls.join(" ") + '"' + (n ? "" : " disabled") + ' aria-label="' + huDate(k) + '">' + d.getDate() + "</button>";
    }
    $("evGrid").innerHTML = html;
  }
  function renderEvents() {
    fillEvSel(); renderEvCal();
    var past = $("evPast").checked, list = evFiltered().filter(function (x) { return past || (x.ig || x.tol) >= todayIso; });
    var intro = '<div class="evintro card"><b>' + L("evIntroT") + "</b> – " + esc(L("evIntro")) + "</div>";
    if (!list.length) { $("evList").innerHTML = intro + '<div class="empty card">' + L("evNone") + "</div>"; return; }
    var h = intro, lastM = null;
    list.forEach(function (x) {
      var mk = x.tol.slice(0, 7);
      if (mk !== lastM) { var d = fromIso(x.tol); h += '<h3 class="group-title">' + (LANG === "en" ? MONTHS_EN[d.getMonth()] + " " + d.getFullYear() : d.getFullYear() + ". " + HONAPOK[d.getMonth()]) + "</h3>"; lastM = mk; }
      h += evCard(x);
    });
    $("evList").innerHTML = h;
  }
  function openEvent(id) {
    var x = evById(id); if (!x) return;
    if ((x.ig || x.tol) < todayIso) $("evPast").checked = true;
    $("evFajta").value = ""; $("evKor").value = "";
    evSel = x.tol; evView = fromIso(x.tol); evView.setDate(1);
    showTab("alkalmak"); renderEvents();
    var el = $("ev-" + id); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function icsFor(x) {
    function dt(k) { return k.replace(/-/g, ""); }
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Baptista Iranytu//HU", "BEGIN:VEVENT", "UID:" + x.id + "@iranytu", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "")];
    var t = (x.ido || "").match(/^(\d\d?):(\d\d)/);
    if (t && !x.ig) {
      var hh = String(+t[1]).padStart(2, "0"), end = String(Math.min(23, +t[1] + 2)).padStart(2, "0") + t[2];
      var te = (x.ido || "").match(/[–-]\s*(\d\d?):(\d\d)/); if (te) end = String(+te[1]).padStart(2, "0") + te[2];  // „9:30–18:00”
      lines.push("DTSTART:" + dt(x.tol) + "T" + hh + t[2] + "00", "DTEND:" + dt(x.tol) + "T" + end + "00");
    } else lines.push("DTSTART;VALUE=DATE:" + dt(x.tol), "DTEND;VALUE=DATE:" + dt(addDays(x.ig || x.tol, 1)));
    function e(s) { return String(s).replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n"); }
    lines.push("SUMMARY:" + e(x.cim));
    if (x.hely) lines.push("LOCATION:" + e(x.hely));
    var desc = [x.szolgal ? "Szolgál: " + x.szolgal : "", x.gyul ? "Gyülekezet: " + x.gyul + " – baptista gyülekezet" : x.szervezo ? "Szervező: " + (ESD.rovid[x.szervezo] || x.szervezo) : "", x.leiras || "", x.link || "", "Baptista Iránytű – " + location.href.split("#")[0]].filter(Boolean).join("\n");
    lines.push("DESCRIPTION:" + e(desc), "END:VEVENT", "END:VCALENDAR");
    return lines.join("\r\n");
  }
  $("evGrid").addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-d]"); if (!b || b.disabled) return;
    var k = b.getAttribute("data-d"); evSel = evSel === k ? null : k;
    var x = evFiltered().filter(function (e) { return e.tol <= k && k <= (e.ig || e.tol); })[0];
    if (x && (x.ig || x.tol) < todayIso) $("evPast").checked = true;
    renderEvents();
    if (x && evSel) { var el = $("ev-" + x.id); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }
  });
  $("evPrev").onclick = function () { evView.setMonth(evView.getMonth() - 1); renderEvCal(); };
  $("evNext").onclick = function () { evView.setMonth(evView.getMonth() + 1); renderEvCal(); };
  $("evFajta").onchange = $("evKor").onchange = $("evPast").onchange = function () { evSel = null; renderEvents(); };
  $("evList").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-ics]");
    if (b) {
      var x = evById(b.getAttribute("data-ics"));
      var blob = new Blob([icsFor(x)], { type: "text/calendar;charset=utf-8" }), a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = x.id + ".ics"; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      return;
    }
    var d = ev.target.closest("[data-dir]");
    if (d) { $("q").value = d.getAttribute("data-dir"); sel.value = ""; showTab("cimlista"); renderDir(); }
  });
  if (BEK.urlap) { $("evSubmit").hidden = false; $("evHint").hidden = false; $("evSubmit").onclick = function () { window.open(BEK.urlap, "_blank", "noopener"); }; }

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
    $("view-alkalmak").hidden = name !== "alkalmak";
    if (name === "kozvetites" && !$("ktFrame").src) $("ktFrame").src = "kozvetitesek.html#regio=erdely";
    window.scrollTo(0, 0);
  }
  document.querySelectorAll(".tabbar button").forEach(function (b) { b.onclick = function () { showTab(b.dataset.tab); }; });
  document.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { showTab(b.dataset.go); }; });
  $("goHome").onclick = function () { if (history.state && history.state.tab) history.back(); else showTab("home"); };
  window.addEventListener("popstate", function (e) { showTab(e.state && e.state.tab ? e.state.tab : "home", true); });

  // A következő 7 nap ajánlott énekeinek kísérete is a telefonra kerül, hogy internet nélkül is szóljon.
  function preloadMidi() {
    var EJ = window.IRANYTU_ENEK; if (!EJ) return;
    var ns = [], d = todayIso;
    for (var i = 0; i < 7; i++) { var x = EJ.d[d]; if (x) ns = ns.concat(x.r || [], x.e || []); d = addDays(d, 1); }
    ns.forEach(function (n, k) { setTimeout(function () { fetch("midi/" + String(n).padStart(3, "0") + ".mid").catch(function () {}); }, k * 300); });
  }
  /* ---------------- Offline ---------------- */
  function onlineState() { $("offline").hidden = navigator.onLine; }
  window.addEventListener("online", onlineState);
  window.addEventListener("offline", onlineState);
  onlineState();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(function () { /* offline mód nem érhető el */ });
    // A Biblia szövegét a háttérben is letöltjük, hogy internet nélkül is olvasható legyen.
    window.addEventListener("load", function () { setTimeout(function () { if (window.Biblia && navigator.onLine) Biblia.preload(LANG); if (window.Enekek && navigator.onLine) Enekek.preload().then(preloadMidi); }, 4000); });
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
    applyLang(); renderCalendar(); renderDay(); renderDir(); renderEvents();
  };

  applyLang();
  renderCalendar();
  renderDay();
  renderDir();
  renderEvents();
  loadSubmitted();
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
      if (t && t !== "home" && !gcSeen[t]) { gcSeen[t] = 1; gc("ful-" + t, "Iránytű – " + ({ igek: "Igék", cimlista: "Útvonalak / címlista", kozvetites: "Közvetítések", alkalmak: "Események" }[t] || t)); }
    });
  });

  // Indításkor az Iránytű kezdőlap jelenik meg
  history.replaceState(null, "");
  showTab("home", true);

  // Közvetlen énekhivatkozás: …/iranytu/?enek=746 rögtön az éneket nyitja meg (szöveg + kíséret)
  var enekLink = /[?&]enek=0*(\d{1,3})(?!\d)/.exec(location.search);
  if (enekLink && window.Enekek) Enekek.open(enekLink[1], LANG);
})();
