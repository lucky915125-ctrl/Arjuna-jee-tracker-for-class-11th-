/* ARJUNA – Weekly Report (image + WhatsApp) aur Exam Mode (exam ke paas ka plan). */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function stats() {
    var st = window.arjunaStats; var hours = 0, q = 0;
    if (st) { q = st.totals().q; hours = Math.round(st.hoursWeek().reduce(function (a, b) { return a + b; }, 0) * 10) / 10; }
    return { hours: hours, questions: q };
  }
  function weekTests() {
    var h = read('arjunaHUD_testHistory', []), since = Date.now() - 7 * 864e5;
    return h.filter(function (t) { var d = new Date(t.date); return !isNaN(d) && d.getTime() >= since; });
  }
  function testAvg() {
    var h = read('arjunaHUD_testHistory', []);
    if (!h.length) return 0;
    return Math.round(h.reduce(function (a, t) { return a + (parseFloat(t.accuracy) || 0); }, 0) / h.length);
  }
  function calcSign() {
    var d = read('arjunaHUD_calcarena', null); if (!d || !d.total || !d.total.sign) return null;
    return Math.round((d.wrong.sign || 0) / d.total.sign * 100);
  }
  function weakSubject() {
    var backlog = read('arjunaHUD_backlog', []), errors = read('arjunaHUD_errorbook', []);
    var names = { physics: 'Physics', chemistry: 'Chemistry', maths: 'Maths' }, best = null, score = -1;
    Object.keys(names).forEach(function (k) {
      var s = backlog.filter(function (b) { return String(b.sub).toLowerCase() === k && b.status !== 'done'; }).length * 2 +
              errors.filter(function (e) { return String(e.sub).toLowerCase() === k && !e.resolved; }).length;
      if (s > score) { score = s; best = names[k]; }
    });
    return score > 0 ? best : null;
  }
  function name() { return localStorage.getItem('arjunaStudentName') || 'Arjuna'; }
  function prefs() { return read('arjunaReportPrefs', { hours: true, tests: true, weak: true }); }

  // ---------- WEEKLY REPORT ----------
  var WR = window.WR = window.WR || {};
  function reportText() {
    var s = stats(), p = prefs(), lines = ['Arjuna JEE — is hafte ka report', 'Naam: ' + name()];
    if (p.hours) lines.push('Padhai: ' + s.hours + ' ghante');
    lines.push('Sawal: ' + s.questions);
    if (p.tests) lines.push('Test average: ' + testAvg() + '%');
    var sg = calcSign(); if (sg !== null) lines.push('Sign galti: ' + sg + '%');
    if (p.weak && weakSubject()) lines.push('Dhyan do: ' + weakSubject());
    return lines.join('\n');
  }
  WR.render = function () {
    var b = $('wr-body'); if (!b) return;
    var s = stats(), p = prefs(), wk = weekTests().length, sg = calcSign(), ws = weakSubject();
    b.innerHTML =
      '<div class="wr-top"><div><h1>Weekly Report</h1><div class="wr-sub">Ghar walon ko bhejne ke liye</div></div><span class="wr-ico">📤</span></div>' +
      '<div class="wr-card"><div class="wr-lbl">Arjuna JEE · is hafte</div><div class="wr-name">' + esc(name()) + '</div><div class="wr-sub">Is hafte ka report</div>' +
        '<div class="wr-grid">' +
          '<div>' + (p.hours ? '<b class="g">' + s.hours + 'h</b>' : '<b>—</b>') + '<span>Padhai</span></div>' +
          '<div><b>' + s.questions + '</b><span>Sawal</span></div>' +
          '<div>' + (p.tests ? '<b class="g">' + testAvg() + '%</b>' : '<b>—</b>') + '<span>Test average</span></div>' +
          '<div><b>' + wk + '</b><span>Tests is hafte</span></div>' +
        '</div>' +
        '<div class="wr-ins">' +
          (sg !== null ? '<div><span class="g">✓ Sudhaar:</span> Sign galti ' + sg + '%</div>' : '') +
          (p.weak && ws ? '<div><span class="y">● Dhyan do:</span> ' + esc(ws) + '</div>' : '') +
        '</div></div>' +
      '<div class="wr-lbl2">Tum chuno kya dikhana hai</div>' +
      '<label class="wr-tg"><span>Padhai ke ghante</span><input type="checkbox" data-wr="hours"' + (p.hours ? ' checked' : '') + '></label>' +
      '<label class="wr-tg"><span>Test marks</span><input type="checkbox" data-wr="tests"' + (p.tests ? ' checked' : '') + '></label>' +
      '<label class="wr-tg"><span>Kamzori (weak subject)</span><input type="checkbox" data-wr="weak"' + (p.weak ? ' checked' : '') + '></label>' +
      '<button class="wr-btn" data-wr="wa">WhatsApp pe bhejo</button>' +
      '<button class="wr-ghost" data-wr="img">Image save karo</button>' +
      '<div class="wr-note">Test marks chhupa bhi sakte ho. Jo checkbox band hoga wo report me nahi jayega.</div>';
    b.onclick = function (e) {
      var t = e.target.closest('[data-wr]'); if (!t) return;
      var a = t.getAttribute('data-wr');
      if (a === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(reportText()), '_blank');
      else if (a === 'img') WR.save();
    };
    b.onchange = function (e) {
      var t = e.target; if (!t.getAttribute || !t.getAttribute('data-wr')) return;
      var pr = prefs(); pr[t.getAttribute('data-wr')] = t.checked; localStorage.setItem('arjunaReportPrefs', JSON.stringify(pr)); WR.render();
    };
  };
  WR.save = function () {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    var g = c.getContext('2d'), s = stats(), p = prefs();
    var bg = g.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, '#0b1a36'); bg.addColorStop(1, '#050812');
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
    g.fillStyle = '#34e3b0'; g.font = '600 34px sans-serif'; g.fillText('ARJUNA JEE · IS HAFTE KA REPORT', 80, 150);
    g.fillStyle = '#ffffff'; g.font = '900 96px sans-serif'; g.fillText(name(), 80, 270);
    var cells = [
      [p.hours ? s.hours + 'h' : '—', 'Padhai', '#34e3b0'],
      [String(s.questions), 'Sawal', '#ffffff'],
      [p.tests ? testAvg() + '%' : '—', 'Test average', '#34e3b0'],
      [String(weekTests().length), 'Tests is hafte', '#ffffff']
    ];
    cells.forEach(function (cl, i) {
      var x = 80 + (i % 2) * 470, y = 340 + Math.floor(i / 2) * 230;
      g.fillStyle = '#131c33'; g.fillRect(x, y, 430, 190);
      g.fillStyle = cl[2]; g.font = '900 80px sans-serif'; g.fillText(cl[0], x + 36, y + 110);
      g.fillStyle = '#8a94ab'; g.font = '600 30px sans-serif'; g.fillText(cl[1], x + 36, y + 160);
    });
    var yy = 850; g.font = '600 40px sans-serif';
    var sg = calcSign(); if (sg !== null) { g.fillStyle = '#34e3b0'; g.fillText('✓ Sign galti: ' + sg + '%', 80, yy); yy += 70; }
    if (p.weak && weakSubject()) { g.fillStyle = '#ffc857'; g.fillText('● Dhyan do: ' + weakSubject(), 80, yy); }
    g.fillStyle = '#5b6780'; g.font = '500 28px sans-serif'; g.fillText('Arjuna JEE · padho, galti sudharo, topper bano', 80, 1280);
    c.toBlob(function (blob) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'arjuna-weekly-report.png'; a.click();
    });
  };

  // ---------- EXAM MODE ----------
  var EM = window.EM = window.EM || {};
  var EXAM_KEY = 'arjunaAutopilotExam', PHASE_KEY = 'arjunaExamPhase';
  var PH = {
    seekho: { label: 'Seekho', text: 'Naye chapter padho, lecture aur basic DPP.' },
    practice: { label: 'Practice', text: 'Naye chapter band. Ab sirf test, PYQ aur galti sudharna.' },
    revise: { label: 'Revise', text: 'Sirf revision, galti book aur chhote tests.' }
  };
  function daysLeft() {
    var d = localStorage.getItem(EXAM_KEY); if (!d) return null;
    return Math.ceil((new Date(d) - new Date()) / 864e5);
  }
  function autoPhase(days) { if (days === null) return 'practice'; if (days > 60) return 'seekho'; if (days > 20) return 'practice'; return 'revise'; }
  EM.render = function () {
    var b = $('em-body'); if (!b) return;
    var days = daysLeft(), phase = localStorage.getItem(PHASE_KEY) || autoPhase(days);
    var tests = weekTests(), fullMock = tests.filter(function (t) { return /full/i.test(t.title); }).length;
    var calcWeek = (read('arjunaHUD_calcarena', { rounds: [] }).rounds || []).length;
    var chapTests = tests.length - fullMock;
    var hist = read('arjunaHUD_testHistory', []);
    var pct = days === null ? 0 : Math.max(0, Math.min(100, Math.round((1 - days / 120) * 100)));
    b.innerHTML =
      '<div class="em-top"><div><h1>Exam Mode</h1><div class="em-sub">' + (days === null ? 'Exam ki date set karo' : 'JEE Main · ' + days + ' din baaki') + '</div></div><span class="em-ico">⏳</span></div>' +
      '<div class="em-date"><span>Exam date</span><input type="date" id="em-date" value="' + esc(localStorage.getItem(EXAM_KEY) || '') + '"></div>' +
      '<div class="em-tabs">' + Object.keys(PH).map(function (k) { return '<button class="em-tab' + (phase === k ? ' on' : '') + '" data-em="phase" data-v="' + k + '">' + PH[k].label + '</button>'; }).join('') + '</div>' +
      '<div class="em-card"><div class="em-lbl">Abhi: ' + PH[phase].label + ' phase</div><div class="em-txt">' + PH[phase].text + '</div>' +
        '<div class="em-bar"><i style="width:' + pct + '%"></i></div><div class="em-small">Exam ke hisaab se ' + pct + '% safar poora</div></div>' +
      '<div class="em-lbl2">Is hafte ka target</div>' +
      tgt('📘 Chapter test', Math.min(chapTests, 3), 3) +
      tgt('🏁 1 full mock', Math.min(fullMock, 1), 1) +
      tgt('⚡ Calc Arena roz', Math.min(calcWeek, 7), 7) +
      (days !== null && days <= 7 ? '<div class="em-warn">🧘 <b>Aakhri hafte me</b> naya kuch nahi. Sirf revision, neend aur halka plan.</div>' : '') +
      '<div class="em-small" style="margin-top:12px">Test history: ' + hist.length + ' tests</div>';
    b.onclick = function (e) {
      var t = e.target.closest('[data-em]'); if (!t) return;
      if (t.getAttribute('data-em') === 'phase') { localStorage.setItem(PHASE_KEY, t.getAttribute('data-v')); EM.render(); }
    };
    var di = $('em-date');
    if (di) di.onchange = function () { if (di.value) localStorage.setItem(EXAM_KEY, di.value); else localStorage.removeItem(EXAM_KEY); EM.render(); };
  };
  function tgt(label, v, max) {
    return '<div class="em-tg"><div><span>' + label + '</span><b>' + v + '/' + max + '</b></div><div class="em-bar"><i style="width:' + Math.round(v / max * 100) + '%"></i></div></div>';
  }
})();
