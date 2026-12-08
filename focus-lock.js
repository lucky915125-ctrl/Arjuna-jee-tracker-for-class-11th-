/* ARJUNA – Focus Lock (Soft Lock). Setup, lock chal raha hai, bahar jaana, result, Screen Pin guide. */
(function () {
  'use strict';
  var KEY = 'arjunaFocusLog';
  var FL = window.FL = window.FL || {};
  var st = null;        // running session
  var tick = null;
  var screen = 'setup'; // setup | run | away | result | pin
  var cfg = { level: 'soft', mins: 50, sub: 'physics', chap: '', dnd: true, lofi: true, custom: 60 };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function log() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function $(id) { return document.getElementById(id); }
  function fmt(sec) { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
  function chapters() {
    var sd = (typeof syllabusData !== 'undefined') ? syllabusData : {};
    var out = [];
    [['physics', 'Physics'], ['chemistry', 'Chemistry'], ['maths', 'Maths']].forEach(function (s) {
      (sd[s[0]] || []).forEach(function (c) { out.push({ sub: s[0], label: s[1], name: c.name }); });
    });
    return out;
  }

  // ---------- SETUP ----------
  function renderSetup() {
    var list = chapters();
    var chOpts = list.map(function (c) {
      var v = c.sub + '|' + c.name;
      return '<option value="' + esc(v) + '"' + (cfg.sub + '|' + cfg.chap === v ? ' selected' : '') + '>' + esc(c.label + ' · ' + c.name) + '</option>';
    }).join('');
    var chip = function (m, lbl) { return '<button class="fl-chip' + (cfg.mins === m ? ' on' : '') + '" data-fl="mins" data-v="' + m + '">' + lbl + '</button>'; };
    return '' +
      '<div class="fl-top"><div><h1>Focus Lock</h1><div class="fl-sub">Padhai ke dauraan dhyan na bhatke</div></div>' +
        '<button class="fl-ico" data-fl="pin">📌</button></div>' +
      '<div class="fl-lbl">Lock ka level</div>' +
      '<div class="fl-card fl-lvl on"><div class="fl-row"><span class="fl-i">🛡️</span><div style="flex:1"><b>Soft Lock</b> <span class="fl-tag g">Abhi</span>' +
        '<div class="fl-note">Bahar gaye to pata chalega. Timer ruk jayega, score katega.</div></div></div></div>' +
      '<div class="fl-card fl-lvl dis"><div class="fl-row"><span class="fl-i">📌</span><div style="flex:1"><b>Screen Pin</b> <span class="fl-tag b">Android</span>' +
        '<div class="fl-note">Phone ka pin: doosre app khul hi nahi paate. Tum khud on karte ho.</div></div></div></div>' +
      '<div class="fl-card fl-lvl dis"><div class="fl-row"><span class="fl-i">🔐</span><div style="flex:1"><b>Strict Lock</b> <span class="fl-tag y">Baad me</span>' +
        '<div class="fl-note">Chune hue apps (Insta, YouTube) block. Alag Android app chahiye.</div></div></div></div>' +
      '<div class="fl-lbl">Kitni der</div>' +
      '<div class="fl-chips">' + chip(25, '25m') + chip(50, '50m') + chip(90, '90m') + '<button class="fl-chip" data-fl="custom">Custom</button></div>' +
      '<div class="fl-lbl">Kya padhoge</div>' +
      '<select class="fl-sel" id="fl-ch">' + chOpts + '</select>' +
      '<div class="fl-tg"><span>📵 DND yaad dilao</span><input type="checkbox" data-fl="dnd"' + (cfg.dnd ? ' checked' : '') + '></div>' +
      '<div class="fl-tg"><span>🎧 Lo-fi allowed</span><input type="checkbox" data-fl="lofi"' + (cfg.lofi ? ' checked' : '') + '></div>' +
      '<button class="fl-btn" data-fl="start">🔒 Lock shuru karo</button>';
  }

  // ---------- RUNNING ----------
  function ringSvg(p) {
    var r = 118, c = 2 * Math.PI * r, off = c * (1 - p);
    return '<svg viewBox="0 0 260 260" class="fl-ring"><circle cx="130" cy="130" r="' + r + '" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="16"/>' +
      '<circle cx="130" cy="130" r="' + r + '" fill="none" stroke="#34e3b0" stroke-width="16" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '" transform="rotate(-90 130 130)"/></svg>';
  }
  function remaining() { return st.paused ? st.leftAtPause : Math.max(0, (st.endAt - Date.now()) / 1000); }
  function focusScore() { return Math.max(0, 100 - st.away * 6 - (st.stopped ? 8 : 0)); }
  function renderRun() {
    var left = remaining(), total = st.total;
    var p = 1 - left / total;
    return '' +
      '<div class="fl-badge">🔒 Focus Lock ON · Soft</div>' +
      '<div class="fl-ringwrap">' + ringSvg(p) + '<div class="fl-time" id="fl-time">' + fmt(left) + '</div></div>' +
      '<div class="fl-cap">' + esc(st.label) + '</div>' +
      '<div class="fl-stats">' +
        '<div><b class="g">' + focusScore() + '%</b><span>FOCUS SCORE</span></div>' +
        '<div><b>' + st.away + '</b><span>BAHAR GAYE</span></div>' +
        '<div><b class="gold">+' + xpFor(st.minsDone()) + '</b><span>XP MILEGA</span></div></div>' +
      (cfg.lofi ? (function(){ var lo = window.arjunaLofi; var has = lo && lo.has(); var on = has && lo.playing(); return '<div class="fl-lofi"><button class="fl-play" data-fl="lofi">' + (on ? '❚❚' : '▶') + '</button><div><b>' + (has ? esc(lo.title()) : 'Lo-fi gaane abhi nahi hain') + '</b><small>' + (has ? (on ? 'Lo-fi chal raha hai' : 'Ruka hai · play dabao') : 'Lo-fi screen par gaane upload karo') + '</small></div></div>'; })() : '') +
      '<button class="fl-hold" id="fl-hold" data-fl="holdstart">Ruko? 3 sec dabake rakho</button>' +
      '<div class="fl-foot">Galti se na ruke, isliye dabake rakhna padta hai</div>';
  }
  function xpFor(m) { return Math.round(m * 1.2); }
  function bainFor(m) { return Math.round(m * 0.6); }

  // ---------- AWAY ----------
  function renderAway() {
    var secs = Math.round((Date.now() - st.awayAt) / 1000);
    return '<div class="fl-away"><div class="fl-eyes">👀</div>' +
      '<div class="fl-h">Tum ' + secs + ' sec ke liye bahar gaye</div>' +
      '<div class="fl-sub c">Soft Lock me app band nahi hota, par pata chal jata hai. Timer ruk gaya tha.</div>' +
      '<div class="fl-stats">' +
        '<div><b class="r">' + st.away + '</b><span>BAR BAHAR</span></div>' +
        '<div><b>' + fmt(remaining()) + '</b><span>TIME BAAKI</span></div>' +
        '<div><b class="g">' + focusScore() + '%</b><span>SCORE</span></div></div>' +
      '<button class="fl-btn" data-fl="resume">Wapas focus me</button>' +
      '<button class="fl-ghost" data-fl="endearly">Session khatam karo</button></div>';
  }

  // ---------- RESULT ----------
  function renderResult(r) {
    var days = log().slice(-7);
    var bars = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (d, i) {
      var v = days[i] ? days[i].mins : 0, h = Math.min(100, v / 90 * 100);
      return '<div class="fl-bar"><i style="height:' + h + '%"></i><span>' + d + '</span></div>';
    }).join('');
    return '<div class="fl-badge gold">🎉 Session poora</div>' +
      '<div class="fl-big">🏹</div><div class="fl-h">Shabaash, Arjuna!</div>' +
      '<div class="fl-sub c">' + r.mins + ' min · ' + esc(r.label) + '</div>' +
      '<div class="fl-stats">' +
        '<div><b class="g">' + r.score + '%</b><span>FOCUS SCORE</span></div>' +
        '<div><b>' + r.away + '</b><span>BAHAR GAYE</span></div>' +
        '<div><b class="gold">' + r.mins + 'm</b><span>PADHAI</span></div></div>' +
      '<div class="fl-card"><div class="fl-lbl">Inaam</div><div class="fl-row"><b class="gold">+' + r.xp + ' XP</b><b class="g">+' + r.bain + ' Baan</b></div>' +
        '<div class="fl-note">Focus quest ' + (r.away === 0 ? '✓' : '') + ' · streak ' + days.length + ' din</div></div>' +
      '<div class="fl-card"><div class="fl-lbl">Is hafte ka focus</div><div class="fl-chart">' + bars + '</div></div>' +
      '<button class="fl-btn" data-fl="done">Chest kholo 🎁</button>';
  }

  // ---------- SCREEN PIN ----------
  function renderPin() {
    var step = function (n, t, d) { return '<div class="fl-card fl-step"><span class="fl-n">' + n + '</span><div><b>' + t + '</b> ' + d + '</div></div>'; };
    return '<div class="fl-top"><div><h1>Screen Pin</h1><div class="fl-sub">Android me 3 step, sirf ek baar</div></div><button class="fl-ico" data-fl="back">✕</button></div>' +
      step(1, 'Pin on karo.', 'Settings → Security → App pinning (ya Screen pinning) ON. Lock screen PIN lagao.') +
      step(2, 'Arjuna pin karo.', 'Recent apps kholo, Arjuna ke icon par dabao, Pin chuno.') +
      step(3, 'Wapas aane ke liye.', 'Back + Recents button ek saath dabake rakho. PIN dalo.') +
      '<div class="fl-card"><div class="fl-lbl">Strict Lock ko ye chahiye (baad me)</div>' +
        '<div class="fl-note">✓ Usage access: kaun sa app khula hai<br>✓ Display over other apps: block screen<br>✓ Notification access (optional)<br>Ye teeno permission tum khud ek baar dete ho. Sirf Android par, alag app ke roop me.</div></div>' +
      '<div class="fl-card warn">iPhone me: app block nahi ho sakta. Guided Access (Settings → Accessibility) tum khud on kar sakte ho.</div>';
  }

  // ---------- engine ----------
  function paint() {
    var b = $('fl-body'); if (!b) return;
    if (screen === 'setup') b.innerHTML = renderSetup();
    else if (screen === 'run') { b.innerHTML = renderRun(); }
    else if (screen === 'away') b.innerHTML = renderAway();
    else if (screen === 'pin') b.innerHTML = renderPin();
    else if (screen === 'result') b.innerHTML = renderResult(FL.last);
  }
  function startTick() {
    stopTick();
    tick = setInterval(function () {
      if (!st || st.paused || screen !== 'run') return;
      var t = $('fl-time');
      if (remaining() <= 0) return finish(true);
      if (t) t.textContent = fmt(remaining());
    }, 250);
  }
  function stopTick() { if (tick) { clearInterval(tick); tick = null; } }

  function start() {
    var v = (($('fl-ch') || {}).value || 'physics|');
    var p = v.split('|');
    cfg.sub = p[0]; cfg.chap = p.slice(1).join('|');
    var label = (chapters().filter(function (c) { return c.sub === cfg.sub && c.name === cfg.chap; })[0] || { label: 'Padhai' }).label + ' · ' + (cfg.chap || 'Poora subject');
    var total = cfg.mins * 60;
    st = { total: total, endAt: Date.now() + total * 1000, paused: false, leftAtPause: 0, away: 0, awayAt: 0, label: label, stopped: false, lofi: cfg.lofi, startedAt: Date.now(), pausedMs: 0,
      minsDone: function () { var m = Math.round((st.total - remaining()) / 60); return Math.max(0, m); } };
    screen = 'run';
    startTick(); paint();
  }
  function pauseNow() { if (!st || st.paused) return; st.paused = true; st.leftAtPause = Math.max(0, (st.endAt - Date.now()) / 1000); }
  function resumeNow() { if (!st || !st.paused) return; st.paused = false; st.endAt = Date.now() + st.leftAtPause * 1000; }
  function finish(auto) {
    if (!st) return;
    var mins = Math.max(0, Math.round((st.total - remaining()) / 60));
    var r = { mins: mins, away: st.away, score: focusScore(), label: st.label, xp: xpFor(mins), bain: bainFor(mins) };
    var arr = log(); arr.push({ date: new Date().toLocaleDateString(), mins: mins, score: r.score, away: st.away, subject: cfg.sub });
    try { localStorage.setItem(KEY, JSON.stringify(arr.slice(-60))); } catch (e) {}
    if (typeof window.addXP === 'function' && r.xp > 0) window.addXP(r.xp);
    FL.last = r; st = null; stopTick(); screen = 'result';
    try { if (window.arjunaLofi) window.arjunaLofi.pause(); } catch (e) {}
    paint();
  }

  // away detection
  document.addEventListener('visibilitychange', function () {
    if (!st) return;
    if (document.hidden && screen === 'run' && !st.paused) {
      st.away++; st.awayAt = Date.now(); pauseNow(); screen = 'away';
      try { st.lofiWas = window.arjunaLofi && window.arjunaLofi.playing(); if (window.arjunaLofi) window.arjunaLofi.pause(); } catch (e) {}
      paint();
    }
    if (!document.hidden && screen === 'away') { paint(); }
  });

  // hold-to-stop 3 sec
  var holdT = null;
  function holdStart() {
    if (!st) return;
    var btn = $('fl-hold'); if (btn) btn.style.background = 'rgba(255,92,122,.35)';
    holdT = setTimeout(function () { st.stopped = true; finish(false); }, 3000);
  }
  function holdEnd() { if (holdT) { clearTimeout(holdT); holdT = null; var b = $('fl-hold'); if (b) b.style.background = ''; } }

  function onClick(e) {
    var t = e.target.closest('[data-fl]'); if (!t) return;
    var a = t.getAttribute('data-fl'), v = t.getAttribute('data-v');
    if (a === 'mins') { cfg.mins = +v; paint(); }
    else if (a === 'custom') { var n = parseInt(prompt('Kitne minute?', cfg.custom), 10); if (n > 0 && n <= 240) { cfg.custom = n; cfg.mins = n; paint(); } }
    else if (a === 'dnd') { cfg.dnd = t.checked; }
    else if (a === 'lofi') {
      var lo = window.arjunaLofi;
      if (lo && lo.has()) { lo.toggle(); } else if (!(screen === 'run' && st)) { cfg.lofi = !cfg.lofi; }
      paint();
    }
    else if (a === 'start') { start(); }
    else if (a === 'resume') { resumeNow(); screen = 'run'; startTick(); if (st && st.lofiWas && window.arjunaLofi) window.arjunaLofi.play(); paint(); }
    else if (a === 'endearly') { st.stopped = true; finish(false); }
    else if (a === 'done') { screen = 'setup'; paint(); }
    else if (a === 'pin') { screen = 'pin'; paint(); }
    else if (a === 'back') { screen = 'setup'; paint(); }
  }
  function onDown(e) { var t = e.target.closest('[data-fl="holdstart"]'); if (t) holdStart(); }
  function onUp(e) { if (e.target.closest && e.target.closest('[data-fl="holdstart"]')) return; holdEnd(); }

  FL.render = function () {
    var b = $('fl-body'); if (!b) return;
    if (!b.dataset.wired) {
      b.dataset.wired = '1';
      b.addEventListener('click', onClick);
      b.addEventListener('pointerdown', onDown);
      b.addEventListener('pointerup', onHoldRelease);
      b.addEventListener('pointerleave', onHoldRelease);
    }
    paint();
  };
  function onHoldRelease() { holdEnd(); }
  // live update for run screen (text only, no full repaint)
  setInterval(function () { if (screen === 'away' && st) { var t = document.querySelector('#fl-body .fl-h'); if (t) t.textContent = 'Tum ' + Math.round((Date.now() - st.awayAt) / 1000) + ' sec ke liye bahar gaye'; } }, 1000);
})();
