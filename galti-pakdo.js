/* ARJUNA – Calc Arena: Galti Pakdo. Solution me jo galat step hai use tap karo. */
(function () {
  'use strict';
  window.AF = window.AF || {};
  var AF = window.AF;
  var PKEY = 'arjunaGPStats';
  var gp = null;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function stats() { try { return JSON.parse(localStorage.getItem(PKEY) || '{"seen":0,"ok":0,"types":{}}'); } catch (e) { return { seen: 0, ok: 0, types: {} }; } }
  function saveStats(s) { localStorage.setItem(PKEY, JSON.stringify(s)); }

  AF.gpStart = function () {
    var body = $('af-calc-body');
    if (body) body.innerHTML = '<div class="af-note">Problems load ho rahe hain…</div>';
    fetch('qbank/galti_pakdo.json').then(function (r) { if (!r.ok) throw new Error('nahi mila'); return r.json(); })
      .then(function (list) {
        var order = list.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 10);
        gp = { list: order, i: 0, ok: 0, answered: null, log: [] };
        render();
      })
      .catch(function () { if (body) body.innerHTML = '<div class="af-note">Galti Pakdo ke problems abhi load nahi ho paaye.</div><button class="af-ghost wide" onclick="AF.gpBack()">‹ Wapas</button>'; });
  };

  function render() {
    var body = $('af-calc-body'); if (!body || !gp) return;
    if (gp.i >= gp.list.length) return finish(body);
    var p = gp.list[gp.i], a = gp.answered;
    var head = '<div class="af-topline"><button class="af-ghost" onclick="AF.gpBack()">‹ Hub</button><span class="af-pill">' + (gp.i + 1) + ' / ' + gp.list.length + ' · ' + gp.ok + ' sahi</span></div>' +
      '<div class="af-title small" style="margin-top:10px">🕵️ Galti Pakdo</div>' +
      '<div class="af-sub">Ye solution me ek step galat hai. Galat step par tap karo.</div>' +
      '<div class="af-progress"><i style="width:' + Math.round(gp.i / gp.list.length * 100) + '%"></i></div>' +
      '<div class="af-qbox left" style="font-size:14px">' + esc(p.title) + '</div>';
    var steps = p.lines.map(function (ln, i) {
      var cls = 'af-step';
      if (a) { if (i === p.wrong) cls += ' bad'; else if (i === a.pick && a.pick !== p.wrong) cls += ' no'; }
      return '<button class="' + cls + '" ' + (a ? 'disabled' : '') + ' onclick="AF.gpPick(' + i + ')"><b>' + (i + 1) + '</b> ' + esc(ln) + '</button>';
    }).join('');
    var fb = '';
    if (a) {
      var right = a.pick === p.wrong;
      fb = '<div class="af-feedback ' + (right ? 'ok' : 'bad') + '">' +
        (right ? '✅ Sahi pakda!' : '❌ Ye step sahi nahi tha.') + '<br>' +
        'Galti ka type: <b>' + esc(p.errType) + '</b><br>' +
        'Sahi step: <b>' + esc(p.correct) + '</b></div>' +
        '<button class="af-btn" onclick="AF.gpNext()">Agla problem →</button>';
    }
    body.innerHTML = head + '<div class="af-card" style="margin-top:10px">' + steps + '</div>' + fb;
  }

  AF.gpPick = function (i) {
    if (!gp || gp.answered) return;
    var p = gp.list[gp.i], right = i === p.wrong;
    if (right) gp.ok++;
    gp.answered = { pick: i };
    gp.log.push({ id: p.id, type: p.errType, right: right });
    var s = stats(); s.seen++; if (right) s.ok++;
    s.types[p.errType] = s.types[p.errType] || { seen: 0, ok: 0 };
    s.types[p.errType].seen++; if (right) s.types[p.errType].ok++;
    saveStats(s);
    render();
  };
  AF.gpNext = function () { if (!gp) return; gp.i++; gp.answered = null; render(); };
  AF.gpBack = function () { gp = null; if (typeof window.afOpen === 'function') {} var b = $('af-calc-body'); if (window.AF && AF.caHome) AF.caHome(); };

  function finish(body) {
    var n = gp.list.length, pct = Math.round(gp.ok / n * 100);
    var types = {}; gp.log.forEach(function (x) { types[x.type] = types[x.type] || { n: 0, ok: 0 }; types[x.type].n++; if (x.right) types[x.type].ok++; });
    var rows = Object.keys(types).map(function (t) { return '<div class="af-row"><span>' + esc(t) + '</span><b>' + types[t].ok + '/' + types[t].n + '</b></div>'; }).join('');
    var xp = gp.ok * 6;
    if (typeof window.addXP === 'function' && xp > 0) window.addXP(xp);
    body.innerHTML = '<div class="af-card af-result"><div class="af-section-label">Galti Pakdo poora</div><div class="af-big">' + gp.ok + '<small> / ' + n + '</small></div>' +
      '<div class="af-note">' + pct + '% sahi pakde · +' + xp + ' XP</div></div>' +
      '<div class="af-card"><div class="af-section-label">Galti ke type</div>' + rows + '</div>' +
      '<button class="af-btn" onclick="AF.gpStart()">Dobara khelo</button>' +
      '<button class="af-ghost wide" onclick="AF.gpBack()">Calc Arena hub</button>';
    gp = null;
  }
})();
