/* ============================================================
   ARJUNA – naye features
   1) Calc Arena   (calculation galti sudharne ka game)
   2) Autopilot    (weak chapter + backlog + test se 7 din ka plan)
   3) Test Series  (chapter / subject tests, result, Galti Book)
   Sab data existing localStorage keys mein hi rehta hai.
   ============================================================ */
(function () {
  'use strict';
  window.AF = window.AF || {};
  var AF = window.AF;

  // ---------- common helpers ----------
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var read = function (k, def) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; }
  };
  var write = function (k, v) { localStorage.setItem(k, JSON.stringify(v)); };
  var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  var $ = function (id) { return document.getElementById(id); };
  var xp = function (n) { if (typeof window.addXP === 'function' && n > 0) window.addXP(n); };
  var SUBS = [['physics', 'Physics'], ['chemistry', 'Chemistry'], ['maths', 'Maths']];
  var syllabus = function () { return (typeof syllabusData !== 'undefined') ? syllabusData : {}; };
  var chaptersOf = function (sub) { return (syllabus()[sub] || []).map(function (c) { return c.name; }); };

  // =========================================================
  // 1) CALC ARENA
  // =========================================================
  var CA_KEY = 'arjunaHUD_calcarena';
  var CA_TYPES = {
    sign: { label: 'Sign galti', rule: 'Bracket ke andar minus ka square hamesha +. Bracket nahi ho to sirf number ka square.' },
    calc: { label: 'Calculation', rule: 'Pehle × aur ÷, phir + aur −. Har step alag likho.' },
    unit: { label: 'Unit', rule: 'Prefix yaad rakho: k = 1000, m = 0.001, c = 0.01.' }
  };
  var UNIT_Q = [
    { q: '2.5 km ko m me', v: 2500 }, { q: '450 g ko kg me', v: 0.45 },
    { q: '36 km/h ko m/s me', v: 10 }, { q: '3 kJ ko J me', v: 3000 },
    { q: '20 cm ko m me', v: 0.2 }, { q: '0.8 kg ko g me', v: 800 },
    { q: '72 km/h ko m/s me', v: 20 }, { q: '5 MJ ko kJ me', v: 5000 }
  ];

  function caData() {
    var d = read(CA_KEY, null);
    if (!d) d = { wrong: { sign: 0, calc: 0, unit: 0 }, total: { sign: 0, calc: 0, unit: 0 }, rounds: [] };
    return d;
  }

  function genSign() {
    var a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9);
    var forms = [
      { q: '(-' + a + ')² − ' + b + ' × (-' + c + ')', v: a * a - b * (-c) },
      { q: b + ' − (-' + a + ')² × ' + c, v: b - a * a * c },
      { q: '(-' + a + ') × (-' + b + ') + (-' + c + ')²', v: a * b + c * c }
    ];
    var f = pick(forms);
    return { type: 'sign', q: f.q, ans: f.v };
  }
  function genCalc() {
    var a = rnd(2, 12), b = rnd(2, 12), d = rnd(2, 9), k = rnd(2, 12), c = d * k;
    var forms = [
      { q: a + ' × ' + b + ' − ' + c + ' ÷ ' + d, v: a * b - k },
      { q: c + ' ÷ ' + d + ' + ' + a + ' × ' + b, v: k + a * b }
    ];
    var f = pick(forms);
    return { type: 'calc', q: f.q, ans: f.v };
  }
  function genUnit() {
    var u = pick(UNIT_Q);
    return { type: 'unit', q: u.q, ans: u.v };
  }
  function genQuestion(t) { return t === 'sign' ? genSign() : t === 'calc' ? genCalc() : genUnit(); }

  var caState = null;
  var caIv = null;
  var CA_LIMIT_KEY = 'arjunaCalcLimit';
  function caLimit() { var v = parseInt(localStorage.getItem(CA_LIMIT_KEY), 10); return [10, 20, 30, 45].indexOf(v) >= 0 ? v : 20; }
  AF.caSetLimit = function (v) { localStorage.setItem(CA_LIMIT_KEY, String(v)); renderCalcHome(); };
  function caStopTimer() { if (caIv) { clearInterval(caIv); caIv = null; } }
  function caStartTimer() { caStopTimer(); caIv = setInterval(caTick, 100); }
  function caTick() {
    var s = caState;
    if (!s || !s.deadline || s.feedback) return;
    var left = Math.max(0, (s.deadline - Date.now()) / 1000);
    var t = $('af-ca-timer'), b = $('af-ca-bar');
    if (t) t.textContent = Math.ceil(left) + 's';
    if (b) b.style.width = Math.round(left / caLimit() * 100) + '%';
    if (left <= 0) caTimeout();
  }
  function caTimeout() {
    var s = caState; if (!s || s.feedback) return;
    var q = s.qs[s.i];
    s.answers.push({ type: q.type, ok: false });
    s.combo = 0; s.lives--;
    s.deadline = null;
    s.feedback = { ok: false, pts: 0, ans: String(Math.round(q.ans * 1000) / 1000), timeout: true };
    renderCalcQ();
    if (s.lives <= 0) setTimeout(AF.caFinish, 1200);
  }

  function weakestType(d) {
    var best = null, bestPct = -1;
    ['sign', 'calc', 'unit'].forEach(function (t) {
      var tot = d.total[t] || 0;
      if (!tot) return;
      var pct = (d.wrong[t] || 0) / tot;
      if (pct > bestPct) { bestPct = pct; best = t; }
    });
    return best;
  }

  function renderCalcHome() {
    var body = $('af-calc-body');
    if (!body) return;
    var d = caData();
    var streak = (d.rounds || []).length;
    var col = { sign: '#ff5c7a', calc: '#ffc857', unit: '#5b8cff' };
    var bars = ['sign', 'calc', 'unit'].map(function (t) {
      var tot = d.total[t] || 0, w = d.wrong[t] || 0;
      var pct = tot ? Math.round(w / tot * 100) : 0;
      return '<div class="af-bar-row"><span>' + CA_TYPES[t].label + '</span>' +
        '<div class="af-bar"><i style="width:' + pct + '%;background:' + col[t] + '"></i></div>' +
        '<b style="color:' + col[t] + '">' + (tot ? pct + '%' : '—') + '</b></div>';
    }).join('');
    var weak = weakestType(d);
    var drillLabel = weak ? CA_TYPES[weak].label : 'Sign Sniper';
    body.innerHTML =
      '<div class="af-topline"><div class="af-title">Calc Arena</div><span class="af-pill">🔥 ' + streak + ' din</span></div>' +
      '<div class="af-sub">Calculation ki galti sudharo</div>' +
      '<div class="af-card">' +
        '<div class="af-row"><span>Har sawal ka time</span><select onchange="AF.caSetLimit(this.value)">' +
          [10, 20, 30, 45].map(function (v) { return '<option value="' + v + '"' + (v === caLimit() ? ' selected' : '') + '>' + v + ' sec</option>'; }).join('') +
        '</select></div>' +
        '<div class="af-section-label">Tumhari galtiyon ka naksha</div>' + bars +
        '<div class="af-note">' + (weak ? 'Sabse zyada galti: ' + esc(CA_TYPES[weak].label) : 'Pehle ek round khelo, naksha banega.') + '</div>' +
      '</div>' +
      '<div class="af-card af-drill">' +
        '<div class="af-section-label" style="color:#ff8fa3">Aaj ka drill · tumhari sabse badi kamzori</div>' +
        '<div class="af-title small">🎯 ' + esc(drillLabel) + '</div>' +
        '<div class="af-sub">8 sawal · chhota round · minus aur bracket ki galti pakdna</div>' +
        '<button class="af-btn" onclick="AF.caStart(\'' + (weak || '') + '\', 8)">Shuru karo</button>' +
      '</div>' +
      '<div class="af-grid2">' +
        '<button class="af-tile" onclick="AF.caStart(null, 20)"><b>⚡ Speed Round</b><span>Tez aur sahi</span></button>' +
        '<button class="af-tile" onclick="AF.caStart(\'unit\', 8)"><b>📏 Unit Convert</b><span>m/s, kJ, kg, cm</span></button>' +
        '<button class="af-tile" onclick="AF.gpStart()"><b>🕵️ Galti Pakdo</b><span>Dusre ka solution me galat step</span></button>' +
        '<button class="af-tile dis" disabled><b>🏆 Duel</b><span>Jaldi</span></button>' +
      '</div>' +
      (d.rounds.length ? '<div class="af-section-label">Pichle rounds</div>' +
        d.rounds.slice(0, 5).map(function (r) {
          return '<div class="af-row"><span>' + esc(r.date) + '</span><b>' + r.score + ' · ' + r.correct + '/' + r.total + '</b></div>';
        }).join('') : '');
  }

  window.AF = window.AF || {};
  AF.caStart = function (onlyType, n) {
    var types = onlyType ? [onlyType] : ['sign', 'calc', 'unit'];
    var qs = [];
    for (var i = 0; i < n; i++) qs.push(genQuestion(onlyType || pick(types)));
    caState = { qs: qs, i: 0, input: '', lives: 3, combo: 0, bestCombo: 0, score: 0, answers: [], feedback: null, start: Date.now(), deadline: Date.now() + caLimit() * 1000 };
    caStartTimer();
    renderCalcQ();
  };

  function renderCalcQ() {
    var body = $('af-calc-body');
    if (!body || !caState) return;
    var s = caState, q = s.qs[s.i];
    var hearts = '❤️'.repeat(s.lives) + '🖤'.repeat(3 - s.lives);
    var fb = '';
    if (s.feedback) {
      fb = '<div class="af-feedback ' + (s.feedback.ok ? 'ok' : 'bad') + '">' +
        (s.feedback.ok ? 'Sahi! +' + s.feedback.pts :
          (s.feedback.timeout ? 'Time khatam! ' : 'Galat. ') + 'Sahi jawab: <b>' + esc(s.feedback.ans) + '</b><br>' + esc(CA_TYPES[q.type].rule)) +
        '</div><button class="af-btn" onclick="AF.caNext()">Agla sawal →</button>';
    }
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '±', '0', '⌫'];
    if (q.type === 'unit') keys.splice(10, 0, '.');
    var pad = '<div class="af-pad">' + keys.map(function (k) {
      return '<button class="af-key" onclick="AF.caKey(\'' + k + '\')">' + k + '</button>';
    }).join('') + '</div>';
    body.innerHTML =
      '<div class="af-topbar"><button class="af-x" onclick="AF.caQuit()">✕</button>' +
        '<span>' + hearts + '</span>' +
        '<span class="af-pill">' + (s.combo >= 2 ? '🔥 x' + s.combo + ' combo' : 'Score ' + s.score) + '</span></div>' +
      '<div class="af-progress"><i style="width:' + Math.round(s.i / s.qs.length * 100) + '%"></i></div>' +
      '<div class="af-meta">Sawal ' + (s.i + 1) + ' / ' + s.qs.length + ' · ' + esc(CA_TYPES[q.type].label) + '</div>' +
      '<div class="af-qbox">' + esc(q.q) + ' = ?</div>' +
      '<div class="af-answer">' + (s.input ? esc(s.input) : '<span class="af-ph">jawab likho</span>') + '</div>' +
      (s.feedback ? fb : '<div class="af-ca-timer"><div class="af-bar"><i id="af-ca-bar" style="width:100%"></i></div><span id="af-ca-timer">' + caLimit() + 's</span></div>' + pad +
        '<div class="af-row-btns"><button class="af-ghost" onclick="AF.caHint()">💡 Hint</button>' +
        '<button class="af-btn" onclick="AF.caCheck()">Check karo ✓</button></div>');
  }

  AF.caKey = function (k) {
    var s = caState; if (!s || s.feedback) return;
    if (k === '⌫') s.input = s.input.slice(0, -1);
    else if (k === '±') s.input = s.input.charAt(0) === '-' ? s.input.slice(1) : '-' + s.input;
    else if (k === '.') { if (s.input.indexOf('.') < 0) s.input += '.'; }
    else if (s.input.replace('-', '').length < 8) s.input += k;
    renderCalcQ();
  };
  AF.caHint = function () {
    var s = caState; if (!s || s.feedback) return;
    alert('Hint: ' + CA_TYPES[s.qs[s.i].type].rule);
  };
  AF.caCheck = function () {
    var s = caState; if (!s || s.feedback || s.input === '' || s.input === '-' || s.input === '.') return;
    var q = s.qs[s.i];
    var val = parseFloat(s.input);
    var ok = Math.abs(val - q.ans) < 1e-6;
    var pts = 0;
    if (ok) {
      s.combo++; s.bestCombo = Math.max(s.bestCombo, s.combo);
      pts = 10 + 2 * Math.min(s.combo, 5);
      s.score += pts;
    } else {
      s.combo = 0; s.lives--;
    }
    s.answers.push({ type: q.type, ok: ok });
    s.deadline = null;
    s.feedback = { ok: ok, pts: pts, ans: String(Math.round(q.ans * 1000) / 1000) };
    renderCalcQ();
    if (s.lives <= 0) setTimeout(AF.caFinish, 1200);
  };
  AF.caNext = function () {
    var s = caState; if (!s) return;
    s.feedback = null; s.input = ''; s.i++;
    if (s.i >= s.qs.length || s.lives <= 0) return AF.caFinish();
    s.deadline = Date.now() + caLimit() * 1000;
    renderCalcQ();
  };
  AF.caQuit = function () {
    if (!caState) return renderCalcHome();
    if (confirm('Round chhod dein? Ye round save nahi hoga.')) { caStopTimer(); caState = null; renderCalcHome(); }
  };
  AF.caFinish = function () {
    var s = caState; if (!s) return;
    caStopTimer();
    var d = caData();
    s.answers.forEach(function (a) {
      d.total[a.type] = (d.total[a.type] || 0) + 1;
      if (!a.ok) d.wrong[a.type] = (d.wrong[a.type] || 0) + 1;
    });
    var correct = s.answers.filter(function (a) { return a.ok; }).length;
    var secs = Math.round((Date.now() - s.start) / 1000);
    d.rounds.unshift({ date: new Date().toLocaleDateString(), score: s.score, correct: correct, total: s.answers.length, secs: secs });
    d.rounds = d.rounds.slice(0, 20);
    write(CA_KEY, d);
    xp(Math.round(s.score / 5));
    var acc = s.answers.length ? Math.round(correct / s.answers.length * 100) : 0;
    var body = $('af-calc-body');
    body.innerHTML =
      '<div class="af-card af-result">' +
        '<div class="af-section-label">Round poora</div>' +
        '<div class="af-big">' + s.score + '</div>' +
        '<div class="af-grid3">' +
          '<div><b>' + acc + '%</b><span>accuracy</span></div>' +
          '<div><b>' + (s.answers.length ? (secs / s.answers.length).toFixed(1) : '0') + 's</b><span>har sawal</span></div>' +
          '<div><b>x' + s.bestCombo + '</b><span>best combo</span></div>' +
        '</div>' +
        '<div class="af-note">' + correct + ' / ' + s.answers.length + ' sahi</div>' +
      '</div>' +
      '<button class="af-btn" onclick="AF.caStart(null, 20)">Dobara khelo</button>' +
      '<button class="af-ghost wide" onclick="AF.caHome()">Game hub par wapas</button>';
    caState = null;
  };
  AF.caHome = function () { caStopTimer(); caState = null; renderCalcHome(); };

  // =========================================================
  // 2) AUTOPILOT PLAN
  // =========================================================
  var AP_KEY = 'arjunaHUD_autopilot';
  var AP_EXAM = 'arjunaAutopilotExam';
  var AP_CHAPS = 'arjunaAutopilotChapters';
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var DAY_CAP = 6; // ek din mein max ghante

  function analyseSubjects() {
    var backlog = read('arjunaHUD_backlog', []);
    var errors = read('arjunaHUD_errorbook', []);
    var prog = read('arjunaHUD_prog_v4', {});
    return SUBS.map(function (s) {
      var key = s[0], label = s[1];
      var pend = backlog.filter(function (b) { return String(b.sub).toLowerCase() === key && b.status !== 'done'; });
      var errs = errors.filter(function (e) { return String(e.sub).toLowerCase() === key && !e.resolved; }).length;
      var tot = 0, done = 0;
      Object.keys(prog).forEach(function (k) {
        if (k.indexOf(key + '_') !== 0) return;
        var p = prog[k] || {};
        tot += (Number(p.totalLec) || 0) + (Number(p.totalDpp) || 0);
        done += (Number(p.doneLec) || 0) + (Number(p.doneDpp) || 0);
      });
      var pct = tot ? Math.min(1, done / tot) : 0;
      var weak = pend.length * 2 + errs + (1 - pct) * 10;
      return { key: key, label: label, pend: pend, errs: errs, pct: Math.round(pct * 100), weak: Math.round(weak * 10) / 10 };
    });
  }

  function backlogBlocks() {
    return read('arjunaHUD_backlog', []).filter(function (b) { return b.status !== 'done'; }).map(function (b) {
      var mins = Number(b.mins) || 45;
      return { kind: 'backlog', text: 'Backlog: ' + b.chap + ' — ' + b.task, hrs: mins / 60 };
    });
  }

  function chapterBlocks() {
    return read(AP_CHAPS, []).map(function (c) {
      return { kind: 'study', label: c.label, sub: c.sub, text: c.label + ' · ' + c.name + ' (lecture + DPP)', hrs: 2 };
    });
  }

  function buildFromChapters() {
    var chapters = chapterBlocks();
    var queue = backlogBlocks().concat(chapters);
    var plan = DAYS.map(function (d) { return { day: d, hours: 0, blocks: [] }; });
    var di = 0, doneChap = 0, lastLabel = '';
    queue.forEach(function (item) {
      var tries = 0;
      while (tries < 7 && plan[di].hours + item.hrs > DAY_CAP) { di = (di + 1) % 7; tries++; }
      if (tries >= 7) di = 6;
      plan[di].blocks.push({ kind: item.kind, text: item.text, hrs: item.hrs });
      plan[di].hours += item.hrs;
      if (item.kind === 'study') {
        doneChap++; lastLabel = item.label;
        if (doneChap % 3 === 0) {
          plan[di].blocks.push({ kind: 'test', text: 'Test: ' + item.label + ' chapter test (Test Series)', hrs: 1 });
          plan[di].hours += 1;
        }
      }
    });
    if (doneChap && doneChap % 3 !== 0) {
      plan[6].blocks.push({ kind: 'test', text: 'Test: ' + lastLabel + ' review test (Test Series)', hrs: 1 });
      plan[6].hours += 1;
    }
    plan.forEach(function (d) { d.hours = Math.round(d.hours * 10) / 10; });
    return plan;
  }

  function buildWeak() {
    var subs = analyseSubjects().sort(function (a, b) { return b.weak - a.weak; });
    var main = subs[0], second = subs[1], third = subs[2];
    var queue = [];
    subs.forEach(function (s) { s.pend.forEach(function (b) { queue.push({ text: b.chap + ' — ' + b.task, hrs: (Number(b.mins) || 45) / 60 }); }); });
    var plan = [];
    var pickedChap = function (s, d) {
      var list = chaptersOf(s.key);
      return list.length ? list[(d * 2) % list.length] : s.label + ' revision';
    };
    for (var d = 0; d < 7; d++) {
      var blocks = [], hours = 0;
      var s1 = d % 2 === 0 ? main : second;
      var h1 = (d % 2 === 0) ? 2.5 : 1.5;
      blocks.push({ kind: 'study', text: s1.label + ' · ' + pickedChap(s1, d), hrs: h1 }); hours += h1;
      if (queue.length && d < 6) { var q = queue.shift(); blocks.push({ kind: 'backlog', text: 'Backlog: ' + q.text, hrs: q.hrs }); hours += q.hrs; }
      if (d === 2 || d === 5) { blocks.push({ kind: 'test', text: 'Test: ' + main.label + ' chapter test (Test Series)', hrs: 1 }); hours += 1; }
      if (d === 3 && third) { blocks.push({ kind: 'study', text: third.label + ' · ' + pickedChap(third, d), hrs: 1 }); hours += 1; }
      plan.push({ day: DAYS[d], hours: hours, blocks: blocks });
    }
    return plan;
  }

  function buildPlan() {
    var chapters = read(AP_CHAPS, []);
    var plan, reasons = [];
    if (chapters.length) {
      plan = buildFromChapters();
      reasons.push('Tumne ' + chapters.length + ' chapter chune');
    } else {
      plan = buildWeak();
      var subs = analyseSubjects().sort(function (a, b) { return b.weak - a.weak; });
      reasons.push(subs[0].label + ' weak (' + subs[0].pct + '% complete) — chapters chuno to plan unke hisaab se banega');
    }
    var pendingCount = backlogBlocks().length;
    if (pendingCount) reasons.push(pendingCount + ' backlog items baaki (har ek 45 min)');
    var examISO = localStorage.getItem(AP_EXAM);
    if (examISO) {
      var days = Math.ceil((new Date(examISO) - new Date()) / 86400000);
      reasons.push('Exam me ' + days + ' din baaki');
    }
    var data = { createdAt: new Date().toLocaleDateString(), reasons: reasons, plan: plan };
    write(AP_KEY, data);
    return data;
  }

  function renderAuto() {
    var body = $('af-auto-body');
    if (!body) return;
    var data = read(AP_KEY, null) || buildPlan();
    var exam = localStorage.getItem(AP_EXAM) || '';
    var chosen = read(AP_CHAPS, []);
    var isChosen = function (sub, name) { return chosen.some(function (c) { return c.sub === sub && c.name === name; }); };
    var picker = SUBS.map(function (s) {
      var list = chaptersOf(s[0]);
      return '<details class="af-pick"><summary>' + s[1] + ' · ' + list.length + ' chapters</summary>' +
        list.map(function (name, i) {
          return '<label class="af-check"><input type="checkbox" data-sub="' + s[0] + '" data-label="' + esc(s[1]) + '" data-name="' + esc(name) + '"' +
            (isChosen(s[0], name) ? ' checked' : '') + '> ' + esc(name) + '</label>';
        }).join('') + '</details>';
    }).join('');
    body.innerHTML =
      '<div class="af-card">' +
        '<div class="af-title">Autopilot Plan</div>' +
        '<div class="af-sub">Chapter chuno, plan apne aap banega. Banaya: ' + esc(data.createdAt) + '</div>' +
        '<div class="af-section-label">Agle chapters chuno (sab subjects)</div>' + picker +
        '<button class="af-btn" onclick="AF.apBuild()">Plan banao</button>' +
      '</div>' +
      '<div class="af-card">' +
        '<div class="af-section-label">Kyun ye plan?</div>' +
        '<ul class="af-list">' + data.reasons.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' +
        '<div class="af-row"><span>Exam date</span><input type="date" id="af-exam-date" value="' + esc(exam) + '" onchange="AF.setExam(this.value)"></div>' +
      '</div>' +
      data.plan.map(function (d, i) {
        return '<div class="af-card af-day">' +
          '<div class="af-row"><b>' + d.day + ' · ' + d.hours + 'h' + (i === 0 ? ' · aaj' : '') + '</b></div>' +
          (d.blocks.length ? d.blocks.map(function (b) { return '<div class="af-block ' + b.kind + '"><span>' + esc(b.text) + '</span><em>' + (Math.round(b.hrs * 100) / 100) + 'h</em></div>'; }).join('') : '<div class="af-note">Khaali din</div>') +
        '</div>';
      }).join('') +
      '<button class="af-btn" onclick="AF.apToTodo()">Aaj ke tasks To-Do me jodo</button>';
  }

  AF.apBuild = function () {
    var picks = [];
    document.querySelectorAll('#af-auto-body input[type=checkbox]:checked').forEach(function (cb) {
      picks.push({ sub: cb.getAttribute('data-sub'), label: cb.getAttribute('data-label'), name: cb.getAttribute('data-name') });
    });
    write(AP_CHAPS, picks);
    buildPlan();
    renderAuto();
  };
  AF.setExam = function (v) { if (v) localStorage.setItem(AP_EXAM, v); else localStorage.removeItem(AP_EXAM); };
  AF.apRegen = function () { buildPlan(); renderAuto(); };
  AF.apToTodo = function () {
    var data = read(AP_KEY, null);
    if (!data || !data.plan[0]) return;
    var todo = read('arjunaHUD_todo', []);
    data.plan[0].blocks.forEach(function (b) {
      todo.unshift({ id: Date.now() + Math.random(), text: '[Autopilot] ' + b.text + ' (' + (Math.round(b.hrs * 100) / 100) + 'h)', category: 'Lecture', completed: false });
    });
    write('arjunaHUD_todo', todo);
    write('arjunaHUD_tasks', todo);
    if (typeof window.renderTodoList === 'function') window.renderTodoList();
    alert('Aaj ke ' + data.plan[0].blocks.length + ' tasks To-Do me jud gaye.');
  };

  // =========================================================
  // 3) TEST SERIES
  // =========================================================
  var TS_KEY = 'arjunaHUD_testseries';
  var TS_MARK = 4, TS_NEG = 1;
  var ts = { run: null, timer: null, form: { sub: 'physics', chap: 0 } };

  function tsData() { return read(TS_KEY, null) || { bank: [] }; }
  function saveTs(d) { write(TS_KEY, d); }
  function letter(i) { return ['A', 'B', 'C', 'D'][i]; }

  function chapterSelect(id, sub, selected) {
    var list = chaptersOf(sub);
    return '<select id="' + id + '">' +
      '<option value="">Poora subject</option>' +
      list.map(function (c, i) { return '<option value="' + esc(c) + '"' + (c === selected ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') +
      '</select>';
  }
  function subSelect(id, selected) {
    return '<select id="' + id + '" onchange="AF.tsSubChange()">' +
      SUBS.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === selected ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') +
      '</select>';
  }

  var TYPES = ['DPP', 'Practice questions', 'Chapter test'];
  function TYPE_OPTS() { return TYPES.map(function (t) { return '<option>' + t + '</option>'; }).join(''); }

  function pdfDb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open('arjuna-pdfs', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('files'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function pdfPut(id, blob) {
    return pdfDb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction('files', 'readwrite');
        tx.objectStore('files').put(blob, id);
        tx.oncomplete = function () { res(); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }
  function pdfGet(id) {
    return pdfDb().then(function (db) {
      return new Promise(function (res, rej) {
        var q = db.transaction('files', 'readonly').objectStore('files').get(id);
        q.onsuccess = function () { res(q.result); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  // "1A 2C 3B" -> [0,2,1]; sirf letters ho to "ACBD" bhi chalega
  function parseKey(text) {
    var pairs = [], m, re = /(\d+)\s*[-.:)]?\s*([A-Da-d])\b/g;
    while ((m = re.exec(text))) pairs.push([parseInt(m[1], 10), 'ABCD'.indexOf(m[2].toUpperCase())]);
    if (pairs.length) {
      pairs.sort(function (a, b) { return a[0] - b[0]; });
      return pairs.map(function (p) { return p[1]; });
    }
    return (text.match(/[A-Da-d]/g) || []).map(function (c) { return 'ABCD'.indexOf(c.toUpperCase()); });
  }

  AF.pdfSave = async function () {
    var f = $('ts-pdf').files[0];
    var key = parseKey($('ts-key').value || '');
    if (!f) return alert('Pehle PDF chuno.');
    if (!key.length) return alert('Answer key likho, jaise 1A 2C 3B 4D.');
    var dur = Math.max(5, parseInt($('ts-pdf-dur').value, 10) || 30);
    var type = $('ts-pdf-type').value;
    var id = 'pdf' + Date.now();
    try { await pdfPut(id, f); } catch (e) { return alert('PDF save nahi hua: ' + e.message); }
    var d = tsData();
    d.pdfTests = (d.pdfTests || []).concat([{ id: id, pdfId: id, title: type + ' · ' + f.name, name: f.name, key: key, dur: dur, sub: 'pdf', chap: type }]);
    saveTs(d);
    alert('PDF test save ho gaya (' + key.length + ' sawal).');
    renderTestHome();
  };

  AF.pdfStart = async function (idx) {
    var t = tsData().pdfTests[idx];
    if (!t) return;
    var blob;
    try { blob = await pdfGet(t.pdfId); } catch (e) { blob = null; }
    if (!blob) return alert('Ye PDF is device par nahi mili.');
    var url = URL.createObjectURL(blob);
    ts.run = {
      title: t.title,
      qs: t.key.map(function (a, i) { return { q: 'Q' + (i + 1) + ' — PDF me dekho', opts: ['A', 'B', 'C', 'D'], ans: a, sub: t.sub, chap: t.chap }; }),
      cur: 0, ans: {}, rev: {}, endAt: Date.now() + t.dur * 60000, started: Date.now(), pdfUrl: url
    };
    renderTsRun(); stopTimer(); ts.timer = setInterval(tickTimer, 1000);
  };

  function endRun() {
    if (ts.run && ts.run.pdfUrl) URL.revokeObjectURL(ts.run.pdfUrl);
    ts.run = null; stopTimer();
  }

  function renderTestHome() {
    var body = $('af-test-body');
    if (!body) return;
    ts.run = null; stopTimer();
    var d = tsData();
    var hist = read('arjunaHUD_testHistory', []).filter(function (t) { return String(t.title).indexOf('Test Series:') === 0; });
    var avg = hist.length ? Math.round(hist.reduce(function (n, t) { return n + (parseFloat(t.accuracy) || 0); }, 0) / hist.length) : 0;
    var counts = SUBS.map(function (s) {
      return '<div><b>' + d.bank.filter(function (q) { return q.sub === s[0]; }).length + '</b><span>' + s[1] + '</span></div>';
    }).join('');
    var ALL = d.bank.length;
    var subCount = function (k) { return d.bank.filter(function (q) { return q.sub === k; }).length; };
    var subCard = function (k, label, col) {
      var n = subCount(k);
      return '<div class="af-subcard" style="border-left-color:' + col + '"><div><b>' + label + '</b><small>' + n + ' sawal bank me</small></div>' +
        '<div class="af-subnum" style="color:' + col + '">' + n + '</div></div>';
    };
    body.innerHTML =
      '<div class="af-topline"><div class="af-title">Test Series</div><span class="af-pill">📈 ' + hist.length + ' tests</span></div>' +
      '<div class="af-sub">Padho, phir test do. Chapter, subject ya apna test.</div>' +
      '<div class="af-tabs"><span class="af-tab on">Chapter</span><span class="af-tab">Subject</span><span class="af-tab">Full Mock</span><span class="af-tab">PYQ</span></div>' +
      '<div class="af-grid3 big">' +
        '<div><b>' + hist.length + '</b><span>TESTS DIYE</span></div>' +
        '<div><b class="g">' + avg + '%</b><span>AVERAGE</span></div>' +
        '<div><b class="y">' + (hist.length ? Math.max.apply(null, hist.map(function (t) { return parseFloat(t.accuracy) || 0; })) : 0) + '%</b><span>BEST</span></div>' +
      '</div>' +
      '<div class="af-weak"><span>🎯</span><div><b>Kamzor chapter ka suggestion</b><small>Sawal bank bharne ke baad yahan chapter suggest hoga.</small></div></div>' +
      '<div class="af-section-label">Subject chuno</div>' +
      subCard('physics', '⚛️ Physics', '#ff5c7a') +
      subCard('chemistry', '🧪 Chemistry', '#5b8cff') +
      subCard('maths', '📐 Maths', '#ffc857') +
      '<div class="af-card af-dash"><b>🛠️ Apna test banao</b><div class="af-sub">Koi bhi chapters, sawal aur time khud chuno</div></div>' +
      '<div class="af-note" style="margin:6px 0 10px">Sawal bank: ' + ALL + '</div>' +
      '<div class="af-card">' +
        '<div class="af-section-label">Test banao</div>' +
        '<div class="af-row"><span>Subject</span>' + subSelect('ts-sub', ts.form.sub) + '</div>' +
        '<div class="af-row"><span>Chapter</span><span id="ts-chap-wrap">' + chapterSelect('ts-chap', ts.form.sub) + '</span></div>' +
        '<div class="af-row"><span>Type</span><select id="ts-type">' + TYPE_OPTS() + '</select></div>' +
        '<div class="af-row"><span>Time (min)</span><input type="number" id="ts-dur" value="30" min="5" max="180"></div>' +
        '<button class="af-btn" onclick="AF.tsStart()">Test shuru karo</button>' +
      '</div>' +
      '<div class="af-card">' +
        '<div class="af-section-label">PDF se test banao</div>' +
        '<div class="af-note">PDF upload karo, answer key likho (jaise 1A 2C 3B 4D). Test ke dauran PDF upar dikhega.</div>' +
        '<input type="file" id="ts-pdf" accept="application/pdf" class="af-file">' +
        '<div class="af-row"><span>Type</span><select id="ts-pdf-type">' + TYPE_OPTS() + '</select></div>' +
        '<div class="af-row"><span>Time (min)</span><input type="number" id="ts-pdf-dur" value="30" min="5" max="180"></div>' +
        '<textarea id="ts-key" placeholder="1A 2C 3B 4D ..."></textarea>' +
        '<button class="af-btn" onclick="AF.pdfSave()">PDF test save karo</button>' +
        (d.pdfTests && d.pdfTests.length ? '<div class="af-section-label">Saved PDF tests</div>' +
          d.pdfTests.map(function (t, i) {
            return '<div class="af-row"><span>' + esc(t.title) + ' (' + t.key.length + ' Q)</span>' +
              '<button class="af-ghost" onclick="AF.pdfStart(' + i + ')">Shuru karo</button></div>';
          }).join('') : '') +
      '</div>' +
      '<div class="af-card">' +
        '<div class="af-section-label">Sawal add karo</div>' +
        '<div class="af-row"><span>Subject</span>' + subSelect('ts-add-sub', 'physics') + '</div>' +
        '<div class="af-row"><span>Chapter</span>' + chapterSelect('ts-add-chap', 'physics') + '</div>' +
        '<textarea id="ts-q" placeholder="Sawal likho"></textarea>' +
        '<div class="af-opts">' + [0, 1, 2, 3].map(function (i) { return '<input id="ts-o' + i + '" placeholder="Option ' + letter(i) + '">'; }).join('') + '</div>' +
        '<div class="af-row"><span>Sahi option</span><select id="ts-ans">' + [0, 1, 2, 3].map(function (i) { return '<option value="' + i + '">' + letter(i) + '</option>'; }).join('') + '</select></div>' +
        '<button class="af-btn" onclick="AF.tsAddQ()">Bank me jodo</button>' +
      '</div>' +
      '<div class="af-card">' +
        '<div class="af-section-label">JSON se import karo</div>' +
        '<div class="af-note">Format: [{"sub":"physics","chap":"Laws of Motion","q":"...","opts":["a","b","c","d"],"ans":"B"}]. Apne sawal/answers khud daalo.</div>' +
        '<textarea id="ts-json" placeholder="JSON paste karo"></textarea>' +
        '<button class="af-ghost wide" onclick="AF.tsImport()">Import karo</button>' +
      '</div>';
    // sub change handlers (subject -> chapter list)
    var s1 = $('ts-sub'); if (s1) s1.onchange = function () { ts.form.sub = s1.value; $('ts-chap-wrap').innerHTML = chapterSelect('ts-chap', s1.value); };
    var s2 = $('ts-add-sub'); if (s2) s2.onchange = function () { $('ts-add-chap').outerHTML = chapterSelect('ts-add-chap', s2.value); };
  }
  AF.tsSubChange = function () {};

  AF.tsAddQ = function () {
    var q = ($('ts-q').value || '').trim();
    var opts = [0, 1, 2, 3].map(function (i) { return ($('ts-o' + i).value || '').trim(); });
    if (!q || opts.some(function (o) { return !o; })) return alert('Sawal aur chaaron options bharo.');
    var d = tsData();
    d.bank.push({ id: Date.now(), sub: $('ts-add-sub').value, chap: $('ts-add-chap').value, q: q, opts: opts, ans: parseInt($('ts-ans').value, 10) });
    saveTs(d);
    alert('Sawal bank me add ho gaya.');
    renderTestHome();
  };

  AF.tsImport = function () {
    var raw = ($('ts-json').value || '').trim();
    var arr;
    try { arr = JSON.parse(raw); } catch (e) { return alert('JSON sahi nahi hai.'); }
    if (!Array.isArray(arr)) return alert('JSON ek array hona chahiye.');
    var d = tsData(), added = 0;
    arr.forEach(function (x) {
      if (!x || !x.q || !Array.isArray(x.opts) || x.opts.length !== 4) return;
      var ans = typeof x.ans === 'string' ? ['A', 'B', 'C', 'D'].indexOf(x.ans.toUpperCase()) : Number(x.ans);
      if (ans < 0 || ans > 3) return;
      d.bank.push({ id: Date.now() + added, sub: x.sub || 'physics', chap: x.chap || '', q: String(x.q), opts: x.opts.map(String), ans: ans });
      added++;
    });
    saveTs(d);
    alert(added + ' sawal import ho gaye.');
    renderTestHome();
  };

  AF.tsStart = function () {
    var sub = $('ts-sub').value, chap = $('ts-chap').value;
    var dur = Math.max(5, parseInt($('ts-dur').value, 10) || 30);
    var pool = tsData().bank.filter(function (q) { return q.sub === sub && (!chap || q.chap === chap); });
    if (!pool.length) return alert('Is chapter/subject ke liye sawal bank me nahi hain. Pehle sawal add ya import karo.');
    var qs = pool.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 25);
    var type = $('ts-type') ? $('ts-type').value : 'Practice questions';
    var title = type + ' · ' + (SUBS.filter(function (s) { return s[0] === sub; })[0] || [0, sub])[1] + (chap ? ' · ' + chap : ' · Full');
    ts.run = { title: title, qs: qs, cur: 0, ans: {}, rev: {}, endAt: Date.now() + dur * 60000, started: Date.now() };
    renderTsRun();
    stopTimer();
    ts.timer = setInterval(tickTimer, 1000);
  };

  function stopTimer() { if (ts.timer) { clearInterval(ts.timer); ts.timer = null; } }
  function tickTimer() {
    if (!ts.run) return stopTimer();
    var left = Math.max(0, Math.round((ts.run.endAt - Date.now()) / 1000));
    var el = $('ts-clock');
    if (el) el.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    if (left <= 0) AF.tsSubmit(true);
  }

  function renderTsRun() {
    var body = $('af-test-body');
    var r = ts.run; if (!r || !body) return;
    var q = r.qs[r.cur];
    var pal = r.qs.map(function (x, i) {
      var cls = r.rev[i] ? 'rev' : (r.ans[i] != null ? 'done' : (i < r.cur ? 'skip' : ''));
      return '<button class="af-pal ' + cls + (i === r.cur ? ' cur' : '') + '" onclick="AF.tsGo(' + i + ')">' + (i + 1) + '</button>';
    }).join('');
    body.innerHTML =
      '<div class="af-topbar"><button class="af-x" onclick="AF.tsQuit()">✕</button>' +
        '<span class="af-title small">' + esc(r.title) + '</span>' +
        '<span class="af-pill" id="ts-clock">--:--</span></div>' +
      (r.pdfUrl ? '<iframe class="af-pdf" src="' + r.pdfUrl + '"></iframe>' : '') +
      '<div class="af-meta">Q ' + (r.cur + 1) + ' / ' + r.qs.length + ' · +' + TS_MARK + ' / −' + TS_NEG + '</div>' +
      '<div class="af-qbox left">' + esc(q.q) + '</div>' +
      q.opts.map(function (o, i) {
        return '<button class="af-opt' + (r.ans[r.cur] === i ? ' sel' : '') + '" onclick="AF.tsPick(' + i + ')"><b>' + letter(i) + '</b> ' + esc(o) + '</button>';
      }).join('') +
      '<div class="af-row-btns"><button class="af-ghost" onclick="AF.tsReview()">🔖 Review</button>' +
        '<button class="af-ghost" onclick="AF.tsClear()">Clear</button></div>' +
      '<div class="af-pal-grid">' + pal + '</div>' +
      '<div class="af-row-btns"><button class="af-ghost" onclick="AF.tsGo(' + (r.cur - 1) + ')">‹ Pichla</button>' +
        '<button class="af-ghost" onclick="AF.tsSubmit(false)">Submit</button>' +
        '<button class="af-btn" onclick="AF.tsGo(' + (r.cur + 1) + ')">Agla ›</button></div>';
    tickTimer();
  }

  AF.tsPick = function (i) { var r = ts.run; if (!r) return; r.ans[r.cur] = i; renderTsRun(); };
  AF.tsClear = function () { var r = ts.run; if (!r) return; delete r.ans[r.cur]; renderTsRun(); };
  AF.tsReview = function () { var r = ts.run; if (!r) return; r.rev[r.cur] = !r.rev[r.cur]; renderTsRun(); };
  AF.tsGo = function (i) { var r = ts.run; if (!r || i < 0 || i >= r.qs.length) return; r.cur = i; renderTsRun(); };
  AF.tsQuit = function () {
    if (!ts.run) return renderTestHome();
    if (confirm('Test chhod dein? Ye test save nahi hoga.')) { endRun(); renderTestHome(); }
  };

  AF.tsSubmit = function (auto) {
    var r = ts.run; if (!r) return;
    if (!auto && !confirm('Test submit karein?')) return;
    stopTimer();
    if (r.pdfUrl) URL.revokeObjectURL(r.pdfUrl);
    var correct = 0, wrong = 0, wrongList = [];
    r.qs.forEach(function (q, i) {
      if (r.ans[i] == null) return;
      if (r.ans[i] === q.ans) correct++;
      else { wrong++; wrongList.push({ q: q, picked: r.ans[i] }); }
    });
    var attempted = correct + wrong;
    var score = correct * TS_MARK - wrong * TS_NEG;
    var max = r.qs.length * TS_MARK;
    var acc = attempted ? Math.round(correct / attempted * 100) : 0;
    var hist = read('arjunaHUD_testHistory', []);
    hist.unshift({ title: 'Test Series: ' + r.title, date: new Date().toLocaleDateString(), score: score, totalMarks: max, accuracy: acc + '%', xpEarned: Math.max(0, Math.round(score / 2)) });
    write('arjunaHUD_testHistory', hist);
    xp(Math.max(0, Math.round(score / 2)));
    ts.result = { r: r, correct: correct, wrong: wrong, attempted: attempted, score: score, max: max, acc: acc, wrongList: wrongList };
    ts.run = null;
    renderTsResult();
  };

  function renderTsResult() {
    var body = $('af-test-body'); var x = ts.result; if (!body || !x) return;
    var rows = x.wrongList.map(function (w) {
      return '<div class="af-wrong"><div>' + esc(w.q.q) + '</div>' +
        '<small>Tumhara: ' + letter(w.picked) + ' · Sahi: <b>' + letter(w.q.ans) + '</b>' + (w.q.opts[w.q.ans] !== letter(w.q.ans) ? ' ' + esc(w.q.opts[w.q.ans]) : '') + '</small></div>';
    }).join('') || '<div class="af-note">Koi galat sawal nahi. Shabash!</div>';
    body.innerHTML =
      '<div class="af-card af-result">' +
        '<div class="af-section-label">Result · ' + esc(x.r.title) + '</div>' +
        '<div class="af-big">' + x.score + ' <small>/ ' + x.max + '</small></div>' +
        '<div class="af-grid3">' +
          '<div><b>' + x.acc + '%</b><span>accuracy</span></div>' +
          '<div><b>' + x.correct + '</b><span>sahi</span></div>' +
          '<div><b>' + x.wrong + '</b><span>galat</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="af-card"><div class="af-section-label">Galat sawal</div>' + rows + '</div>' +
      (x.wrongList.length ? '<button class="af-btn" onclick="AF.tsToBook()">Galti Book me daalo (' + x.wrongList.length + ')</button>' : '') +
      '<button class="af-ghost wide" onclick="AF.tsHome()">Test Series home</button>';
  }

  AF.tsToBook = function () {
    var x = ts.result; if (!x) return;
    var book = read('arjunaHUD_errorbook', []);
    x.wrongList.forEach(function (w, i) {
      book.unshift({
        id: Date.now() + i, sub: String(w.q.sub || '').toUpperCase(), chap: w.q.chap || 'Test Series',
        desc: w.q.q + ' | Sahi: ' + letter(w.q.ans) + ' ' + w.q.opts[w.q.ans],
        level: 'JEE Main', image: null, resolved: false
      });
    });
    write('arjunaHUD_errorbook', book);
    alert(x.wrongList.length + ' galti Galti Book me save ho gayi.');
  };
  AF.tsHome = function () { ts.result = null; renderTestHome(); };

  // =========================================================
  // MOUNT (ui2 "Aur" screen se call hota hai)
  // =========================================================
  window.afMount = function (scr) {
    if (scr === 'calc') {
      if (caState) renderCalcQ(); else renderCalcHome();
    } else if (scr === 'autopilot') {
      renderAuto();
    } else if (scr === 'qbank') {
      if (window.QB && window.QB.render) window.QB.render();
    } else if (scr === 'report') {
      if (window.WR && window.WR.render) window.WR.render();
    } else if (scr === 'exam') {
      if (window.EM && window.EM.render) window.EM.render();
    } else if (scr === 'doubt') {
      if (window.DS && window.DS.render) window.DS.render();
    } else if (scr === 'revision') {
      if (window.RV && window.RV.render) window.RV.render();
    } else if (scr === 'focuslock') {
      if (window.FL && window.FL.render) window.FL.render();
    } else if (scr === 'testseries') {
      if (ts.run) renderTsRun();
      else if (ts.result) renderTsResult();
      else renderTestHome();
    }
  };
})();
