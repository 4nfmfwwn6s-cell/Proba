/* Vezérfonal 2027 – webes alkalmazás (PWA) */
(function () {
  "use strict";

  var HONAPOK = ["január", "február", "március", "április", "május", "június", "július",
    "augusztus", "szeptember", "október", "november", "december"];
  var NAPOK = ["vasárnap", "hétfő", "kedd", "szerda", "csütörtök", "péntek", "szombat"];
  var DOW = ["H", "K", "Sze", "Cs", "P", "Szo", "V"];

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
  function huDate(s) { var d = fromIso(s); return d.getFullYear() + ". " + HONAPOK[d.getMonth()] + " " + d.getDate() + "., " + NAPOK[d.getDay()]; }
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
    $("monthLabel").textContent = y + ". " + HONAPOK[m];
    var g = $("calGrid");
    var html = DOW.map(function (n, i) { return '<div class="dow' + (i === 6 ? " sun" : "") + '">' + n + "</div>"; }).join("");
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
    h += '<div class="week">' + e.het + ". hét</div>";
    if (selected !== todayIso && !IGEK[todayIso] && (selected === FIRST || selected === LAST)) {
      h += '<div class="info">A mai naphoz (' + huDate(todayIso) + ") nincs ige a Vezérfonal 2027-ben; a legközelebbi nap látható.</div>";
    }
    if (e.unnep) h += '<div class="holiday">' + esc(e.unnep) + "</div>";
    if (e.reggel) h += block("Reggeli ige", e.reggel.ige, e.reggel.cim);
    if (e.este) h += block("Esti ige", e.este.ige, e.este.cim);
    (e.kulon_imaora || []).forEach(function (im) { h += block("Imaóra", im.ige, im.szoveg); });
    if (e.imaora) h += block("Imaóra – a hét imaórája", e.imaora.ige, e.imaora.szoveg, " sunday");
    if (e.bibliaora) {
      var b = e.bibliaora;
      h += '<div class="block sunday"><div class="label">Bibliaóra</div><div class="title">' + esc(b.cim) +
        '</div><div class="ref">' + esc(b.ige) + "</div>" +
        (b.aranymondas ? '<div class="golden"><span class="label">Aranymondás: </span><b>' + esc(b.aranymondas) + "</b></div>" : "") +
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
        var txt = [s.cim, g.cim, c.cim, c.fo || "", c.cim_cim || ""]
          .concat((c.helyek || []).map(function (h) { return h.nev + " " + h.cim; }))
          .concat(c.sorok).join(" ");
        ALL.push({ si: si, sec: s.cim, grp: g.cim, c: c, key: norm(txt), digits: txt.replace(/\D/g, "") });
      });
    });
  });

  var sel = $("sectionSel");
  sel.innerHTML = '<option value="">Minden körzet és lista</option>' +
    CIM.szekciok.map(function (s, i) { return '<option value="' + i + '">' + esc(s.cim) + "</option>"; }).join("");

  function cardHtml(c, terms) {
    var h = '<div class="dcard card"><h4>' + hl(c.cim, terms) + "</h4>";
    if (c.fo) h += '<div class="parent">' + hl(c.fo, terms) + " körzetéhez tartozik</div>";
    if (c.cim_cim) {
      h += '<div class="addr">' + rich(c.cim_cim, terms) + "</div>";
      var addrOnly = c.cim_cim.split(/\s(?:Tel|Mob|E-mail)/)[0];
      h += '<div><a class="maps" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent(addrOnly) + '">📍 Térkép</a></div>';
    }
    if (c.helyek && c.helyek.length) {
      h += "<ul>" + c.helyek.map(function (p) {
        return "<li>" + hl(p.nev, terms) + (p.cim ? ' <span class="a">– ' + rich(p.cim, terms) + "</span>" : "") + "</li>";
      }).join("") + "</ul>";
    }
    c.sorok.forEach(function (r) { h += "<p>" + rich(r, terms) + "</p>"; });
    return h + "</div>";
  }

  function renderDir() {
    var q = $("q").value.trim();
    var si = sel.value;
    var out = $("dirResults");
    if (!q && si === "") {
      out.innerHTML = '<div class="tiles">' + CIM.szekciok.map(function (s, i) {
        var n = s.csoportok.reduce(function (a, g) { return a + g.kartyak.length; }, 0);
        return '<button class="tile" data-si="' + i + '"><b>' + esc(s.cim) + "</b><span>" +
          s.csoportok.map(function (g) { return esc(g.cim.replace(/ \(Jude.*\)/, "")); }).slice(0, 6).join(" · ") +
          " · " + n + " tétel</span></button>";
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
    if (!list.length) { out.innerHTML = '<div class="empty">Nincs találat.</div>'; return; }
    var h = terms.length ? '<div class="count">' + list.length + " találat</div>" : "";
    var lastSec = null, lastGrp = null;
    list.forEach(function (x) {
      if (x.sec !== lastSec) {
        if (lastGrp !== null) h += "</div>";
        h += '<h2 class="sec-title">' + esc(x.sec) + "</h2>"; lastSec = x.sec; lastGrp = null;
      }
      if (x.grp !== lastGrp) {
        if (lastGrp !== null) h += "</div>";
        h += '<h3 class="group-title">' + esc(x.grp) + '</h3><div class="dcards">'; lastGrp = x.grp;
      }
      h += cardHtml(x.c, terms);
    });
    h += "</div>";
    if (!terms.length) h += '<button class="back" id="backTiles">‹ Vissza a listákhoz</button>';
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
  function showTab(name) {
    document.querySelectorAll(".tabbar button").forEach(function (b) { b.classList.toggle("active", b.dataset.tab === name); });
    $("view-igek").hidden = name !== "igek";
    $("view-cimlista").hidden = name !== "cimlista";
    window.scrollTo(0, 0);
  }
  document.querySelectorAll(".tabbar button").forEach(function (b) { b.onclick = function () { showTab(b.dataset.tab); }; });

  /* ---------------- Offline ---------------- */
  function onlineState() { $("offline").hidden = navigator.onLine; }
  window.addEventListener("online", onlineState);
  window.addEventListener("offline", onlineState);
  onlineState();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(function () { /* offline mód nem érhető el */ });
  }

  renderCalendar();
  renderDay();
  renderDir();
  // Indításkor mindig az Igék fül (mai nap) nyílik meg
  showTab("igek");
})();
