/* Baptista Iránytű – Énekek (kotta nélkül): énekszöveg és MIDI-kíséret.
   A szövegek (enekszoveg.json) és a kíséretek (midi/) első használatkor letöltődnek,
   a service worker elmenti őket, utána internet nélkül is működnek. */
(function () {
  "use strict";
  var DATA = null, loading = null, LIST = null, el = null, lang = "hu";
  var TX = {
    hu: { link: "🔗 Link másolása", linkok: "✓ Kimásolva", load: "Az ének betöltése…", fail: "Az énekek még nincsenek a telefonon. Kapcsolódj egyszer az internethez, utána offline is elérhetők.", close: "Bezárás", play: "▶ Kíséret", canon: "▶ Kánon", pause: "❚❚ Szünet", loading: "Betöltés…", err: "A kíséret nem játszható le", song: "Ének", kanon: "Kánon", slow: "Lassabban", fast: "Gyorsabban", nf: "Ez az ének nem található:", ph: "Szám, cím vagy szövegrészlet…", list: "‹ Vissza a listához", prev: "‹ Előző", next: "Következő ›", none: "Nincs találat. Próbáld a cím elejét vagy egy szövegrészt.", hits: " találat", book: "Énekek (dallammal)", inText: "szövegben" },
    en: { link: "🔗 Copy link", linkok: "✓ Copied", load: "Loading the hymn…", fail: "The hymns are not on this device yet. Connect to the internet once; after that they work offline.", close: "Close", play: "▶ Accompaniment", canon: "▶ Canon", pause: "❚❚ Pause", loading: "Loading…", err: "Cannot play the accompaniment", song: "Hymn", kanon: "Canon", slow: "Slower", fast: "Faster", nf: "Hymn not found:", ph: "Number, title or words…", list: "‹ Back to the list", prev: "‹ Previous", next: "Next ›", none: "No results.", hits: " results", book: "Hymns (with melody)", inText: "in text" }
  };
  function t(k) { return TX[lang][k]; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }

  function load() {
    if (DATA) return Promise.resolve(DATA);
    if (!loading) loading = Promise.all([
      fetch("enekszoveg.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }),
      fetch("midi/lista.json").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
    ]).then(function (a) { DATA = a[0]; LIST = a[1]; return DATA; }, function (e) { loading = null; throw e; });
    return loading;
  }

  /* ---------- szöveg megjelenítése ---------- */
  function lyricsHtml(txt) {
    var st = txt.split(/\n\s*\n/), h = "";
    st.forEach(function (s, i) {
      var lines = s.split("\n"), cls = "ene-st";
      if (/^\s*Refrén:?\s*$/i.test(lines[0])) { cls += " ene-ref"; lines[0] = '<span class="ene-rl">' + (lang === "en" ? "Refrain" : "Refrén") + "</span>"; }
      else lines[0] = esc(lines[0]).replace(/^(\d+(?:-\d+)?\.)\s*/, '<span class="ene-no">$1</span> ');
      for (var k = 1; k < lines.length; k++) lines[k] = /^\s*Refrén:?\s*$/i.test(lines[k]) ? '<span class="ene-rl">' + (lang === "en" ? "Refrain" : "Refrén") + "</span>" : esc(lines[k]);
      var body = lines.join("<br>").replace(/\s(Refr\.)\s*$/, ' <i class="ene-r">$1</i>')
        .replace(/\((\*?BGyÉ\.?\s*[^)]*)\)/g, '<span class="ene-src">($1)</span>');
      body = body.replace(/(<span class="ene-rl">[^<]*<\/span>)<br>/g, "$1");
      if (i === 0 && cls === "ene-st" && !/^\s*\d/.test(s) && st.slice(1).some(function (x) { return /^\s*2\./.test(x); })) body = '<span class="ene-no">1.</span> ' + body;
      h += '<p class="' + cls + '">' + body + "</p>";
    });
    return h;
  }

  function ui() {
    if (el) return el;
    el = document.createElement("div");
    el.id = "ene"; el.className = "bib"; el.hidden = true;
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    el.innerHTML = '<div class="bib-box"><div class="bib-head"><button id="eneBack" class="bib-back"></button><b id="eneTitle"></b><button id="eneClose" class="bib-x">✕</button></div>' +
      '<div class="ene-search" id="eneSearch" hidden><input id="eneQ" type="text" autocomplete="off" inputmode="search"><button class="bib-btn" id="eneClr" hidden>✕</button></div>' +
      '<div class="ene-player" id="enePlayer" hidden><div class="ene-trk" id="eneTrk"></div>' +
      '<div class="ene-ctl"><button class="bib-btn ene-play" id="enePlay"></button><div class="ene-prog" id="eneProg"><i id="eneFill"></i></div>' +
      '<span class="ene-tm" id="eneTime">0:00</span><span class="ene-tempo"><button class="bib-btn" id="eneSlow">−</button><span id="eneTempo">100%</span><button class="bib-btn" id="eneFast">+</button></span></div></div>' +
      '<div class="bib-body ene-body" id="eneBody"></div><div class="bib-foot" id="eneFoot"></div></div>';
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      if (e.target === el || e.target.id === "eneClose") return close();
      if (e.target.id === "eneBack") { if ($("eneSearch").hidden && fromList) browse(lang, true); else close(); return; }
      var s = e.target.closest("[data-song]"); if (s) { open(s.getAttribute("data-song"), lang, true); return; }
      var lk = e.target.closest("[data-link]"); if (lk) { copyLink(lk); return; }
      if (e.target.closest("[data-list]")) browse(lang, true);
    });
    var tmr = null;
    $("eneQ").addEventListener("input", function () { $("eneClr").hidden = !this.value; clearTimeout(tmr); tmr = setTimeout(renderList, 120); });
    $("eneClr").onclick = function () { $("eneQ").value = ""; this.hidden = true; renderList(); $("eneQ").focus(); };
    $("enePlay").onclick = mToggle; $("eneProg").onclick = mSeek;
    $("eneSlow").onclick = function () { mTempo(-0.05); }; $("eneFast").onclick = function () { mTempo(0.05); };
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !el.hidden) close(); });
    window.addEventListener("popstate", function () { if (!el.hidden) hide(); });
    return el;
  }
  /* az ének saját linkje (…/iranytu/?enek=746) a vágólapra */
  function copyLink(b) {
    var u = location.origin + location.pathname.replace(/index\.html$/, "") + "?enek=" + b.getAttribute("data-link");
    function ok() { b.textContent = t("linkok"); setTimeout(function () { b.textContent = t("link"); }, 2000); }
    function ask() { window.prompt(t("link"), u); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, ask); else ask();
  }
  function hide() { mStop(true); el.hidden = true; document.body.classList.remove("bib-open"); }
  function close() { if (el && !el.hidden) { if (history.state && history.state.ene) history.back(); else hide(); } }

  var fromList = false, listScroll = 0;
  function foot(html) { $("eneFoot").innerHTML = html || '<span></span>'; }
  function showBox() { if (el.hidden) { el.hidden = false; document.body.classList.add("bib-open"); history.pushState({ tab: history.state && history.state.tab, ene: 1 }, ""); } }

  /* ---------- énekkereső ---------- */
  function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function squash(s) { return norm(s).replace(/[^a-z0-9]/g, ""); }
  var IDX = null, NUMS = null;
  function index() {
    if (IDX) return;
    NUMS = Object.keys(DATA.t).map(Number).sort(function (x, y) { return x - y; }).map(String);
    IDX = {}; NUMS.forEach(function (n) { IDX[n] = { t: norm(DATA.t[n]), tq: squash(DATA.t[n]), s: squash((DATA.s[n] || "") + " " + (DATA.s[n + "a"] || "")) }; });
  }
  function hl(tt, q) { var i = norm(tt).indexOf(q); if (!q || i < 0) return esc(tt); return esc(tt.slice(0, i)) + "<mark>" + esc(tt.slice(i, i + q.length)) + "</mark>" + esc(tt.slice(i + q.length)); }
  function snippet(n, qs) { var ls_ = (DATA.s[n] || "").split("\n"); for (var i = 0; i < ls_.length; i++) if (squash(ls_[i]).indexOf(qs) >= 0) return ls_[i].replace(/^\d+\.\s*/, "").trim(); return ""; }
  function renderList() {
    index();
    var raw = $("eneQ").value.trim(), q = norm(raw), qs = squash(raw), out = [];
    if (!raw) out = NUMS.map(function (n) { return [n, esc(DATA.t[n]), ""]; });
    else if (/^\d+$/.test(raw)) out = NUMS.filter(function (n) { return n.indexOf(raw) === 0; }).map(function (n) { return [n, esc(DATA.t[n]), ""]; });
    else {
      var seen = {};
      NUMS.forEach(function (n) { if (IDX[n].t.indexOf(q) === 0) { out.push([n, hl(DATA.t[n], q), ""]); seen[n] = 1; } });
      NUMS.forEach(function (n) { if (!seen[n] && (IDX[n].t.indexOf(q) >= 0 || (qs && IDX[n].tq.indexOf(qs) >= 0))) { out.push([n, hl(DATA.t[n], q), ""]); seen[n] = 1; } });
      if (qs.length >= 3) NUMS.forEach(function (n) { if (!seen[n] && IDX[n].s.indexOf(qs) >= 0) out.push([n, esc(DATA.t[n]), "…" + esc(snippet(n, qs)) + "…"]); });
    }
    var h = raw ? '<p class="ene-meta">' + out.length + t("hits") + "</p>" : "";
    h += out.length ? '<ul class="ene-list">' + out.map(function (r) {
      return '<li><button data-song="' + r[0] + '"><span class="ene-num">' + r[0] + '.</span><span class="ene-tt">' + r[1] + (r[2] ? "<small>" + r[2] + "</small>" : "") + "</span></button></li>";
    }).join("") + "</ul>" : '<p class="bib-msg">' + t("none") + "</p>";
    $("eneBody").innerHTML = h;
  }
  function browse(lg, back) {
    lang = lg === "en" ? "en" : "hu"; ui(); fromList = true;
    mStop(true); $("enePlayer").hidden = true;
    $("eneTitle").textContent = "🎵 " + t("book");
    $("eneClose").setAttribute("aria-label", t("close")); $("eneBack").textContent = lang === "en" ? "‹ Back" : "‹ Vissza";
    $("eneQ").placeholder = t("ph"); $("eneSearch").hidden = false; foot();
    showBox();
    $("eneBody").innerHTML = '<div class="bib-msg">' + t("load") + "</div>";
    load().then(function () { renderList(); $("eneBody").scrollTop = back ? listScroll : 0; if (!back && window.innerWidth > 700) $("eneQ").focus(); },
      function () { $("eneBody").innerHTML = '<div class="bib-msg">' + t("fail") + "</div>"; });
  }

  function open(n, lg, viaList) {
    lang = lg === "en" ? "en" : "hu"; n = String(n);
    ui();
    if (viaList && !$("eneSearch").hidden) listScroll = $("eneBody").scrollTop;
    if (!viaList) fromList = false;
    $("eneSearch").hidden = true;
    $("eneClose").setAttribute("aria-label", t("close")); $("eneBack").textContent = lang === "en" ? "‹ Back" : "‹ Vissza";
    $("eneTitle").textContent = n + ".";
    $("enePlayer").hidden = true;
    showBox();
    var body = $("eneBody");
    body.innerHTML = '<div class="bib-msg">' + t("load") + "</div>";
    load().then(function () {
      var txt = DATA.s[n];
      if (!txt) { body.innerHTML = '<div class="bib-msg">' + t("nf") + " " + esc(n) + "</div>"; return; }
      $("eneTitle").textContent = n + ". " + (DATA.t[n] || "");
      var h = lyricsHtml(txt);
      ["a", "b", "c"].forEach(function (v) {
        if (DATA.s[n + v]) h += '<h4 class="ene-var">' + n + v + ". " + t("kanon").toLowerCase() + "</h4>" + lyricsHtml(DATA.s[n + v]);
      });
      body.innerHTML = h; body.scrollTop = 0;
      index(); var i = NUMS.indexOf(n), pv = NUMS[i - 1], nx = NUMS[i + 1];
      foot((pv ? '<button class="bib-btn" data-song="' + pv + '">' + t("prev") + "</button>" : "<span></span>") +
        (fromList ? '<button class="bib-btn" data-list="1">' + t("list") + "</button>" : "") +
        '<button class="bib-btn" data-link="' + esc(n) + '">' + t("link") + "</button>" +
        (nx ? '<button class="bib-btn" data-song="' + nx + '">' + t("next") + "</button>" : "<span></span>"));
      midiSong(n);
    }, function () { body.innerHTML = '<div class="bib-msg">' + t("fail") + "</div>"; });
  }

  /* ---------- MIDI-kíséret: saját értelmező és orgonaszerű szintetizátor ---------- */
  var actx = null, mrate = ls("hh-tempo", 100) / 100;
  function midiUrl(n, v) { return "midi/" + String(n).padStart(3, "0") + (v || "") + ".mid"; }
  function parseMidi(buf) {
    var d = new DataView(buf), p = 0;
    function str(n) { var s = ""; for (var i = 0; i < n; i++) s += String.fromCharCode(d.getUint8(p++)); return s; }
    function u32() { var v = d.getUint32(p); p += 4; return v; }
    function u16() { var v = d.getUint16(p); p += 2; return v; }
    function vlq() { var v = 0, b; do { b = d.getUint8(p++); v = (v << 7) | (b & 127); } while (b & 128); return v; }
    if (str(4) !== "MThd") throw Error("nem MIDI");
    var hl = u32(); u16(); var nt = u16(), div = u16(); p += hl - 6;
    var tempos = [[0, 500000]], raw = [];
    for (var tr = 0; tr < nt && p < d.byteLength; tr++) {
      var id = str(4), len = u32(), end = p + len; if (id !== "MTrk") { p = end; continue; }
      var tick = 0, rs = 0, on = {};
      while (p < end) {
        tick += vlq(); var st = d.getUint8(p);
        if (st < 128) st = rs; else { p++; if (st < 240) rs = st; }
        if (st === 255) { var ty = d.getUint8(p++), l = vlq(); if (ty === 81) tempos.push([tick, (d.getUint8(p) << 16) | (d.getUint8(p + 1) << 8) | d.getUint8(p + 2)]); p += l; }
        else if (st === 240 || st === 247) { p += vlq(); }
        else {
          var ty2 = st >> 4, ch = st & 15, a = d.getUint8(p++), b = (ty2 === 12 || ty2 === 13) ? 0 : d.getUint8(p++), k = ch * 128 + a;
          if (ty2 === 9 && b > 0) (on[k] = on[k] || []).push([tick, b]);
          else if (ty2 === 8 || (ty2 === 9 && b === 0)) { var o = on[k] && on[k].shift(); if (o && ch !== 9) raw.push([o[0], tick, a, o[1]]); }
        }
      }
      p = end;
    }
    tempos.sort(function (x, y) { return x[0] - y[0]; });
    function sec(tk) { var s = 0, lt = 0, us = 500000; for (var i = 0; i < tempos.length; i++) { var tt = tempos[i][0]; if (tt >= tk) break; s += (tt - lt) * us; lt = tt; us = tempos[i][1]; } return (s + (tk - lt) * us) / div / 1e6; }
    var notes = raw.map(function (r) { return { t: sec(r[0]), e: sec(r[1]), n: r[2], v: r[3] / 127 }; }).sort(function (x, y) { return x.t - y.t; });
    return { notes: notes, dur: notes.reduce(function (m, x) { return Math.max(m, x.e); }, 0) };
  }
  function voice(n, t0, t1, vel, out) {
    var f = 440 * Math.pow(2, (n - 69) / 12), g = actx.createGain(), o1 = actx.createOscillator(), o2 = actx.createOscillator(), g2 = actx.createGain();
    o1.type = "triangle"; o1.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 2; g2.gain.value = 0.25;
    o1.connect(g); o2.connect(g2).connect(g); g.connect(out);
    var a = 0.25 * (0.4 + 0.6 * vel); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(a, t0 + 0.02); g.gain.setTargetAtTime(a * 0.8, t0 + 0.02, 0.3);
    var end = Math.max(t1, t0 + 0.05); g.gain.setTargetAtTime(0, end, 0.06);
    o1.start(t0); o2.start(t0); o1.stop(end + 0.4); o2.stop(end + 0.4);
    return [o1, o2];
  }
  var P = { n: null, v: "", data: null, playing: false, pos: 0, i: 0, t0: 0, timer: null, nodes: [], out: null };
  function fmt(x) { return Math.floor(x / 60) + ":" + String(Math.floor(x % 60)).padStart(2, "0"); }
  function mNow() { return P.playing ? P.pos + (actx.currentTime - P.t0) * mrate : P.pos; }
  function mUi() {
    if (!el) return;
    var d = P.data ? P.data.dur : 0, x = Math.min(mNow(), d);
    $("eneFill").style.width = d ? (x / d * 100) + "%" : "0";
    $("eneTime").textContent = d ? fmt(x / mrate) + " / " + fmt(d / mrate) : "";
    $("enePlay").textContent = P.playing ? t("pause") : (P.v ? t("canon") : t("play"));
    $("eneTempo").textContent = Math.round(mrate * 100) + "%";
  }
  function mTick() {
    var now = mNow(), ahead = now + 0.4 * mrate, ns = P.data.notes;
    while (P.i < ns.length && ns[P.i].t < ahead) {
      var x = ns[P.i++]; if (x.t < P.pos - 0.01) continue;
      var st = P.t0 + (x.t - P.pos) / mrate, en = P.t0 + (x.e - P.pos) / mrate;
      P.nodes.push.apply(P.nodes, voice(x.n, Math.max(st, actx.currentTime), en, x.v, P.out));
    }
    if (P.nodes.length > 400) P.nodes = P.nodes.slice(-200);
    if (now >= P.data.dur + 0.3) { mStop(true); return; }
    mUi();
  }
  function mHalt() { clearInterval(P.timer); P.timer = null; var tt = actx ? actx.currentTime : 0; P.nodes.forEach(function (o) { try { o.stop(tt + 0.02); } catch (e) {} }); P.nodes = []; if (P.out) { P.out.gain.setTargetAtTime(0, tt, 0.02); P.out = null; } }
  function mStart() {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    actx.resume();
    P.out = actx.createGain(); P.out.gain.value = 0.9; var lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3500; P.out.connect(lp).connect(actx.destination);
    P.t0 = actx.currentTime + 0.05; P.i = P.data.notes.findIndex(function (x) { return x.t >= P.pos - 0.01; }); if (P.i < 0) P.i = P.data.notes.length;
    P.playing = true; P.timer = setInterval(mTick, 50); mTick();
  }
  function mStop(reset) { if (P.playing) { P.pos = mNow(); mHalt(); P.playing = false; } if (reset) P.pos = 0; mUi(); }
  function mToggle() {
    if (P.playing) { mStop(false); return; }
    var key = P.n + "|" + P.v;
    if (!P.data || P.dkey !== key) {
      if (P.busy) return; P.busy = true; $("enePlay").textContent = t("loading");
      fetch(midiUrl(P.n, P.v)).then(function (r) { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(function (buf) {
        P.busy = false;
        if (P.n + "|" + P.v !== key) { mUi(); return; }
        P.data = parseMidi(buf); P.dkey = key; P.pos = 0; mStart();
      }).catch(function () { P.busy = false; $("enePlay").textContent = t("err"); });
      return;
    }
    if (P.pos >= P.data.dur) P.pos = 0;
    mStart();
  }
  function mSeek(e) { if (!P.data) return; var r = $("eneProg").getBoundingClientRect(), was = P.playing; mStop(false); P.pos = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * P.data.dur; if (was) mStart(); mUi(); }
  function mTempo(dl) { var was = P.playing; if (was) { P.pos = mNow(); mHalt(); P.playing = false; } mrate = Math.max(0.5, Math.min(1.5, Math.round((mrate + dl) * 100) / 100)); try { localStorage.setItem("hh-tempo", JSON.stringify(Math.round(mrate * 100))); } catch (e) {} if (was) mStart(); mUi(); }
  function mPick(v) { mStop(true); P.v = v; P.data = null; P.dkey = null; Array.prototype.forEach.call($("eneTrk").querySelectorAll("button"), function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); }); mUi(); }
  function midiSong(n) {
    mStop(true); P.n = n; P.data = null; P.dkey = null; $("enePlayer").hidden = true;
    var e = LIST && LIST[n]; if (!e) return;
    var tr = (e.m ? [["", t("song")]] : []).concat((e.k || []).map(function (x) { return [x[0], t("kanon") + ": " + x[1]]; }));
    if (!tr.length) return;
    P.v = tr[0][0];
    $("eneTrk").hidden = tr.length < 2;
    $("eneTrk").innerHTML = tr.map(function (x) { return '<button class="bib-btn' + (x[0] === P.v ? " on" : "") + '" data-v="' + esc(x[0]) + '">' + esc(x[1]) + "</button>"; }).join("");
    Array.prototype.forEach.call($("eneTrk").querySelectorAll("button"), function (b) { b.onclick = function () { mPick(b.getAttribute("data-v")); }; });
    $("enePlayer").hidden = false; mUi();
  }

  window.Enekek = { open: open, browse: browse, preload: function () { return load().catch(function () {}); } };
})();
