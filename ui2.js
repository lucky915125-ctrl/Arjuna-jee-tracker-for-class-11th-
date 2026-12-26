/* ARJUNA UI v2: 10 screens, purane data (localStorage + app.js functions) par chalte hain. */
(function () {
  'use strict';
  var SUBS = ['physics', 'chemistry', 'maths'], SC = { physics: 'P', chemistry: 'C', maths: 'M' };
  var NAME = { physics: 'Physics', chemistry: 'Chemistry', maths: 'Maths' };
  var JEE = new Date('2028-01-24T00:00:00');
  var LVL = window.LVL_XP || 5000;
  var S = { scr: 'home', planSub: null, blF: 'ALL', ci: 0, flip: false, range: 'aaj', sub: 'physics', cs: 'physics', cx: 0, ctab: 'all', sheet: null, chat: [], timer: null, tleft: 1500, splash: false };
  var root;

  function J(k, f) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch (e) { return f; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ds(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ds(new Date()); }
  function tomorrow() { var d = new Date(); d.setDate(d.getDate() + 1); return ds(d); }
  function sd() { try { return syllabusData; } catch (e) { return { physics: [], chemistry: [], maths: [] }; } }
  function prog() { try { return userProgress; } catch (e) { return J('arjunaHUD_prog_v4', {}); } }
  function mastery(s, i) { try { return Math.round(calculateChapterMastery(s, i)) || 0; } catch (e) { return 0; } }
  function gam() { return J('arjunaHUD_gamification', { xp: 0, streak: 0 }); }
  function nm() { return (localStorage.getItem('arjunaStudentName') || 'Student').trim(); }
  function ring(p, size, w, col, inner) {
    var r = (size - w) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, p)) / 100 * c;
    return '<div class="ring" style="width:' + size + 'px;height:' + size + 'px"><svg width="' + size + '" height="' + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="' + w + '"/>' + (v > 0 ? '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + v + ' ' + c + '"/>' : '') + '</svg><div class="in">' + (inner || '') + '</div></div>';
  }
  /* ---- data ---- */
  function tasksOn(d) {
    var old = localStorage.getItem('arjuna_selected_date');
    try { localStorage.setItem('arjuna_selected_date', d); return window.getTodoList ? window.getTodoList() : J('arjuna_tasks_' + d, []); }
    finally { if (old === null) localStorage.removeItem('arjuna_selected_date'); else localStorage.setItem('arjuna_selected_date', old); }
  }
  function saveTasks(d, list) {
    var old = localStorage.getItem('arjuna_selected_date');
    try { localStorage.setItem('arjuna_selected_date', d); window.saveTodoList(list); }
    finally { if (old === null) localStorage.removeItem('arjuna_selected_date'); else localStorage.setItem('arjuna_selected_date', old); }
    try { syncGlobal(); } catch (e) {}
  }
  function isDone(t) { return !!(t.completed || (t.ldn && t.ldn.l && t.ldn.d && t.ldn.n)); }
  function tsub(t) { return String(t.sub || '').toLowerCase(); }
  function xp(n) { try { addXP(n); } catch (e) { var g = gam(); g.xp = (g.xp || 0) + n; localStorage.setItem('arjunaHUD_gamification', JSON.stringify(g)); } }
  function backlog() { return J('arjunaHUD_backlog', []); }
  function saveBacklog(a) { localStorage.setItem('arjunaHUD_backlog', JSON.stringify(a)); try { backlogData = a; } catch (e) {} }
  function totals() {
    var p = prog(), q = 0, l = 0;
    Object.keys(p).forEach(function (k) { q += +p[k].questionsDone || 0; l += +p[k].doneLec || 0; });
    return { q: q, l: l };
  }
  /* Is hafte ke questions: har Monday naya hisaab. Jab tak is hafte koi question nahi joda, 0 dikhega. */
  function weekQ() {
    var q = totals().q, mon = weekOf(today(), 0)[0], w = J('arjuna_q_week', null);
    if (!w || w.week !== mon || typeof w.base !== 'number') { w = { week: mon, base: q }; localStorage.setItem('arjuna_q_week', JSON.stringify(w)); }
    if (q < w.base) { w.base = q; localStorage.setItem('arjuna_q_week', JSON.stringify(w)); }
    return q - w.base;
  }
  function subPct(s) {
    var n = sd()[s] || [], t = 0; if (!n.length) return 0;
    n.forEach(function (c, i) { t += mastery(s, i); }); return Math.round(t / n.length);
  }
  function nextChap(s) {
    var n = sd()[s] || [];
    for (var i = 0; i < n.length; i++) if (mastery(s, i) < 100) return i;
    return 0;
  }
  function hoursWeek() {
    var h = J('arjunaHUD_studyHours', {}), o = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    try { var wk = weekOf(today(), 0); return wk.map(function (d, i) { var m = 0; tasksOn(d).forEach(function (t) { if (isDone(t)) m += dur(t); }); var fl = J('arjuna_focus_log', {}); return Math.round(Math.max(m / 60, +h[o[i]] || 0, (+fl[d] || 0) / 60) * 10) / 10; }); } catch (e) { return o.map(function (k) { return +h[k] || 0; }); }
  }
  function t12(t) {
    var m = /(\d{1,2}):(\d{2})/.exec(t || ''); if (!m) return '';
    var h = +m[1], ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + m[2] + ' ' + ap;
  }
  var IC = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    plan: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
    cards: '<rect x="3" y="7" width="13" height="13" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-3"/>',
    rank: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a3 3 0 0 0 4 3M16 6h4v2a3 3 0 0 1-4 3M12 13v4M8 20h8M10 17h4"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
  };
  var NAV = [['home', 'Home'], ['plan', 'Plan'], ['cards', 'Cards'], ['rank', 'Rank'], ['me', 'Profile']];
  var NAVMAP = { home: 'home', plan: 'plan', backlog: 'plan', cards: 'cards', rank: 'rank', me: 'me', progress: 'home', chapter: 'home', ai: 'home', focus: 'home', practice: 'home', more: 'me', lofi: 'me', errors: 'me', revision: 'me', tests: 'me', formulas: 'me', settings: 'me' };
  function nav() {
    return '<nav>' + NAV.map(function (n) {
      var scr = { home: 'home', plan: 'plan', cards: 'cards', rank: 'rank', me: 'me' }[n[0]];
      var on = NAVMAP[S.scr] === n[0];
      return '<button data-a="go" data-v="' + scr + '" class="' + (on ? 'on' : '') + '" aria-label="' + n[1] + '"><svg viewBox="0 0 24 24">' + IC[n[0]] + '</svg>' + (on ? '<span>' + n[1] + '</span>' : '') + '</button>';
    }).join('') + '</nav>';
  }

  /* ---- screens ---- */
  function splash() {
    var F = [['PV = nRT', 6, 8, '#a8284a'], ['F = ma', 40, 14, '#2559c4'], ['E = mc²', 64, 9, '#c0344f'], ['V = IR', 68, 21, '#8e98c0'], ['λ = h/p', 8, 17, '#2559c4'], ['ΔG = ΔH − TΔS', 12, 27, '#2559c4'], ['pH', 76, 30, '#c0344f'], ['KE = ½mv²', 44, 24, '#8e98c0'], ['v = u + at', 10, 84, '#2559c4'], ['sin²θ + cos²θ = 1', 36, 88, '#a8284a'], ['a² + b² = c²', 62, 79, '#8e98c0']];
    return '<div class="splash" data-a="splash">' + F.map(function (f) { return '<span class="fm" style="left:' + f[1] + '%;top:' + f[2] + '%;color:' + f[3] + '">' + f[0] + '</span>'; }).join('') +
      '<svg class="logo" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b78f5"/><stop offset="1" stop-color="#f0405e"/></linearGradient></defs><circle cx="256" cy="256" r="214" fill="#0b1636" stroke="url(#g)" stroke-width="28"/><circle cx="256" cy="256" r="124" fill="none" stroke="#b02a4a" stroke-width="8"/><circle cx="256" cy="256" r="90" fill="none" stroke="#d9a441" stroke-width="7"/><path d="M256 120L350 372H308L256 232L204 372H162Z" fill="#fff"/><circle cx="256" cy="330" r="24" fill="#ffc247"/></svg>' +
      '<div class="nm">ARJUNA</div><div class="tg">Aim only for IIT. From formulas to topper.</div><div class="tp">Tap to continue</div></div>';
  }
  function greet() { var h = new Date().getHours(); return h < 5 ? 'Night owl' : h < 12 ? 'Suprabhat' : h < 17 ? 'Namaste' : h < 21 ? 'Shubh sandhya' : 'Shubh raatri'; }
  function home() {
    var g = gam(), tk = tasksOn(today()), dn = tk.filter(isDone).length, left = tk.length - dn, pct = tk.length ? Math.round(dn / tk.length * 100) : 0;
    var days = Math.max(0, Math.ceil((JEE - new Date()) / 864e5)), t = totals(), wk = hoursWeek(), mx = Math.max.apply(null, wk.concat([1]));
    var nxt = tk.filter(function (x) { return !isDone(x); })[0];
    var mission = tk.length ? (left ? left + ' tasks left, ' + dn + ' done' : 'All of today\'s tasks are done') : 'Today\'s plan is empty';
    var squad = SUBS.map(function (s) {
      var i = nextChap(s), c = (sd()[s] || [])[i], p = subPct(s);
      return '<button class="sq ' + SC[s] + '" data-a="chap" data-s="' + s + '" data-i="' + i + '"><b>' + NAME[s] + '</b><span class="pc ' + SC[s] + '">' + p + '%</span><div class="bar"><i class="bg' + SC[s] + '" style="width:' + p + '%"></i></div><small>' + esc(c ? c.name : '-') + '</small></button>';
    }).join('');
    var Q = [['focus', '⏱️', 'Focus'], ['lofi', '🎧', 'Lo-fi'], ['more', '⋯', 'Aur']];
    return '<div class="hello"><div class="av">' + esc(nm().charAt(0).toUpperCase()) + '</div><div class="sp"><span>' + greet() + '</span><b>' + esc(nm().split(' ')[0]) + '</b></div>' + (window.arjunaNotif ? window.arjunaNotif.bell() : '') + '<button class="chip xp" data-a="go" data-v="rewards">🏹 ' + R.coins + '</button><button class="chip st" data-a="go" data-v="progress">🔥 ' + streakN() + '</button></div>' +
      '<div class="card hero2"><div class="glow"></div><div class="hl"><div class="lbl">Today\'s mission</div><h2>' + mission + '</h2><button class="btn" data-a="go" data-v="plan">View plan →</button><div class="jee">🎯 JEE Main 2028 · <b>' + days + '</b> din left</div></div>' + ring(pct, 118, 12, '#2f7bff', '<b>' + dn + '/' + tk.length + '</b><small>aaj</small>') + '</div>' +
      (nxt ? '<button class="card nextup" data-a="go" data-v="plan"><span class="dot ' + SC[tsub(nxt)] + '"></span><div><span class="lbl">Next task</span><b>' + esc(nxt.chap || nxt.text) + '</b></div><span class="tm">' + (nxt.time ? t12(String(nxt.time).split('-')[0]) : '→') + '</span></button>' : '') +
      questStrip() + '<div class="qa">' + Q.map(function (q) { return '<button data-a="go" data-v="' + q[0] + '"><span>' + q[1] + '</span>' + q[2] + '</button>'; }).join('') + '</div>' +
      '<div class="two"><button class="card" style="text-align:left;color:inherit" data-a="go" data-v="practice"><div class="lbl">Hafte ke Qs</div><div class="big">' + weekQ() + '</div><div class="bars">' + wk.slice(0, 6).map(function (h) { return '<i style="height:' + Math.max(12, h / mx * 100) + '%"></i>'; }).join('') + '</div></button><button class="card" style="text-align:left;color:inherit" data-a="go" data-v="progress"><div class="lbl">Is hafte</div><div class="big">' + (Math.round(wk.reduce(function (a, b) { return a + b; }, 0) * 10) / 10) + '<small style="font-size:16px"> h</small></div><div class="bars">' + wk.slice(0, 6).map(function (h) { return '<i style="height:' + Math.max(12, h / mx * 100) + '%"></i>'; }).join('') + '</div></button></div>' +
      '<h3>Study squad</h3><div class="squad">' + squad + '</div>';
  }
  function plan() {
    var d = today(), tk = tasksOn(d), dn = tk.filter(isDone).length;
    var sel = S.planSub || (SUBS.filter(function (s) { return tk.some(function (t) { return tsub(t) === s && !isDone(t); }); })[0] || 'physics');
    var tiles = SUBS.map(function (s) {
      var a = tk.filter(function (t) { return tsub(t) === s; }), b = a.filter(isDone).length;
      return '<button class="subt' + (sel === s ? ' on' : '') + '" data-a="psub" data-v="' + s + '">' + ring(a.length ? b / a.length * 100 : 0, 56, 7, s === 'physics' ? '#ff3b54' : s === 'chemistry' ? '#2f7bff' : '#ffc247', '') + NAME[s] + '<small>' + b + '/' + a.length + '</small></button>';
    }).join('');
    var list = tk.filter(function (t) { return tsub(t) === sel; });
    var cur = list.filter(function (t) { return !isDone(t); })[0] || list[0];
    var card = emp('🗓️', tk.length ? NAME[sel] + ' has no tasks' : 'Today\'s plan is empty', 'Tap + below to add a task.', '＋ Add task', 'sheet', 'task');
    if (cur) {
      var l = cur.ldn || { l: false, d: false, n: false }, st = (l.l ? 1 : 0) + (l.d ? 1 : 0) + (l.n ? 1 : 0), fin = isDone(cur);
      card = '<div class="stack"><div class="tcard">' + (fin ? '<div class="stamp">POORA</div>' : '') + '<div class="meta">' + esc(cur.category || 'Task') + (cur.time ? ' · ' + t12(String(cur.time).split('-')[0]) : '') + '</div><h2>' + esc(cur.chap || String(cur.text || '').replace(/^\[[^\]]*\]\s*/, '')) + '</h2><span class="tag">' + NAME[sel] + '</span><div class="ldn">' + ['l', 'd', 'n'].map(function (k) { return '<button class="' + (l[k] ? 'd' : '') + '" data-a="ldn" data-id="' + cur.id + '" data-k="' + k + '">' + k.toUpperCase() + '</button>'; }).join('') + '</div><div class="bar"><i style="width:' + st / 3 * 100 + '%"></i></div><div class="meta" style="margin-top:8px">' + st + ' / 3 steps · +20 XP</div></div></div>' +
        '<div class="acts"><button class="pill g" data-a="later" data-id="' + cur.id + '">← Baad me</button><button class="pill r" data-a="poora" data-id="' + cur.id + '">Done →</button></div>';
    }
    var rest = list.filter(function (t) { return !cur || t.id !== cur.id; });
    return '<div class="top"><div><h1>Today\'s Plan</h1><div class="sub">' + new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + '</div></div><span class="chip">' + dn + ' / ' + tk.length + ' done</span></div><div class="subs">' + tiles + '</div>' + card +
      (rest.length ? '<div class="tl">' + rest.map(function (t) { return '<button data-a="pick" data-id="' + t.id + '"><span>' + esc(t.chap || t.text) + '</span><span class="' + (isDone(t) ? 'dn' : '') + '">' + (isDone(t) ? '✓' : '') + '</span></button>'; }).join('') + '</div>' : '') +
      '<div style="margin-top:20px"><button class="pill" data-a="go" data-v="backlog">View Backlog Clear</button></div><button class="fab" data-a="sheet" data-v="task" aria-label="Kaam jodo">+</button>';
  }
  function backlogScr() {
    var all = backlog(), pend = all.filter(function (b) { return b.status !== 'done'; }), pc = all.length ? Math.round((all.length - pend.length) / all.length * 100) : 0;
    var list = pend.filter(function (b) { return S.blF === 'ALL' || String(b.sub).toUpperCase() === S.blF; });
    var chips = ['ALL', 'PHYSICS', 'CHEMISTRY', 'MATHS'].map(function (f) { return '<button class="chip' + (S.blF === f ? ' on' : '') + '" data-a="blf" data-v="' + f + '">' + (f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()) + '</button>'; }).join('');
    var cards = list.map(function (b) {
      var s = String(b.sub).toLowerCase(), c = SC[s] || 'C', n = (b.lecDone ? 1 : 0) + (b.notesDone ? 1 : 0) + (b.dppDone ? 1 : 0);
      return '<div class="card bc ' + c + '"><button class="plus" data-a="aaj" data-id="' + b.id + '">+ Today</button><h4>' + esc(b.chap) + '</h4><p>' + esc(NAME[s] || b.sub) + ' · ' + esc(String(b.task || '').replace(/\s*\(Qty:.*\)/, '')) + '</p><div class="bar"><i class="bg' + c + '" style="width:' + n / 3 * 100 + '%"></i></div><div class="mini">' + [['l', 'lecDone'], ['n', 'notesDone'], ['d', 'dppDone']].map(function (k) { return '<button class="' + (b[k[1]] ? 'd' : '') + '" data-a="bst" data-id="' + b.id + '" data-k="' + k[1] + '">' + k[0].toUpperCase() + '</button>'; }).join('') + '<span>Qty ' + (b.count || 1) + '</span></div><button class="btn" style="padding:12px 24px;font-size:15px" data-a="bdone" data-id="' + b.id + '">Mark complete</button></div>';
    }).join('') || emp('🎉', 'No backlog', 'Well done! All clear.', '＋ Add backlog', 'sheet', 'backlog');
    return '<div class="top"><div><h1>Backlog Clear</h1><div class="sub">One by one, clear it</div></div></div><div class="card bk"><div class="n">' + pend.length + '</div><div><h3>Items left</h3><div class="bar"><i style="width:' + pc + '%"></i></div><small>' + pc + '% clear</small></div></div><div class="chips">' + chips + '</div>' + cards + '<button class="fab" data-a="sheet" data-v="backlog" aria-label="Add backlog">+</button>';
  }
  function cards() {
    var all = []; try { all = getAllFormulasCombined(); } catch (e) {}
    if (!all.length) return '<div class="top"><div><h1>Flashcards</h1></div></div><div class="empty">No formula cards yet.</div>';
    if (S.ci >= all.length) S.ci = 0;
    var c = all[S.ci], p = Math.round((S.ci + 1) / all.length * 100);
    return '<div class="top"><div><h1>Flashcards</h1><div class="sub">Understand it, don\'t just memorize</div></div><span class="chip xp">⚡ +10 XP</span></div><div style="display:flex;justify-content:space-between;color:var(--sub);margin-bottom:8px"><span>Card ' + (S.ci + 1) + ' / ' + all.length + '</span><span>' + p + '%</span></div><div class="bar"><i style="width:' + p + '%"></i></div>' +
      '<button class="fc" data-a="flip"><span class="tagr ' + (SC[String(c.sub).toLowerCase()] || '') + '">' + esc(String(c.sub).toUpperCase()) + ' · ' + esc(c.chapter) + '</span>' + (S.flip ? '<div class="fm" style="font-size:20px;font-weight:600">' + esc(c.example) + '</div>' : '<small>Formula / concept</small><div class="fm">' + esc(c.formula) + '</div>') + '<small>Tap karke palto</small></button>' +
      '<div class="two2"><button class="btn ghost" data-a="fc" data-v="no">Forgot it</button><button class="btn" data-a="fc" data-v="yes">Yaad hai</button></div>';
  }
  function progress() {
    var t = totals(), wk = hoursWeek(), mx = Math.max.apply(null, wk.concat([1])), tot = wk.reduce(function (a, b) { return a + b; }, 0), D = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    var ps = SUBS.map(subPct), ov = Math.round((ps[0] + ps[1] + ps[2]) / 3), col = ['#ff3b54', '#2f7bff', '#ffc247'];
    var chs = (sd()[S.sub] || []).map(function (c, i) { return '<button data-a="chap" data-s="' + S.sub + '" data-i="' + i + '"><span>' + esc(c.name) + '</span><span class="' + SC[S.sub] + '">' + mastery(S.sub, i) + '%</span></button>'; }).join('');
    return '<div class="top"><div><h1>Progress</h1><div class="sub">Progress so far</div></div></div><div class="card" style="text-align:center"><div class="lbl">Syllabus complete</div><div style="display:flex;justify-content:center;margin-top:12px">' + ring(ov, 220, 22, '#2f7bff', '<b style="font-size:30px">' + ov + '%</b><small>overall</small>') + '</div><div class="c3">' + SUBS.map(function (s, i) { return '<div>' + ring(ps[i], 84, 9, col[i], '<b style="font-size:17px">' + ps[i] + '%</b>') + NAME[s] + '</div>'; }).join('') + '</div></div>' +
      '<div class="card" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">Is hafte ke ghante</h3><span class="tag2">' + (Math.round(tot * 10) / 10) + ' h</span></div><div class="wk">' + wk.map(function (h, i) { return '<div class="' + (h === mx && h > 0 ? 'mx' : '') + '"><i style="height:' + Math.max(8, h / mx * 100) + '%"></i>' + D[i] + '</div>'; }).join('') + '</div></div>' +
      '<div class="two" style="margin-top:14px"><div class="card"><div class="lbl">Questions</div><div class="big">' + t.q + '</div></div><div class="card"><div class="lbl">Lectures</div><div class="big">' + t.l + '</div></div></div>' +
      '<h3>Syllabus map</h3><div class="chips">' + SUBS.map(function (s) { return '<button class="chip' + (S.sub === s ? ' on' : '') + '" data-a="sub" data-v="' + s + '">' + NAME[s] + '</button>'; }).join('') + '</div><div class="chl">' + chs + '</div>';
  }
  function rank() {
    return '<div class="top"><div><h1>Leaderboard</h1></div></div><div class="ar-lb" id="ar2lb"><div class="empty">Leaderboard is loadingai…</div></div><div style="margin-top:14px;text-align:center"><button class="pill" data-a="open" data-v="old">Poora leaderboard open</button></div>';
  }
  function me() {
    var g = gam(), lv = lvl(g.xp || 0), bc = J('arjunaBatchConfig', {}), cnt = {}, k, i, d, mxd = 0, cells = '';
    for (i = 0; i < 98; i++) { d = new Date(); d.setDate(d.getDate() - (97 - i)); k = ds(d); var a = J('arjuna_tasks_' + k, []).filter(isDone).length; cells += '<i class="' + (a >= 3 ? 'l3' : a === 2 ? 'l2' : a === 1 ? 'l1' : '') + '"></i>'; }
    var t = totals(), tk = tasksOn(today());
    var items = (S.range === 'aaj' ? tk.filter(isDone).map(function (x) { return [x.chap || x.text, 'Done · +20 XP', '#2f7bff']; }) : S.range === 'hafta' ? backlog().filter(function (b) { return b.status === 'done'; }).map(function (b) { return [b.chap, 'Backlog clear', '#ff3b54']; }) : []).slice(0, 8);
    var rg = ['aaj', 'hafta', 'sab'].map(function (r) { return '<button class="chip' + (S.range === r ? ' on' : '') + '" data-a="rng" data-v="' + r + '">' + { aaj: 'Aaj', hafta: 'Hafta', sab: 'Sab' }[r] + '</button>'; }).join('');
    return '<div class="card sid"><div class="lbl">Arjuna JEE · Student ID</div><div class="row"><div class="av">' + esc(nm().charAt(0).toUpperCase()) + '</div><div><h2>' + esc(nm()) + '</h2><div class="sub">' + esc(bc.batchName || 'Arjuna JEE') + ' · Level ' + lv + '</div><span class="chip xp">' + (g.xp || 0) + ' XP</span><span class="chip st">🔥 ' + streakN() + '</span></div></div></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:baseline;margin:22px 0 4px"><h3 style="margin:0">Padhai ka record</h3><span class="sub">12 hafte</span></div><div class="hm">' + cells + '</div>' +
      '<div class="bdg"><div><div class="hx">🔥</div>' + (streakN() >= 7 ? '7 days' : '7 days ?') + '</div><div><div class="hx b ' + (t.q >= 500 ? '' : 'l') + '">✓</div>500 Qs</div><div><div class="hx b ' + (lv >= 5 ? '' : 'l') + '" style="' + (lv >= 5 ? 'background:linear-gradient(160deg,#5fd0ff,#2f7bff)' : '') + '">🏆</div>Level 5</div><div><div class="hx l">?</div>Lock</div></div>' +
      '<div class="chips">' + rg + '</div>' + (items.length ? items.map(function (x) { return '<div class="log"><i style="background:' + x[2] + '"></i><div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div></div>'; }).join('') : '<div class="empty">Nothing in this range yet.</div>') +
      '<div class="lrows"><button data-a="go" data-v="settings"><span>⚙️</span><b>Settings</b><i>›</i></button><button data-a="theme"><span>🎨</span><b>Theme badlo</b><i>›</i></button><button data-a="go" data-v="more"><span>⋯</span><b>More features</b><i>›</i></button><button data-a="logout" class="out"><span>🚪</span><b>Logout</b><i>›</i></button></div>';
  }
  function ai() {
    var q = ['Tell me today\'s plan', 'How much backlog is there?', 'Formula batao'];
    var showQ = !S.chat.length;
    return '<div class="top"><div><h1>Arjuna AI</h1></div></div><div class="orb"></div><div class="msgs">' + S.chat.map(function (m) { return '<div class="m ' + (m[0] === 'u' ? 'u' : '') + '">' + (m[2] ? '<img class="aim" src="' + m[2] + '" alt="">' : '') + esc(m[1]) + '</div>'; }).join('') + (S.aiBusy ? '<div class="m">AI is thinking…</div>' : '') + '</div>' +
      (showQ ? '<div class="qs" id="ar2qs">' + q.map(function (x) { return '<button data-a="ask" data-v="' + x + '">' + x + '</button>'; }).join('') + '</div>' : '') +
      (S.aiImg ? '<div class="aiprev"><img src="' + S.aiImg.url + '" alt=""><button data-a="aiclr" aria-label="Remove photo">✕</button></div>' : '') +
      '<div class="inp"><button class="att" data-a="aiatt" aria-label="Add photo">📎</button><input id="ar2q" placeholder="' + (S.aiImg ? 'Type a question about the photo (or just send)' : 'Ask Arjuna AI...') + '" autocomplete="off"><button data-a="send" aria-label="Bhejo">➤</button></div><input type="file" id="ar2img" accept="image/*" hidden>';
  }
  function chapter() {
    var c = (sd()[S.cs] || [])[S.cx]; if (!c) return '<div class="empty">Chapter not found.</div>';
    var key = S.cs + '_' + S.cx, d = prog()[key] || {}, bc = J('arjunaBatchConfig', {}), teacher = bc.teachers && bc.teachers[S.cs];
    var ST = [['theory', '1. Theory'], ['notes', '2. Notes'], ['shortNotes', '3. Short notes'], ['topic', '4. Topic Qs'], ['main', '5. Main Qs'], ['bridge', '6. Bridge'], ['adv', '7. Advanced'], ['pyq', '8. PYQ']];
    var fm = []; try { fm = getAllFormulasCombined().filter(function (f) { return f.chapter === c.name; }); } catch (e) {}
    var body = S.ctab === 'formulas' ? (fm.length ? fm.map(function (f) { return '<div class="card" style="margin-bottom:10px"><b>' + esc(f.formula) + '</b><div class="sub">' + esc(f.example) + '</div></div>'; }).join('') : '<div class="empty">No formulas for this chapter yet.</div>') :
      '<div class="card"><div class="sub" style="margin:0">Topics</div><div style="font-size:18px;margin-top:4px">' + esc(c.topics) + '</div><div class="sum"><div>Lectures<b>' + (d.doneLec || 0) + ' / ' + (d.totalLec || 10) + '</b></div><div>DPPs<b>' + (d.doneDpp || 0) + ' / ' + (d.totalDpp || 10) + '</b></div><div>Questions<b>' + (d.questionsDone || 0) + '</b></div></div></div><h3 style="margin-top:22px">8-stage checklist</h3><div class="stg">' + ST.map(function (s) { return '<button class="' + (d[s[0]] ? 'd' : '') + '" data-a="stage" data-v="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>';
    return '<div class="card chh"><button class="back" data-a="go" data-v="progress" aria-label="Wapas">‹</button><div class="t"><b>' + esc(c.name) + '</b><span class="s">' + esc(teacher && teacher !== 'TEACHER NAME' ? teacher : NAME[S.cs]) + '</span></div><span class="tag2">' + mastery(S.cs, S.cx) + '%</span></div><div class="chips">' + [['all', 'All Summary'], ['formulas', 'Formulas']].map(function (t) { return '<button class="chip' + (S.ctab === t[0] ? ' on' : '') + '" data-a="ctab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body;
  }
  function sheetOld() {
    if (S.sheet === 'task') {
      return '<div class="sheet" data-a="shx"><div class="box"><h3 style="margin:0">Add today\'s task</h3><select id="shSub" data-a="shsub">' + SUBS.map(function (s) { return '<option value="' + s + '">' + NAME[s] + '</option>'; }).join('') + '</select><select id="shChap">' + chOpts('physics') + '</select><select id="shCat"><option>Lecture</option><option>DPP</option><option>Notes</option><option>Revision</option></select><input id="shTime" type="time" value="18:00"><button class="btn" data-a="shsave" data-v="task">Add</button></div></div>';
    }
    if (S.sheet === 'backlog') {
      return '<div class="sheet" data-a="shx"><div class="box"><h3 style="margin:0">Add backlog</h3><select id="shSub" data-a="shsub">' + SUBS.map(function (s) { return '<option value="' + s + '">' + NAME[s] + '</option>'; }).join('') + '</select><select id="shChap">' + chOpts('physics') + '</select><input id="shTask" placeholder="What\'s left? (Lecture, DPP…)"><input id="shQty" type="number" min="1" value="1"><div class="lbl" style="margin:8px 0 4px">Ek item kitne minute ka?</div><div class="chips" style="margin:0">' + [30, 45, 60, 90, 120].map(function (m) { return '<button class="chip" data-a="shmin" data-v="' + m + '">' + m + 'm</button>'; }).join('') + '<button class="chip" data-a="shmin" data-v="custom">✎ Custom</button></div><input id="shMins" type="number" min="5" max="480" value="45" placeholder="Minutes"><button class="btn" data-a="shsave" data-v="backlog">Add</button></div></div>';
    }
    if (S.sheet === 'error') {
      return '<div class="sheet" data-a="shx"><div class="box"><h3 style="margin:0">Log a mistake</h3><select id="shSub" data-a="shsub">' + SUBS.map(function (s) { return '<option value="' + s + '">' + NAME[s] + '</option>'; }).join('') + '</select><select id="shChap">' + chOpts('physics') + '</select><select id="shLvl"><option>Easy</option><option selected>Moderate</option><option>Hard</option></select><textarea id="shDesc" placeholder="Kya galti hui? Question ya concept likho"></textarea><button class="btn" data-a="shsave" data-v="error">Save</button></div></div>';
    }
    if (S.sheet === 'test') {
      return '<div class="sheet" data-a="shx"><div class="box"><h3 style="margin:0">Add test</h3><input id="shTn" placeholder="Test name"><input id="shTs" type="number" placeholder="Tumhare marks"><input id="shTt" type="number" placeholder="Total marks"><textarea id="shTm" placeholder="Kahan galti hui? (optional)"></textarea><button class="btn" data-a="shsave" data-v="test">Save</button></div></div>';
    }
    return '';
  }
  function chOpts(s) { return (sd()[s] || []).map(function (c) { return '<option>' + esc(c.name) + '</option>'; }).join(''); }


  /* ===== v3: chapter editors, practice tracker, focus timer, more hub ===== */
  var SECS = [['cyu', '1. Check Your Understanding'], ['topic', '2. Topic Wise'], ['main', '3. JEE Mains Level'], ['bridge', '4. Bridge Level'], ['adv', '5. JEE Advanced Level'], ['pyq', '6. PYQs'], ['challenger', '7. Challengers Question'], ['additional', '8. Additional Questions']];
  function mods() { return J('arjunaHUD_moduleTracker', {}); }
  function errs(sub, chap) { return J('arjunaHUD_errorbook', []).filter(function (e) { return e.chap === chap && String(e.sub).toLowerCase() === sub; }).length; }
  function pget(key) { var p = prog(); return p[key] || { totalLec: 10, doneLec: 0, totalDpp: 10, doneDpp: 0, questionsDone: 0 }; }
  function pset(key, f, v) {
    var p; try { p = userProgress; } catch (e) { p = null; } if (!p) return;
    if (!p[key]) p[key] = { totalLec: 10, doneLec: 0, totalDpp: 10, doneDpp: 0, questionsDone: 0 };
    p[key][f] = Math.max(0, v | 0); localStorage.setItem('arjunaHUD_prog_v4', JSON.stringify(p));
    try { recalculateSubjectGauges(); } catch (e) {}
  }
  function mset(key, sec, f, v) {
    var m = mods(); if (!m[key]) m[key] = {}; if (!m[key][sec]) m[key][sec] = { total: 20, done: 0 };
    m[key][sec][f] = Math.max(0, v | 0); localStorage.setItem('arjunaHUD_moduleTracker', JSON.stringify(m));
    var sum = 0; SECS.forEach(function (s) { if (m[key][s[0]]) sum += +m[key][s[0]].done || 0; }); pset(key, 'questionsDone', sum);
  }
  function stp(t, key, f, val, sec) {
    var d = 'data-t="' + t + '" data-key="' + key + '" data-f="' + f + '"' + (sec ? ' data-sec="' + sec + '"' : '');
    return '<div class="stp"><button ' + d + ' data-a="stp" data-d="-1" aria-label="Decrease">−</button><button ' + d + ' data-a="stpset" data-cur="' + val + '" class="v">' + val + '</button><button ' + d + ' data-a="stp" data-d="1" aria-label="Badhao">+</button></div>';
  }
  function chapterV3() {
    var c = (sd()[S.cs] || [])[S.cx]; if (!c) return '<div class="empty">Chapter not found.</div>';
    var key = S.cs + '_' + S.cx, d = pget(key), bc = J('arjunaBatchConfig', {}), teacher = bc.teachers && bc.teachers[S.cs];
    var ST = [['theory', '1. Theory'], ['notes', '2. Notes'], ['shortNotes', '3. Short Notes'], ['topic', '4. Topic Qs'], ['main', '5. JEE Main'], ['bridge', '6. Bridge Lvl'], ['adv', '7. Advanced'], ['pyq', '8. PYQs Done']];
    var body = '', m = mods()[key] || {};
    if (S.ctab === 'practice') {
      var tot = 0, dn = 0;
      body = SECS.map(function (s) {
        var o = m[s[0]] || { total: 20, done: 0 }; tot += +o.total || 0; dn += +o.done || 0;
        return '<div class="card sec"><b>' + s[1] + '</b><div class="row2"><div><span class="lbl">Done</span>' + stp('m', key, 'done', +o.done || 0, s[0]) + '</div><div><span class="lbl">Total</span>' + stp('m', key, 'total', +o.total || 0, s[0]) + '</div><div class="left">Left<b>' + Math.max(0, (+o.total || 0) - (+o.done || 0)) + '</b></div></div></div>';
      }).join('');
      body = '<div class="card" style="margin-bottom:12px"><b>Total solved: ' + dn + ' / ' + tot + ' Qs</b><div class="bar" style="margin-top:10px"><i style="width:' + (tot ? Math.round(dn / tot * 100) : 0) + '%"></i></div><span class="chip st" style="margin-top:12px">Errors: ' + errs(S.cs, c.name) + '</span></div>' + body;
    } else if (S.ctab === 'backlog') {
      var bl = backlog().filter(function (b) { return b.chap === c.name; });
      body = bl.length ? bl.map(function (b) { return '<div class="card" style="margin-bottom:10px"><b>' + esc(String(b.task || '').replace(/\s*\(Qty:.*\)/, '')) + '</b><div class="sub">' + (b.status === 'done' ? 'Complete' : 'Baaki') + ' · Qty ' + (b.count || 1) + '</div></div>'; }).join('') : '<div class="empty">No backlog for this chapter.</div>';
    } else if (S.ctab === 'formulas') {
      var fm = []; try { fm = getAllFormulasCombined().filter(function (f) { return f.chapter === c.name; }); } catch (e) {}
      body = fm.length ? fm.map(function (f) { return '<div class="card" style="margin-bottom:10px"><b>' + esc(f.formula) + '</b><div class="sub">' + esc(f.example) + '</div></div>'; }).join('') : '<div class="empty">No formulas for this chapter yet.</div>';
    } else {
      body = '<div class="card"><div class="sub" style="margin:0 0 6px">Teacher: <b style="color:var(--text)">' + esc(teacher && teacher !== 'TEACHER NAME' ? teacher : '-') + '</b></div><div class="sub" style="margin:0">Topics</div><div style="font-size:17px;margin-top:4px">' + esc(c.topics) + '</div></div>' +
        '<div class="card" style="margin-top:12px"><div class="row3"><div><span class="lbl">Lectures</span><div class="pair">' + stp('p', key, 'doneLec', d.doneLec || 0) + '<i>/</i>' + stp('p', key, 'totalLec', d.totalLec || 10) + '</div></div><div><span class="lbl">DPPs</span><div class="pair">' + stp('p', key, 'doneDpp', d.doneDpp || 0) + '<i>/</i>' + stp('p', key, 'totalDpp', d.totalDpp || 10) + '</div></div></div>' +
        '<div class="qrow"><span class="lbl">Practice questions solved</span>' + stp('p', key, 'questionsDone', d.questionsDone || 0) + '</div></div>' +
        '<h3 style="margin-top:22px">8-stage checklist</h3><div class="stg">' + ST.map(function (s) { return '<button class="' + (d[s[0]] ? 'd' : '') + '" data-a="stage" data-v="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>';
    }
    return '<div class="card chh"><button class="back" data-a="goback" aria-label="Wapas">‹</button><div class="t"><b>' + esc(c.name) + '</b><span class="s">' + NAME[S.cs] + '</span></div><span class="tag2">' + mastery(S.cs, S.cx) + '%</span></div><div class="chips">' + [['all', 'All Summary'], ['practice', 'Modules & Practice'], ['backlog', 'Backlog'], ['formulas', 'Formulas']].map(function (t) { return '<button class="chip' + (S.ctab === t[0] ? ' on' : '') + '" data-a="ctab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body;
  }
  function practiceV() {
    var chs = (sd()[S.sub] || []), m = mods();
    var rows = chs.map(function (c, i) {
      var key = S.sub + '_' + i, t = 0, dn = 0; SECS.forEach(function (s) { var o = (m[key] || {})[s[0]]; if (o) { t += +o.total || 0; dn += +o.done || 0; } else t += 20; });
      return '<button class="card prow" data-a="chapt" data-s="' + S.sub + '" data-i="' + i + '" data-t="practice"><div><b>' + (i + 1) + '. ' + esc(c.name) + '</b><span class="sub">Total solved: ' + dn + ' / ' + t + ' Qs</span></div><span class="chip st">Errors: ' + errs(S.sub, c.name) + '</span></button>';
    }).join('');
    return '<div class="top"><div><h1>Questions</h1><div class="sub">Chapter ke hisaab se practice</div></div><span class="chip">' + totals().q + ' solved</span></div><div class="chips">' + SUBS.map(function (s) { return '<button class="chip' + (S.sub === s ? ' on' : '') + '" data-a="sub" data-v="' + s + '">' + NAME[s] + '</button>'; }).join('') + '</div>' + rows;
  }
  var FM = [];
  function focusV() {
    var lab = (document.getElementById('timerStatusLabel') || {}).textContent || 'Pomodoro Mode';
    return '<div class="top"><div><h1>Focus Mode</h1><div class="sub">One session, full focus</div></div></div><div class="fmodes">' + FM.map(function (f) { return '<button data-a="fmode" data-m="' + f[0] + '" data-n="' + f[1] + '" class="fm2' + (lab.indexOf(f[1]) === 0 ? ' on' : '') + '"><b>' + f[0] + ' min</b><small>' + (f[1] === 'Short Break' ? 'Break' : f[1]) + '</small></button>'; }).join('') + '<button data-a="fcustom" class="fm2' + (lab.indexOf('Custom') === 0 ? ' on' : '') + '"><b>✎ Custom</b><small>your minutes</small></button></div>' +
      '<div class="fring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="6"/><circle id="fRing" cx="50" cy="50" r="42" fill="none" stroke="#2f7bff" stroke-width="6" stroke-linecap="round" stroke-dasharray="264" stroke-dashoffset="0" transform="rotate(-90 50 50)"/></svg><div class="fc2"><b id="fTime">25:00</b><small id="fLab">Pomodoro Mode</small></div></div>' +
      '<div class="two2"><button class="btn" id="fBtn" data-a="ftoggle">START</button><button class="btn ghost" data-a="freset">Reset</button></div>' +
      '<div class="two" style="margin-top:18px"><div class="card"><div class="lbl">Total focus</div><div class="big" id="fMin" style="font-size:26px">0 Mins</div></div><div class="card"><div class="lbl">Sessions</div><div class="big" id="fSes" style="font-size:26px">0</div></div></div><p class="sub" style="text-align:center;margin-top:16px">Phone door rakho. Ek hi kaam, poora dhyan.</p>';
  }
  function syncFocus() {
    if (S.scr !== 'focus' || !root) return;
    function g(id) { return document.getElementById(id); }
    var t = g('timerDisplay'), l = g('timerStatusLabel'), b = g('timerToggleBtn'), r = g('timerProgressRing');
    var a = g('fTime'); if (!a) return;
    if (t) a.textContent = t.textContent; if (l) g('fLab').textContent = l.textContent; if (b) g('fBtn').textContent = b.textContent.trim() || 'START';
    if (r) g('fRing').setAttribute('stroke-dashoffset', r.getAttribute('stroke-dashoffset') || r.style.strokeDashoffset || 0);
    var m = g('totalFocusMinutes'), s = g('totalFocusSessions'); if (m) g('fMin').textContent = m.textContent; if (s) g('fSes').textContent = s.textContent;
    var lab = l ? l.textContent : ''; root.querySelectorAll('.fm2').forEach(function (e) { e.classList.toggle('on', lab.indexOf(e.dataset.n) === 0); });
  }
  setInterval(syncFocus, 400);
  var MORE = [['roadmap', '🗺️', 'Roadmap'], ['errorbook', '📕', 'Error book'], ['testanalysis', '📝', 'Test analysis'], ['revision', '🔁', 'Revision'], ['formulas', '∑', 'Formulas'], ['school', '🏫', 'School'], ['analytics', '📊', 'Analytics'], ['heatmap', '🟦', 'Heatmap'], ['module', '📚', 'Modules'], ['lofi', '🎧', 'Lo-fi'], ['smart-hud', '🧠', 'Smart HUD'], ['leaderboard', '🏆', 'Leaderboard'], ['settings', '⚙️', 'Settings']];
  var moreV = function () {
    return '<div class="top"><div><h1>More features</h1><div class="sub">Everything else in one place</div></div></div><div class="mgrid">' + MORE.map(function (m) { return '<button class="card mt" data-a="open" data-v="' + m[0] + '"><span class="ic">' + m[1] + '</span><b>' + m[2] + '</b></button>'; }).join('') + '</div>';
  };


  /* ===== v4: Error book, Revision, Tests, Formulas, Settings (naye design me) ===== */
  S.es = 'open'; S.esub = 'all'; S.rs = 'physics'; S.fs = 'all'; S.fq = '';
  S.ef = 'ALL'; S.rs = 'physics'; S.fs = 'physics'; S.fq = ''; S.tests = [];
  function errors() { return errsAll(); }
  function saveErrors(a) { return saveErrs(a); }
  function errsAll() { return J('arjunaHUD_errorbook', []); }
  function saveErrs(a) { localStorage.setItem('arjunaHUD_errorbook', JSON.stringify(a)); try { errorData = a; } catch (e) {} }
  function errorV() {
    var all = errsAll(), list = all.filter(function (e) { return S.ef === 'ALL' || String(e.sub).toLowerCase() === S.ef; }), open = all.filter(function (e) { return !e.resolved; }).length;
    var chips = ['ALL'].concat(SUBS).map(function (f) { return '<button class="chip' + (S.ef === f ? ' on' : '') + '" data-a="ef" data-v="' + f + '">' + (f === 'ALL' ? 'All' : NAME[f]) + '</button>'; }).join('');
    var rows = list.map(function (e) {
      var s = String(e.sub).toLowerCase(), c = SC[s] || 'C';
      return '<div class="card bc ' + c + '" style="' + (e.resolved ? 'opacity:.6' : '') + '"><h4 style="padding-right:0">' + esc(e.chap) + '</h4><p>' + esc(NAME[s] || e.sub) + ' · ' + esc(e.level || '') + '</p><div style="font-size:16px;line-height:1.45">' + esc(e.desc) + '</div>' + (e.image ? '<img src="' + e.image + '" alt="" style="width:100%;border-radius:16px;margin-top:10px">' : '') + '<div class="acts" style="margin-top:14px"><button class="pill ' + (e.resolved ? 'g' : '') + '" data-a="errres" data-id="' + e.id + '">' + (e.resolved ? '↺ Reopen' : '✓ Fixed') + '</button><button class="pill r" data-a="errdel" data-id="' + e.id + '">Delete</button></div></div>';
    }).join('') || '<div class="empty">No mistakes logged. Well done!</div>';
    return '<div class="top"><div><h1>Mistake Book</h1><div class="sub">Log your mistakes, don\'t repeat them</div></div><span class="chip st">' + open + ' left</span></div><div class="chips">' + chips + '</div>' + rows + '<button class="fab" data-a="sheet" data-v="err" aria-label="Log a mistake">+</button>';
  }
  function loadTests() {
    try {
      var r = db.transaction(['testLogs'], 'readonly').objectStore('testLogs').getAll();
      r.onsuccess = function () { S.tests = (r.result || []).reverse(); if (S.scr === 'tests' || S.scr === 'rewards') render(); };
    } catch (e) {}
  }
  function testsV() {
    var t = S.tests, avg = t.length ? Math.round(t.reduce(function (a, x) { return a + (+x.percentage || 0); }, 0) / t.length) : 0;
    var rows = t.map(function (x) {
      var p = +x.percentage || 0;
      return '<div class="card" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><b style="font-size:18px">' + esc(x.name) + '</b><div class="sub">' + esc(x.date) + '</div></div><span class="tag2" style="' + (p < 60 ? 'color:#ff6b7d' : '') + '">' + esc(x.score) + '/' + esc(x.total) + ' · ' + p + '%</span></div><div class="bar" style="margin:12px 0"><i class="' + (p < 60 ? 'bgP' : '') + '" style="width:' + Math.min(100, p) + '%"></i></div>' + (x.mistakes ? '<div class="sub" style="margin:0">Galtiyan: ' + esc(x.mistakes) + '</div>' : '') + '</div>';
    }).join('') || '<div class="empty">No test records yet.</div>';
    return '<div class="top"><div><h1>Test Analysis</h1><div class="sub">Har test se seekho</div></div><span class="chip">Avg ' + avg + '%</span></div>' + rows + '<button class="fab" data-a="sheet" data-v="test" aria-label="Add test">+</button>';
  }
  function revisionV() {
    var all = J('arjunaRevision_prog', {}), rows = (sd()[S.rs] || []).map(function (c, i) {
      var k = 'rev_' + S.rs + '_' + i, r = all[k] || {};
      return '<div class="card" style="margin-bottom:12px"><b style="font-size:17px">' + (i + 1) + '. ' + esc(c.name) + '</b><div class="chips" style="margin:12px 0 0">' + [['r1', '1st day'], ['r3', '3rd day'], ['r7', '7th day']].map(function (x) { return '<button class="chip' + (r[x[0]] ? ' on' : '') + '" data-a="revt" data-k="' + k + '" data-s="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
    }).join('');
    return '<div class="top"><div><h1>Revision</h1><div class="sub">1, 3, 7-day formula review</div></div></div><div class="chips">' + SUBS.map(function (s) { return '<button class="chip' + (S.rs === s ? ' on' : '') + '" data-a="rs" data-v="' + s + '">' + NAME[s] + '</button>'; }).join('') + '</div>' + rows;
  }
  function flist() {
    var a = []; try { a = getAllFormulasCombined(); } catch (e) {}
    var q = S.fq.toLowerCase(), l = a.filter(function (f) { return String(f.sub).toLowerCase() === S.fs && (!q || (f.chapter + ' ' + f.formula + ' ' + f.example).toLowerCase().indexOf(q) >= 0); });
    return l.map(function (f) { return '<div class="card" style="margin-bottom:10px;padding:16px"><span class="lbl">' + esc(f.chapter) + '</span><div style="font-size:19px;font-weight:700;margin:6px 0">' + esc(f.formula) + '</div><div class="sub" style="margin:0">' + esc(f.example) + '</div></div>'; }).join('') || '<div class="empty">No formulas found.</div>';
  }
  function formulasV() {
    return '<div class="top"><div><h1>Formulas</h1><div class="sub">All in one place, search here</div></div></div><div class="chips">' + SUBS.map(function (s) { return '<button class="chip' + (S.fs === s ? ' on' : '') + '" data-a="fs" data-v="' + s + '">' + NAME[s] + '</button>'; }).join('') + '</div><input id="fq" class="sinp" placeholder="Formula ya chapter dhundo…" value="' + esc(S.fq) + '" autocomplete="off"><div id="flist" style="margin-top:14px">' + flist() + '</div>';
  }
  function settingsV() {
    var bc = J('arjunaBatchConfig', { batchName: 'Arjuna JEE 2027', teachers: {} }), t = bc.teachers || {}, th2 = localStorage.getItem('ar2theme') || 'night';
    function row(l, id, v) { return '<label class="lbl" for="' + id + '">' + l + '</label><input id="' + id + '" class="sinp" value="' + esc(v) + '" autocomplete="off">'; }
    return '<div class="top"><div><h1>Settings</h1><div class="sub">App tumhari tarah</div></div></div><div class="card">' + row('Tumhara naam', 'sName', nm()) + row('Batch', 'sBatch', bc.batchName || '') + row('Physics teacher', 'sTp', t.physics && t.physics !== 'TEACHER NAME' ? t.physics : '') + row('Chemistry teacher', 'sTc', t.chemistry && t.chemistry !== 'TEACHER NAME' ? t.chemistry : '') + row('Maths teacher', 'sTm', t.maths && t.maths !== 'TEACHER NAME' ? t.maths : '') + '<button class="btn" style="margin-top:16px;width:100%" data-a="setsave">Save</button></div>' +
      '<h3 style="margin-top:22px">Theme</h3><div class="chips"><button class="chip' + (th2 === 'night' ? ' on' : '') + '" data-a="theme" data-v="night">Night</button><button class="chip' + (th2 === 'dhanush' ? ' on' : '') + '" data-a="theme" data-v="dhanush">Dhanush</button><button class="chip' + (th2 === 'aurora' ? ' on' : '') + '" data-a="theme" data-v="aurora">Aurora</button></div>' +
      '<h3 style="margin-top:22px">Data</h3><div class="acts" style="justify-content:flex-start"><button class="pill" data-a="backup">Backup download</button><button class="pill r" data-a="logout">Logout</button></div>';
  }
  function sheet() {
    if (S.sheet === 'err') {
      return '<div class="sheet" data-a="shx"><div class="box"><h3 style="margin:0">Log a mistake</h3><select id="shSub" data-a="shsub">' + SUBS.map(function (s) { return '<option value="' + s + '">' + NAME[s] + '</option>'; }).join('') + '</select><select id="shChap">' + chOpts('physics') + '</select><select id="shLvl"><option>Concept gap</option><option>Silly mistake</option><option>Calculation</option><option>Time pressure</option></select><input id="shDesc" placeholder="Kya galti hui?"><button class="btn" data-a="shsave" data-v="err">Save</button></div></div>';
    }
    if (S.sheet === 'test') {
      return '<div class="sheet" data-a="shx"><div class="box"><h3 style="margin:0">Add test</h3><input id="tName" placeholder="Test name"><input id="tScore" type="number" placeholder="Tumhare marks"><input id="tTotal" type="number" placeholder="Total marks"><input id="tMis" placeholder="Galtiyan (optional)"><button class="btn" data-a="shsave" data-v="test">Save</button></div></div>';
    }
    return sheetOld();
  }
  var MORE2 = [['go', 'practice', '📚', 'Modules / Qs'], ['go', 'errors', '📕', 'Mistake Book'], ['go', 'tests', '📝', 'Test analysis'], ['go', 'revision', '🔁', 'Revision'], ['go', 'formulas', '∑', 'Formulas'], ['go', 'progress', '📊', 'Analytics'], ['go', 'focus', '⏱️', 'Focus'], ['go', 'rank', '🏆', 'Leaderboard'], ['go', 'settings', '⚙️', 'Settings'], ['open', 'school', '🏫', 'School'], ['go', 'lofi', '🎧', 'Lo-fi']];
  moreV = function () {
    return '<div class="top"><div><h1>More features</h1><div class="sub">Everything else in one place</div></div></div><div class="mgrid">' + MORE2.map(function (m) { return '<button class="card mt" data-a="' + m[0] + '" data-v="' + m[1] + '"><span class="ic">' + m[2] + '</span><b>' + m[3] + '</b></button>'; }).join('') + '</div>';
  };

  /* ===== Lo-fi: apne gaane chuno aur chalao ===== */
  var aud = new Audio(); aud.preload = 'auto';
  var L = { tracks: [], cur: -1, playing: false, shuffle: false, loop: 'all', urls: {}, vol: +(localStorage.getItem('ar2vol') || 80) };
  /* Focus Lock / dusre features ke liye Lo-fi ka chhota API */
  window.arjunaLofi = {
    has: function () { return L.tracks.length > 0; },
    title: function () { var t = L.tracks[L.cur]; return t ? (t.name || t.title || ('Gaana ' + (L.cur + 1))) : (L.tracks[0] ? (L.tracks[0].name || 'Lo-fi') : 'Lo-fi'); },
    playing: function () { return !!(aud && !aud.paused && L.cur >= 0); },
    toggle: function () { if (!L.tracks.length) return false; if (L.cur < 0) { playIdx(0); return true; } if (aud.paused) aud.play(); else aud.pause(); return true; },
    pause: function () { if (aud && !aud.paused) aud.pause(); },
    play: function () { if (!L.tracks.length) return; if (L.cur < 0) playIdx(0); else if (aud.paused) aud.play(); }
  };
  aud.volume = L.vol / 100;
  function idb(cb) { try { var r = indexedDB.open('ar2music', 1); r.onupgradeneeded = function () { r.result.createObjectStore('tracks', { keyPath: 'id' }); }; r.onsuccess = function () { cb(r.result); }; r.onerror = function () { cb(null); }; } catch (e) { cb(null); } }
  function loadTracks() { idb(function (d) { if (!d) return; var q = d.transaction('tracks', 'readonly').objectStore('tracks').getAll(); q.onsuccess = function () { L.tracks = (q.result || []).sort(function (a, b) { return a.id - b.id; }); if (S.scr === 'lofi') render(); }; }); }
  function fmt(s) { if (!isFinite(s)) return '0:00'; s = Math.floor(s); return Math.floor(s / 60) + ':' + pad(s % 60); }
  function tname(t) { return t ? t.name.replace(/\.[a-z0-9]{2,5}$/i, '') : ''; }
  function playIdx(i) {
    var t = L.tracks[i]; if (!t) return;
    if (!L.urls[t.id]) L.urls[t.id] = URL.createObjectURL(t.blob);
    L.cur = i; aud.src = L.urls[t.id]; var p = aud.play(); if (p && p.catch) p.catch(function () {}); L.playing = true;
    try { if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: tname(t), artist: 'Arjuna Lo-fi' }); } catch (e) {}
    render();
  }
  function lfNext(dir) {
    var n = L.tracks.length; if (!n) return;
    var i = L.shuffle && dir > 0 ? Math.floor(Math.random() * n) : (L.cur + dir + n) % n; playIdx(i);
  }
  aud.addEventListener('ended', function () { if (L.loop === 'one') { aud.currentTime = 0; aud.play(); } else if (L.loop === 'off' && L.cur === L.tracks.length - 1 && !L.shuffle) { L.playing = false; render(); } else lfNext(1); });
  aud.addEventListener('play', function () { if (!L.playing) { L.playing = true; if (!S.sheet) render(); } });
  aud.addEventListener('pause', function () { if (L.playing && !aud.ended) { L.playing = false; if (!S.sheet) render(); } });
  aud.addEventListener('timeupdate', function () {
    var s = document.getElementById('lfSeek'), c = document.getElementById('lfCur'), d = document.getElementById('lfDur');
    if (c) c.textContent = fmt(aud.currentTime); if (d) d.textContent = fmt(aud.duration);
    if (s && document.activeElement !== s && aud.duration) s.value = Math.round(aud.currentTime / aud.duration * 1000);
  });
  try { if ('mediaSession' in navigator) { navigator.mediaSession.setActionHandler('play', function () { aud.play(); }); navigator.mediaSession.setActionHandler('pause', function () { aud.pause(); }); navigator.mediaSession.setActionHandler('nexttrack', function () { lfNext(1); }); navigator.mediaSession.setActionHandler('previoustrack', function () { lfNext(-1); }); } } catch (e) {}
  function lofiV() {
    var t = L.tracks[L.cur], n = L.tracks.length;
    var rows = L.tracks.map(function (x, i) {
      return '<div class="trk' + (i === L.cur ? ' on' : '') + '"><button class="tp" data-a="lfplay" data-i="' + i + '"><span class="ti">' + (i === L.cur && L.playing ? '❚❚' : '▶') + '</span><span class="tn"><b>' + esc(tname(x)) + '</b><small>' + (x.size / 1048576).toFixed(1) + ' MB</small></span></button><button class="td" data-a="lfdel" data-i="' + i + '" aria-label="Delete">✕</button></div>';
    }).join('');
    return '<div class="top"><div><h1>Lo-fi Music</h1><div class="sub">Pick and play your downloaded tracks</div></div></div>' +
      '<div class="card np"><div class="disc' + (L.playing ? ' spin' : '') + '"><i></i></div><div class="npt"><b>' + (t ? esc(tname(t)) : 'No track picked') + '</b><small>' + n + (n === 1 ? ' gaana' : ' gaane') + ' playlist me</small></div>' +
      '<input id="lfSeek" class="rng" type="range" min="0" max="1000" value="0" aria-label="Seek"><div class="tms"><span id="lfCur">0:00</span><span id="lfDur">0:00</span></div>' +
      '<div class="ctl"><button class="' + (L.shuffle ? 'on' : '') + '" data-a="lfshuf" aria-label="Shuffle">🔀</button><button data-a="lfprev" aria-label="Pichla">⏮</button><button class="pl" data-a="lftoggle" aria-label="Play ya pause">' + (L.playing ? '❚❚' : '▶') + '</button><button data-a="lfnext" aria-label="Next">⏭</button><button class="' + (L.loop !== 'off' ? 'on' : '') + '" data-a="lfloop" aria-label="Repeat">' + (L.loop === 'one' ? '🔂' : '🔁') + '</button></div>' +
      '<div class="vol">🔈<input id="lfVol" class="rng" type="range" min="0" max="100" value="' + L.vol + '" aria-label="Volume">🔊</div></div>' +
      '<button class="btn" style="width:100%;margin:16px 0" data-a="lfpick">＋ Pick songs (from Downloads)</button><input id="lfFile" type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac" multiple hidden>' +
      (rows ? '<div class="tl2">' + rows + '</div>' : '<div class="empty">No tracks yet.<br>Tap the button above to pick songs from your phone Downloads. They stay here and work offline.</div>');
  }
  function miniPl() {
    var t = L.tracks[L.cur]; if (!t || S.scr === 'lofi' || S.scr === 'ai' || S.splash) return '';
    return '<div class="minipl" style="bottom:' + (S.scr === 'home' ? 168 : 104) + 'px"><button class="mi" data-a="go" data-v="lofi"><span class="disc s' + (L.playing ? ' spin' : '') + '"><i></i></span><b>' + esc(tname(t)) + '</b></button><button data-a="lftoggle" aria-label="Play ya pause">' + (L.playing ? '❚❚' : '▶') + '</button><button data-a="lfnext" aria-label="Next">⏭</button></div>';
  }
  function aiPill() {
    return '';
    if (S.scr !== 'home') return '';
    return '<button class="aipill" data-a="go" data-v="ai" aria-label="Arjuna AI open"><span class="po"></span><span class="pt"><b>Arjuna AI</b><small>Kuch bhi poocho…</small></span><span class="pm">🎙</span></button>';
  }

  /* ===== v5: photo + voice note (Mistake Book, Test Analysis), polish ===== */
  var SUBSET = ['school', 'rewards', 'focus', 'lofi', 'practice', 'errors', 'tests', 'revision', 'formulas', 'settings', 'more', 'progress'];
  SUBSET.push('calc', 'autopilot', 'testseries');
  SUBSET.push('focuslock', 'doubt', 'report', 'exam', 'qbank');
  S.stack = []; S.draft = null; S.lb = null; S.tf = 'ALL';
  var MDB = null, MURL = {};
  function mdb() { return new Promise(function (res, rej) { if (MDB) return res(MDB); var r = indexedDB.open('ar2media', 1); r.onupgradeneeded = function () { r.result.createObjectStore('media', { keyPath: 'id' }); }; r.onsuccess = function () { MDB = r.result; res(MDB); }; r.onerror = function () { rej(r.error); }; }); }
  function putM(blob, kind) { var id = 'm' + Date.now() + Math.floor(Math.random() * 1e4); return mdb().then(function (d) { return new Promise(function (res, rej) { var tx = d.transaction('media', 'readwrite'); tx.objectStore('media').put({ id: id, kind: kind, blob: blob }); tx.oncomplete = function () { res(id); }; tx.onerror = function () { rej(tx.error); }; }); }); }
  function getM(id) { return mdb().then(function (d) { return new Promise(function (res) { var q = d.transaction('media', 'readonly').objectStore('media').get(id); q.onsuccess = function () { res(q.result && q.result.blob); }; q.onerror = function () { res(null); }; }); }); }
  function delM(ids) { mdb().then(function (d) { var s = d.transaction('media', 'readwrite').objectStore('media'); (ids || []).forEach(function (i) { if (i) s.delete(i); }); }); }
  function murl(id) { if (MURL[id]) return Promise.resolve(MURL[id]); return getM(id).then(function (b) { if (!b) return null; MURL[id] = URL.createObjectURL(b); return MURL[id]; }); }
  function hydrate() { if (!root) return; root.querySelectorAll('img[data-mid]').forEach(function (im) { if (im.getAttribute('src')) return; murl(im.dataset.mid).then(function (u) { if (u) im.src = u; }); }); }
  function shrink(file) {
    return new Promise(function (res) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { var s = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); c.toBlob(function (b) { URL.revokeObjectURL(u); res(b || file); }, 'image/jpeg', 0.82); };
      im.onerror = function () { res(file); }; im.src = u;
    });
  }
  function newDraft() { return { imgs: [], aud: null, aurl: null, dur: 0, rec: false }; }
  function val(id) { var e = document.getElementById(id); return e ? e.value : ''; }
  function drawMedia() {
    var el = document.getElementById('dMedia'), d = S.draft; if (!el || !d) return;
    el.innerHTML = (d.imgs.length ? '<div class="thr">' + d.imgs.map(function (x, i) { return '<div class="th"><img src="' + x.url + '" alt="Photo"><button data-a="dimgx" data-i="' + i + '" aria-label="Remove photo">✕</button></div>'; }).join('') + '</div>' : '') +
      (d.aud ? '<div class="vrow"><audio controls src="' + d.aurl + '"></audio><button class="pill r" data-a="daudx" aria-label="Voice note hatao">✕</button></div>' : '') +
      (d.rec ? '<div class="recbar"><i></i>Recording… <b id="recT">0:00</b></div>' : '');
    var rb = document.getElementById('dRecBtn'); if (rb) { rb.textContent = d.rec ? '⏹ Roko' : (d.aud ? '🎙 Again' : '🎙 Voice note'); rb.classList.toggle('rec', !!d.rec); }
  }
  function stopRec() { var d = S.draft; if (d && d.mr && d.rec) { try { d.mr.stop(); } catch (e) {} } }
  function cleanDraft() { var d = S.draft; if (!d) return; try { stopRec(); if (d.stream) d.stream.getTracks().forEach(function (t) { t.stop(); }); clearInterval(d.tm); } catch (e) {} d.imgs.forEach(function (x) { try { URL.revokeObjectURL(x.url); } catch (e) {} }); if (d.aurl) try { URL.revokeObjectURL(d.aurl); } catch (e) {} S.draft = null; }
  function closeSheet() { cleanDraft(); S.pf = null; S.sheet = null; render(); }
  window.arjunaOpenChapter = function (sub, idx) { S.prev = S.scr; S.cs = sub; S.cx = idx; S.ctab = 'all'; S.scr = 'chapter'; render(); };
  function persist(cb) {
    var d = S.draft, out = { imgs: [], aud: null, dur: 0 }, ch = Promise.resolve();
    d.imgs.forEach(function (x) { ch = ch.then(function () { return putM(x.blob, 'image'); }).then(function (id) { out.imgs.push(id); }); });
    if (d.aud) ch = ch.then(function () { return putM(d.aud, 'audio'); }).then(function (id) { out.aud = id; out.dur = d.dur; });
    ch.then(function () { cb(out); }).catch(function () { alert('Could not save. Check phone storage.'); });
  }
  function mediaBlock() {
    return '<div class="mb"><button class="mbtn" data-a="dcam">📷 Photo</button><button class="mbtn" data-a="dgal">🖼 Gallery</button><button class="mbtn" id="dRecBtn" data-a="drec">🎙 Voice note</button></div><input id="dCam" type="file" accept="image/*" capture="environment" hidden><input id="dGal" type="file" accept="image/*" multiple hidden><div id="dMedia"></div>';
  }
  function errSheet() {
    return '<div class="sheet" data-a="shx"><div class="box"><h3 style="margin:0">Log a mistake</h3><select id="shSub" data-a="shsub">' + SUBS.map(function (s) { return '<option value="' + s + '">' + NAME[s] + '</option>'; }).join('') + '</select><select id="shChap">' + chOpts('physics') + '</select><select id="shLvl"><option>Concept gap</option><option>Silly mistake</option><option>Calculation</option><option>Time pressure</option></select><textarea id="shDesc" rows="3" placeholder="Kya galti hui? (likho, photo lo ya bolke record karo)"></textarea>' + mediaBlock() + '<button class="btn" data-a="errsave">Save</button></div></div>';
  }
  function testSheet() {
    return '<div class="sheet" data-a="shx"><div class="box"><h3 style="margin:0">Add test</h3><input id="tName" placeholder="Test name (jaise JEE Mock 3)"><label class="lbl" style="margin-top:8px">Test date</label><input id="tDate" type="date" value="' + new Date().toISOString().slice(0,10) + '"><div class="row2b"><input id="tScore" type="number" inputmode="decimal" placeholder="Tumhare marks"><input id="tTotal" type="number" inputmode="decimal" placeholder="Total marks"></div><textarea id="tMis" rows="3" placeholder="Kahan galti hui? Kya seekha?"></textarea>' + mediaBlock() + '<button class="btn" data-a="testsave">Save</button></div></div>';
  }
  sheet = function () { return S.sheet === 'err' ? errSheet() : S.sheet === 'test' ? testSheet() : sheetOld(); };

  /* voice note chip (playback) */
  var vn = new Audio(), vnId = null;
  function refreshVn() { if (!root) return; root.querySelectorAll('.vn').forEach(function (c) { var on = c.dataset.id === vnId && !vn.paused; c.classList.toggle('on', on); c.querySelector('.pb').textContent = on ? '❚❚' : '▶'; if (!on) c.style.setProperty('--p', '0%'); }); }
  vn.addEventListener('ended', function () { vnId = null; refreshVn(); }); vn.addEventListener('pause', refreshVn); vn.addEventListener('play', refreshVn);
  vn.addEventListener('timeupdate', function () { root.querySelectorAll('.vn.on').forEach(function (c) { var tot = +c.dataset.dur || vn.duration; c.style.setProperty('--p', (tot && isFinite(tot) ? Math.min(100, vn.currentTime / tot * 100) : 0) + '%'); }); });
  function vnChip(id, dur) { return id ? '<button class="vn" data-a="vn" data-id="' + id + '" data-dur="' + (dur || 0) + '"><span class="pb">▶</span><span class="wv"></span><span class="du">' + fmt(dur || 0) + '</span></button>' : ''; }
  function thumbs(e) {
    var h = (e.imgs || []).map(function (id) { return '<button class="th" data-a="lb" data-mid="' + id + '" aria-label="Photo bada karo"><img data-mid="' + id + '" alt="Photo"></button>'; }).join('');
    if (e.image && /^data:/.test(e.image)) h += '<button class="th" data-a="lb" data-src="1" aria-label="Photo bada karo"><img src="' + e.image + '" alt="Photo"></button>';
    return h ? '<div class="thr">' + h + '</div>' : '';
  }
  function emp(ic, t, s, lab, act, v) { return '<div class="emp"><div class="ei">' + ic + '</div><b>' + t + '</b><span>' + s + '</span>' + (lab ? '<button class="btn" data-a="' + act + '" data-v="' + v + '">' + lab + '</button>' : '') + '</div>'; }

  /* Mistake Book v2 */
  errorV = function () {
    var all = errsAll(), op = all.filter(function (e) { return !e.resolved; }).length;
    var list = all.filter(function (e) { return (S.ef === 'ALL' || String(e.sub).toLowerCase() === S.ef) && (S.es === 'all' || (S.es === 'open' ? !e.resolved : e.resolved)); });
    var chips = ['ALL'].concat(SUBS).map(function (f) { return '<button class="chip' + (S.ef === f ? ' on' : '') + '" data-a="ef" data-v="' + f + '">' + (f === 'ALL' ? 'All' : NAME[f]) + '</button>'; }).join('');
    var st = [['all', 'Saare'], ['open', 'Baaki'], ['done', 'Theek']].map(function (x) { return '<button class="seg' + (S.es === x[0] ? ' on' : '') + '" data-a="es" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    var rows = list.map(function (e) {
      var s = String(e.sub).toLowerCase(), c = SC[s] || 'C', dt = new Date(+e.id || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      return '<div class="card ec ' + c + (e.resolved ? ' ok' : '') + '"><div class="eh"><span class="sc ' + c + '">' + NAME[s] + '</span>' + (e.level ? '<span class="lv">' + esc(e.level) + '</span>' : '') + '<span class="dt">' + dt + '</span></div><h4>' + esc(e.chap) + '</h4>' + (e.desc ? '<p class="ed">' + esc(e.desc) + '</p>' : '') + thumbs(e) + vnChip(e.aud, e.audDur) +
        '<div class="acts"><button class="pill ' + (e.resolved ? 'g' : 'ok') + '" data-a="errres" data-id="' + e.id + '">' + (e.resolved ? '↺ Reopen' : '✓ Fixed') + '</button><button class="pill r" data-a="errdel" data-id="' + e.id + '">Delete</button></div></div>';
    }).join('') || emp('📕', all.length ? 'Nothing in this filter' : 'No mistakes logged', all.length ? 'Try another filter.' : 'Log a mistake, take a photo or record a voice note. You won\'t repeat it.', all.length ? '' : '＋ Log first mistake', 'sheet', 'err');
    return '<div class="top"><div><h1>Mistake Book</h1><div class="sub">Log your mistakes, don\'t repeat them</div></div></div>' +
      '<div class="stats"><div><b>' + all.length + '</b><span>Total</span></div><div><b class="P">' + op + '</b><span>Left</span></div><div><b class="G">' + (all.length - op) + '</b><span>Theek</span></div></div>' +
      '<div class="chips">' + chips + '</div><div class="segs">' + st + '</div>' + rows + '<button class="fab" data-a="sheet" data-v="err" aria-label="Log a mistake">+</button>';
  };
  S.es = 'all';

  /* Test Analysis v2 */
  function spark(vals) {
    if (vals.length < 2) return '';
    var w = 260, h = 56, mx = Math.max.apply(null, vals.concat([100])), pts = vals.map(function (v, i) { return [i / (vals.length - 1) * (w - 12) + 6, h - 6 - v / mx * (h - 12)]; });
    return '<svg class="spk" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><polyline fill="none" stroke="var(--green)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>' + pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4" fill="var(--green)"/>'; }).join('') + '</svg>';
  }
  testsV = function () {
    var t = S.tests, ps = t.map(function (x) { return +x.percentage || 0; }), avg = ps.length ? Math.round(ps.reduce(function (a, b) { return a + b; }, 0) / ps.length) : 0, best = ps.length ? Math.round(Math.max.apply(null, ps)) : 0;
    var trend = ps.slice(0, 8).reverse();
    var rows = t.map(function (x) {
      var p = Math.round(+x.percentage || 0), col = p >= 75 ? '#34e3b0' : p >= 50 ? '#ffc857' : '#ff6b81';
      return '<div class="card tc"><div class="th2">' + ring(p, 64, 8, col, '<b style="font-size:15px;color:' + col + '">' + p + '%</b>') + '<div class="ti2"><b>' + esc(x.name) + '</b><span>' + esc(x.date) + '</span></div><div class="sc2"><b>' + esc(x.score) + '</b><span>/ ' + esc(x.total) + '</span></div></div>' +
        (x.mistakes ? '<div class="mis"><span class="lbl">Seekha / galtiyan</span><p>' + esc(x.mistakes) + '</p></div>' : '') + thumbs(x) + vnChip(x.aud, x.audDur) +
        '<div class="acts"><span></span><button class="pill r" data-a="testdel" data-id="' + x.id + '">Delete</button></div></div>';
    }).join('') || emp('📝', 'No test records yet', 'After a test, add your marks, a photo of mistakes or a voice note.', '＋ Add first test', 'sheet', 'test');
    return '<div class="top"><div><h1>Test Analysis</h1><div class="sub">Har test se seekho</div></div></div>' +
      (t.length ? '<div class="card sum2"><div class="stats nb"><div><b>' + avg + '%</b><span>Average</span></div><div><b class="G">' + best + '%</b><span>Best</span></div><div><b>' + t.length + '</b><span>Tests</span></div></div>' + (trend.length > 1 ? '<div class="lbl" style="margin:14px 0 6px">Trend</div>' + spark(trend) : '') + '</div>' : '') + rows + '<button class="fab" data-a="sheet" data-v="test" aria-label="Add test">+</button>';
  };

  /* Leaderboard (local card + ranks) */
  rank = function () {
    var g = gam(), xpv = g.xp || 0, lv = lvl(xpv), into = xpv % LVL;
    return '<div class="top"><div><h1>Leaderboard</h1><div class="sub">Your level and rank</div></div></div>' +
      '<div class="card lvc"><div class="hx2"><b>' + lv + '</b></div><div class="lvt"><h3 style="margin:0">Level ' + lv + '</h3><div class="bar" style="margin:10px 0 8px"><i style="width:' + into / LVL * 100 + '%"></i></div><div class="sub" style="margin:0">Level ' + (lv + 1) + ' tak ' + (LVL - into) + ' XP · 🔥 ' + streakN() + ' day streak</div></div></div>' +
      '<div class="ar-lb" id="ar2lb">' + emp('🏆', 'Log in to see your rank', 'Log in with email or Google to see live rankings with friends.', '', '', '') + '</div>';
  };
  mirror = function () {
    var src = document.getElementById('leaderboardListContainer'), dst = document.getElementById('ar2lb');
    if (src && dst && src.querySelector('.im-row,.pod')) dst.innerHTML = src.innerHTML;
  };

  /* More features (groups) */
  var GRP = [['Study', [['practice', '📚', 'Questions', 'Chapter-wise practice'], ['revision', '🔁', 'Revision', '1-3-7 days'], ['formulas', '∑', 'Formulas', 'Search'], ['progress', '📊', 'Progress', 'How far you have come']]], ['Mistakes & tests', [['errors', '📕', 'Mistake Book', 'Photo + voice note'], ['tests', '📝', 'Test Analysis', 'Score, trend, notes']]], ['Tools', [['focus', '⏱️', 'Focus', 'Pomodoro timer'], ['lofi', '🎧', 'Lo-fi', 'Your songs']]], ['Rewards', [['rewards', '🎁', 'Rewards', 'Quests, badges, shop']]], ['Account', [['rank', '🏆', 'Leaderboard', 'Level and rank'], ['settings', '⚙️', 'Settings', 'Name, batch, theme'], ['school', '🏫', 'School', 'Board syllabus tracker']]]];
  GRP.push(['New features', [['calc', '🧮', 'Calc Arena', 'Fix mistakes, game style'], ['focuslock', '🔒', 'Focus Lock', 'Focus, lock the distractions'], ['report', '📤', 'Weekly Report', 'Send to parents'], ['exam', '⏳', 'Exam Mode', 'Plan for exam time']]]);
  moreV = function () {
    return '<div class="more-paper"><div class="top"><div><h1>More</h1><div class="sub">Everything else in one place</div></div></div>' + GRP.map(function (g) {
      return '<div class="mlbl">' + g[0] + '</div><div class="mlist">' + g[1].map(function (m) { return '<button class="mrow" data-a="' + (m[4] || 'go') + '" data-v="' + m[0] + '"><span class="mic">' + m[1] + '</span><span class="mtx"><b>' + m[2] + '</b><small>' + m[3] + '</small></span><span class="mch">›</span></button>'; }).join('') + '</div>';
    }).join('') + '</div>';
  };

  /* ===== v6: Inaam (rewards): Baan, quests, chest, streak + Kavach, badges, shop ===== */
  var RK = 'ar2rewards';
  var R = J(RK, null) || { coins: 0, shields: 0, streak: 0, best: 0, last: '', days: [], day: { d: '', cards: 0, backlog: 0, fb: 0, claimed: {}, chest: 0 }, boost: '', inaam: [], badges: {}, lv: 0, chests: 0 };
  function saveR() { try { localStorage.setItem(RK, JSON.stringify(R)); } catch (e) {} }
  function lvl(x) { return Math.floor(x / LVL) + 1; }
  function ttl(l) { return l >= 10 ? 'Arjuna' : l >= 7 ? 'Maharathi' : l >= 5 ? 'Dhanurdhar' : l >= 3 ? 'Abhyasi' : 'Shishya'; }
  function streakN() { try { if (window.arjunaProgress) { var st = arjunaProgress.streak(); R.streak = st; return st; } } catch (e) {} return R.streak || 0; }
  function focusTotal() { var e = document.getElementById('totalFocusMinutes'), n = e ? parseInt(e.textContent) : 0; return isNaN(n) ? 0 : n; }
  function rawXp(n) { try { addXP(n); } catch (e) { var g = gam(); g.xp = (g.xp || 0) + n; localStorage.setItem('arjunaHUD_gamification', JSON.stringify(g)); } }
  function showToast(msg) {
    if (!root) return; var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; root.appendChild(t); setTimeout(function () { t.classList.add('out'); }, 1900); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2400);
  }
  function lvCheck() { var l = lvl(gam().xp || 0); if (R.lvx !== LVL) { R.lv = l; R.lvx = LVL; } if (!R.lv) R.lv = l; if (l > R.lv) { R.lv = l; S.modal = { t: 'lv', lv: l }; } saveR(); }
  xp = function (n) {
    var m = R.boost === today() ? 2 : 1; n = Math.round(n * m); rawXp(n); var c = Math.floor(n / 2); R.coins += c; saveR();
    showToast('+' + n + ' XP · +' + c + ' Baan' + (m > 1 ? ' (2x)' : '')); lvCheck();
  };
  function dayStart() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
  var POOL = ['tasks', 'focus', 'cards', 'galti', 'backlog'];
  var QD = {
    tasks: { t: 'Complete 2 tasks today', n: 2, cur: function () { return tasksOn(today()).filter(isDone).length; } },
    focus: { t: 'Focus for 25 min', n: 25, cur: function () { return Math.max(0, focusTotal() - (R.day.fb || 0)); } },
    cards: { t: 'Review 5 flashcards', n: 5, cur: function () { return R.day.cards || 0; } },
    galti: { t: 'Log 1 mistake in the Mistake Book', n: 1, cur: function () { var s = dayStart(); return errsAll().filter(function (e) { return +e.id >= s; }).length; } },
    backlog: { t: 'Clear 1 backlog item', n: 1, cur: function () { return R.day.backlog || 0; } }
  };
  function todayQuests() { var d = Math.floor(new Date().setHours(0, 0, 0, 0) / 864e5), s = d % 5; return [POOL[s], POOL[(s + 1) % 5], POOL[(s + 3) % 5]]; }
  function activeToday() { return QD.tasks.cur() > 0 || (R.day.cards || 0) > 0 || (R.day.backlog || 0) > 0 || QD.focus.cur() > 0 || QD.galti.cur() > 0; }
  var BADGES = [
    ['first', '🌱', 'Pehla Kadam', 'XP kamao', function () { return (gam().xp || 0) > 0; }],
    ['s3', '🔥', '3 Day Streak', '3 days in a row', function () { return Math.max(R.best, R.streak) >= 3; }],
    ['s7', '🔥', '7 Day Streak', '7 days lagatar', function () { return Math.max(R.best, R.streak) >= 7; }],
    ['s30', '🏔️', '30 Day Streak', '30 days in a row', function () { return Math.max(R.best, R.streak) >= 30; }],
    ['q500', '✅', '500 Qs', '500 questions', function () { return totals().q >= 500; }],
    ['q1000', '🎯', '1000 Qs', '1000 questions', function () { return totals().q >= 1000; }],
    ['lv5', '🏹', 'Dhanurdhar', 'Level 5', function () { return lvl(gam().xp || 0) >= 5; }],
    ['lv10', '👑', 'Arjuna', 'Level 10', function () { return lvl(gam().xp || 0) >= 10; }],
    ['f10', '⏱️', '10 Hours', 'Focus 10 hours', function () { return focusTotal() >= 600; }],
    ['g10', '📕', 'Mistake Warrior', 'Fix 10 mistakes', function () { return errsAll().filter(function (e) { return e.resolved; }).length >= 10; }],
    ['t3', '📝', 'Test Taker', 'Add 3 tests', function () { return S.tests.length >= 3; }],
    ['c7', '🎁', 'Chest Master', 'Open 7 chests', function () { return R.chests >= 7; }]
  ];
  function rwTick() {
    var t = today();
    if (R.day.d !== t) R.day = { d: t, cards: 0, backlog: 0, fb: focusTotal(), claimed: {}, chest: 0 };
    /* Streak ek hi jagah se: activity (planner/focus/check-in). Kavach ek missed din ko active maan leta hai. */
    try {
      var yd = addD(t, -1);
      if (window.arjunaProgress) {
        if (!arjunaProgress.isActive(yd) && R.shields > 0 && arjunaProgress.isActive(addD(yd, -1))) {
          R.shields -= 1; arjunaProgress.markDay(yd); showToast('🛡️ Kavach ne streak bacha li');
        }
        if (activeToday()) arjunaProgress.markDay(t);
      }
    } catch (e) {}
    R.streak = streakN(); R.last = t; R.best = Math.max(R.best || 0, R.streak);
    if (activeToday() && R.days.indexOf(t) < 0) { R.days.push(t); R.days = R.days.slice(-30); }
    BADGES.forEach(function (b) { if (!R.badges[b[0]] && b[4]()) { R.badges[b[0]] = t; R.coins += 25; showToast('🏅 Badge: ' + b[2] + ' · +25 Baan'); } });
    lvCheck();
  }
  function questStrip() {
    var q = todayQuests(), dn = q.filter(function (k) { return QD[k].cur() >= QD[k].n; }).length;
    return '<button class="card qstrip" data-a="go" data-v="rewards"><span class="qi">🎯</span><div><b>Daily quests</b><span>' + dn + '/3 poore' + (R.day.claimed && Object.keys(R.day.claimed).length === 3 && !R.day.chest ? ' · Chest tayyar!' : '') + '</span></div><span class="coin">🏹 ' + R.coins + '</span></button>';
  }
  function rewardsV() {
    var g = gam(), xpv = g.xp || 0, lv = lvl(xpv), into = xpv % LVL, qs = todayQuests(), cl = R.day.claimed || {}, ncl = Object.keys(cl).length;
    var days = []; for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); days.push([ds(d), ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()]]); }
    var wk = days.map(function (x) { var on = R.days.indexOf(x[0]) >= 0; return '<span class="wd' + (on ? ' on' : '') + (x[0] === today() ? ' td' : '') + '"><i>' + (on ? '🔥' : '') + '</i>' + x[1] + '</span>'; }).join('');
    var quests = qs.map(function (k) {
      var q = QD[k], c = Math.min(q.cur(), q.n), done = c >= q.n, got = !!cl[k];
      return '<div class="card qc' + (got ? ' got' : '') + '"><div class="qtx"><b>' + q.t + '</b><div class="bar"><i style="width:' + c / q.n * 100 + '%"></i></div><small>' + c + ' / ' + q.n + ' · +15 XP, +20 Baan</small></div>' + (got ? '<span class="ok">✓</span>' : '<button class="cbtn' + (done ? ' rd' : '') + '" data-a="qclaim" data-q="' + k + '"' + (done ? '' : ' disabled') + '>' + (done ? 'Lo' : '🔒') + '</button>') + '</div>';
    }).join('');
    var chest = '<div class="card chs' + (ncl === 3 && !R.day.chest ? ' rdy' : '') + '"><span class="cic">' + (R.day.chest ? '📭' : '🎁') + '</span><div><b>Daily Chest</b><small>' + (R.day.chest ? 'Today\'s chest is open. Come back tomorrow!' : ncl === 3 ? 'Ready! Open it and win Baan' : 'Teeno quests lo, tab khulega (' + ncl + '/3)') + '</small></div>' + (R.day.chest ? '' : '<button class="cbtn' + (ncl === 3 ? ' rd' : '') + '" data-a="chest"' + (ncl === 3 ? '' : ' disabled') + '>Open</button>') + '</div>';
    var bd = BADGES.map(function (b) { var on = !!R.badges[b[0]]; return '<div class="bdi' + (on ? ' on' : '') + '"><div class="hx' + (on ? '' : ' l') + '">' + (on ? b[1] : '🔒') + '</div><b>' + b[2] + '</b><small>' + b[3] + '</small></div>'; }).join('');
    var shop = '<div class="card shi"><span class="sic">🛡️</span><div><b>Streak Kavach</b><small>Saves one off day · you have ' + R.shields + '/3</small></div><button class="cbtn rd" data-a="buy" data-k="shield">🏹 60</button></div>' +
      '<div class="card shi"><span class="sic">⚡</span><div><b>Double XP · today</b><small>' + (R.boost === today() ? 'Active, all XP is 2x today!' : 'Today\'s XP and Baan are doubled') + '</small></div><button class="cbtn' + (R.boost === today() ? '' : ' rd') + '" data-a="buy" data-k="boost"' + (R.boost === today() ? ' disabled' : '') + '>🏹 120</button></div>' +
      R.inaam.map(function (it) { var p = Math.min(100, Math.round(R.coins / it.cost * 100)); return '<div class="card shi my' + (it.done ? ' got' : '') + '"><span class="sic">🎁</span><div><b>' + esc(it.name) + '</b><div class="bar" style="margin:8px 0 4px"><i style="width:' + (it.done ? 100 : p) + '%"></i></div><small>' + (it.done ? 'Claimed ✓ ' + it.done : R.coins + ' / ' + it.cost + ' Baan') + '</small></div>' + (it.done ? '<button class="cbtn" data-a="inamdel" data-id="' + it.id + '" aria-label="Delete">✕</button>' : '<button class="cbtn' + (R.coins >= it.cost ? ' rd' : '') + '" data-a="inamred" data-id="' + it.id + '">' + (R.coins >= it.cost ? 'Lo!' : '🏹 ' + it.cost) + '</button>') + '</div>'; }).join('');
    return '<div class="top"><div><h1>Inaam</h1><div class="sub">Padho, kamao, jeeto</div></div><span class="chip coin">🏹 ' + R.coins + ' Baan</span></div>' +
      '<div class="card rlv"><div class="hx2"><b>' + lv + '</b></div><div class="lvt"><span class="lbl">' + ttl(lv) + '</span><h3 style="margin:2px 0 0">Level ' + lv + '</h3><div class="bar" style="margin:10px 0 8px"><i style="width:' + into / LVL * 100 + '%"></i></div><div class="sub" style="margin:0">' + into + ' / ' + LVL + ' XP · ' + (lvl(xpv + LVL - into) > 9 ? '' : 'next: ' + ttl(lv + 1)) + '</div></div></div>' +
      '<div class="card rst"><div class="rt"><span class="fl">🔥</span><div><b>' + R.streak + ' day streak</b><small>Best ' + R.best + ' · 🛡️ Kavach ' + R.shields + '</small></div></div><div class="wks">' + wk + '</div></div>' +
      '<h3 class="sh">Today\'s quests</h3>' + quests + chest +
      '<h3 class="sh">Badges <small>' + Object.keys(R.badges).length + '/' + BADGES.length + '</small></h3><div class="bgrid">' + bd + '</div>' +
      '<h3 class="sh">Inaam shop</h3>' + shop + '<button class="pill" style="width:100%;margin:6px 0 10px;padding:14px" data-a="sheet" data-v="inaam">＋ Add my reward (jaise: 1 ghanta gaming)</button><p class="sub" style="text-align:center;margin:4px 0 0">Kaam poora karo, Baan kamao, apna inaam jeeto.</p>';
  }
  function inaamSheet() {
    return '<div class="sheet" data-a="shx"><div class="box"><h3 style="margin:0">Add my reward</h3><input id="inName" placeholder="Inaam kya hai? (jaise: Movie night)"><input id="inCost" type="number" inputmode="numeric" placeholder="Kitne Baan lagenge? (jaise 300)"><button class="btn" data-a="inamsave">Save</button></div></div>';
  }
  var _sh2 = sheet; sheet = function () { return S.sheet === 'inaam' ? inaamSheet() : _sh2(); };
  function modalHtml() {
    var m = S.modal; if (!m) return '';
    var cf = ''; for (var i = 0; i < 18; i++) cf += '<i style="left:' + (Math.random() * 100).toFixed(0) + '%;animation-delay:' + (Math.random() * 0.8).toFixed(2) + 's;background:' + ['#ffc247', '#34e3b0', '#ff6b81', '#6c8cff'][i % 4] + '"></i>';
    if (m.t === 'lv') return '<div class="mdl" data-a="mdlx"><div class="conf">' + cf + '</div><div class="mbox"><div class="hx2 big"><b>' + m.lv + '</b></div><h2>Level ' + m.lv + '!</h2><p>You are now <b>' + ttl(m.lv) + '</b> ho</p><button class="btn" data-a="mdlx">Well done 🎉</button></div></div>';
    return '<div class="mdl" data-a="mdlx"><div class="conf">' + cf + '</div><div class="mbox"><div class="cic big">🎁</div><h2>Chest opened!</h2><p><b>+' + m.coins + ' Baan</b>' + (m.shield ? '<br>🛡️ Bonus: one Streak Shield!' : '') + '</p><button class="btn" data-a="mdlx">Mast! 🙌</button></div></div>';
  }

  /* ===== School syllabus tracker (native) ===== */
  S.ss = 'physics';
  function schProg() { return J('arjunaSchool_prog', {}); }
  function schoolV() {
    var chs = sd()[S.ss] || [], p = schProg(), done = 0;
    var rows = chs.map(function (c, i) {
      var k = 'sch_' + S.ss + '_' + i, d = p[k] || {}, n = (d.theory ? 1 : 0) + (d.notes ? 1 : 0) + (d.ncert ? 1 : 0); done += n;
      return '<div class="card sch"><div class="sh"><b>' + (i + 1) + '. ' + esc(c.name) + '</b><span class="' + SC[S.ss] + '">' + n + '/3</span></div><div class="bar"><i class="bg' + SC[S.ss] + '" style="width:' + n / 3 * 100 + '%"></i></div><div class="stg3">' + [['theory', 'Theory'], ['notes', 'Notes'], ['ncert', 'NCERT']].map(function (s) { return '<button class="' + (d[s[0]] ? 'd' : '') + '" data-a="schtog" data-k="' + k + '" data-s="' + s[0] + '">' + (d[s[0]] ? '✓ ' : '') + s[1] + '</button>'; }).join('') + '</div></div>';
    }).join('');
    var pc = chs.length ? Math.round(done / (chs.length * 3) * 100) : 0, col = S.ss === 'physics' ? '#ff3b54' : S.ss === 'chemistry' ? '#2f7bff' : '#ffc247';
    return '<div class="top"><div><h1>School Syllabus</h1><div class="sub">Board / school tracker</div></div></div><div class="chips">' + SUBS.map(function (s) { return '<button class="chip' + (S.ss === s ? ' on' : '') + '" data-a="sschip" data-v="' + s + '">' + NAME[s] + '</button>'; }).join('') + '</div>' +
      '<div class="card" style="display:flex;align-items:center;gap:16px;margin-bottom:14px">' + ring(pc, 78, 9, col, '<b style="font-size:17px">' + pc + '%</b>') + '<div><b style="font-size:18px">' + NAME[S.ss] + '</b><div class="sub" style="margin-top:2px">' + done + ' / ' + chs.length * 3 + ' steps done</div></div></div>' + rows;
  }

  /* ===== v8: PLANNER (Din / Hafta / Backlog) ===== */
  S.pd = today(); S.pt = 'day'; S.pm = 'time'; S.bf = 'ALL'; S.pw = 0; S.pf = null; S.pdid = null; S.pdd = null; S.cu = { days: 5, sun: true };
  var DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], DAYL = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  var CATS = { Lecture: { unit: 'lectures', q: [1, 2, 3, 4], def: 1, dur: 60 }, DPP: { unit: 'DPP', q: [1, 2, 3], def: 1, dur: 45 }, Questions: { unit: 'questions', q: [10, 20, 25, 50], def: 25, dur: 60 }, Notes: { unit: 'notes', q: [1, 2, 3], def: 1, dur: 30 }, Revision: { unit: 'formulas', q: [5, 10, 20], def: 10, dur: 30 }, Backlog: { unit: 'items', q: [1], def: 1, dur: 45 }, School: { unit: 'school', q: [1], def: 1, dur: 300, noChap: 1 } };
  function toMin(s) { var m = /(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(s || ''); if (!m) return null; var h = +m[1], ap = (m[3] || '').toUpperCase(); if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return h * 60 + (+m[2]); }
  function hhmm(min) { min = ((min % 1440) + 1440) % 1440; return pad(Math.floor(min / 60)) + ':' + pad(min % 60); }
  function slot(t) { if (!t.time) return null; var p = String(t.time).split(/\s*[-–]\s*/), s = toMin(p[0]), e = p[1] ? toMin(p[1]) : null; if (s == null) return null; if (e == null || e <= s) e = s + (t.dur || 45); return [s, e]; }
  function dur(t) { var s = slot(t); return s ? s[1] - s[0] : (t.dur || 45); }
  function hm(m) { m = Math.round(m); var h = Math.floor(m / 60), r = m % 60; return h ? h + 'h' + (r ? ' ' + r + 'm' : '') : r + 'm'; }
  function addD(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return ds(x); }
  function dow(d) { return new Date(d + 'T00:00:00').getDay(); }
  function dlabel(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function weekOf(d, off) { var x = new Date(d + 'T00:00:00'), k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k + off * 7); var s = ds(x), o = []; for (var i = 0; i < 7; i++) o.push(addD(s, i)); return o; }
  function nowMin() { var n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
  function goalH() { return +(localStorage.getItem('ar2plan_goal') || 6); }
  function syncGlobal() {
    var all = [], lo = addD(today(), -2), hi = addD(today(), 45);
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('arjuna_tasks_') === 0) { var d = k.slice(13); if (d >= lo && d <= hi) { try { all = all.concat(JSON.parse(localStorage.getItem(k)) || []); } catch (e) {} } } }
    try { localStorage.setItem('arjunaHUD_tasks', JSON.stringify(all)); localStorage.setItem('arjunaHUD_todo', JSON.stringify(all)); } catch (e) {}
  }
  /* ---- School / Holiday: din ka type aur school ka time ---- */
  function dtMap() { return J('arjuna_daytypes', {}); }
  function dtDef() { return J('arjuna_school_default', null); }
  function dtMin(x) { var m = /(\d{1,2}):(\d{2})/.exec(x || ''); return m ? +m[1] * 60 + +m[2] : null; }
  function dtGet(d) {
    var df = dtDef() || {}, m = dtMap()[d];
    if (m && m.type) return { type: m.type, from: m.from || df.from || '08:00', to: m.to || df.to || '14:30', set: true };
    if (df.on && (df.days || [1, 2, 3, 4, 5, 6]).indexOf(dow(d)) > -1) return { type: 'school', from: df.from || '08:00', to: df.to || '14:30', set: false };
    return { type: '', set: false };
  }
  function dtSlot(d) { var t = dtGet(d); if (t.type !== 'school') return null; var a = dtMin(t.from), b = dtMin(t.to); return a != null && b != null && b > a ? [a, b] : null; }
  function dtSet(d, type) {
    var m = dtMap(), df = dtDef() || {};
    if (!type) delete m[d]; else m[d] = { type: type, from: (m[d] && m[d].from) || df.from || '08:00', to: (m[d] && m[d].to) || df.to || '14:30' };
    localStorage.setItem('arjuna_daytypes', JSON.stringify(m));
  }
  function dtConfigured() { var m = dtMap(), df = dtDef(); return !!(df && df.on) || localStorage.getItem('arjuna_dt_skip') === '1' || weekOf(today(), 0).some(function (d) { return m[d]; }); }
  function dtTag(d) { var t = dtGet(d); return t.type === 'school' ? ' · 🏫 ' + t12(t.from) + '–' + t12(t.to) : t.type === 'holiday' ? ' · 🌴 Holiday' : ''; }
  function dtChange(e) {
    var t = e.target; if (!t) return false;
    if (t.classList && t.classList.contains('dtin')) { var m = dtMap(), d = t.dataset.d; m[d] = m[d] || { type: 'school' }; m[d][t.dataset.k] = t.value; localStorage.setItem('arjuna_daytypes', JSON.stringify(m)); return true; }
    if (t.id === 'dtDf' || t.id === 'dtDt') { var df = dtDef() || { on: false, days: [1, 2, 3, 4, 5, 6] }; df.from = document.getElementById('dtDf').value || df.from || '08:00'; df.to = document.getElementById('dtDt').value || df.to || '14:30'; localStorage.setItem('arjuna_school_default', JSON.stringify(df)); return true; }
    return false;
  }
  function cuWeight(d) { var t = dtGet(d); return t.type === 'holiday' ? 1.6 : t.type === 'school' ? 0.7 : 1; }
  function gaps(d, from) {
    var tk = tasksOn(d).map(slot).filter(Boolean), sc = dtSlot(d); if (sc) tk.push(sc); tk.sort(function (a, b) { return a[0] - b[0]; });
    var cur = Math.max(360, from || 0), e = 1350, g = [];
    tk.forEach(function (x) { if (x[1] <= cur) return; if (x[0] > cur) g.push([cur, Math.min(x[0], e)]); cur = Math.max(cur, x[1]); });
    if (cur < e) g.push([cur, e]); return g.filter(function (x) { return x[1] - x[0] >= 30; });
  }
  function bEst(b) {
    if (b.mins && +b.mins >= 5) return Math.min(480, Math.round(+b.mins * Math.max(1, +b.count || 1) / 5) * 5);
    var s = String(b.task || '').toLowerCase(), m = 0; if (/lecture/.test(s) && !b.lecDone) m += 60; if (/note/.test(s) && !b.notesDone) m += 30; if (/dpp/.test(s) && !b.dppDone) m += 45; if (!m) m = 45;
    return Math.min(180, Math.max(30, Math.round(m * Math.max(1, +b.count || 1) / 15) * 15));
  }
  function bAge(b) { var id = +b.id; return id > 1e12 ? Math.max(0, Math.floor((Date.now() - id) / 864e5)) : 0; }
  function bPend() { return backlog().filter(function (b) { return b.status !== 'done'; }); }
  function qtyLbl(t) { var c = CATS[t.category]; return t.qty ? t.qty + ' ' + (c ? c.unit : '') : (t.category || 'Kaam'); }
  function finishTask(t) {
    try { if (!isDone(t) && t.category === 'Revision' && window.RV) window.RV.markFromTask(t); } catch (e) {}
    if (!isDone(t)) { xp(20); try { syncLectureProgress(t, true); } catch (e) {} if (t.bid) { var a = backlog(); a.forEach(function (b) { if (String(b.id) === String(t.bid) && b.status !== 'done') { b.status = 'done'; b.lecDone = b.notesDone = b.dppDone = true; } }); saveBacklog(a); } }
    t.ldn = { l: true, d: true, n: true }; t.completed = true;
  }
  function mkTask(d, o) {
    var cat = o.cat || 'Lecture', c = CATS[cat] || CATS.Lecture, st = o.start == null ? null : o.start, du = o.dur || c.dur;
    var t = { id: o.id || (Date.now() + Math.floor(Math.random() * 1000)), date: d, sub: NAME[o.sub] || o.sub, chap: o.chap, text: '[' + cat + '] ' + (NAME[o.sub] || o.sub) + ': ' + o.chap, category: cat, ldn: { l: false, d: false, n: false }, completed: false, dur: du, rem: o.rem == null ? 10 : o.rem };
    if (st != null) t.time = hhmm(st) + ' - ' + hhmm(st + du); else t.time = '';
    if (o.qty) { t.qty = o.qty; t.unit = c.unit; } if (o.gid) t.gid = o.gid; if (o.bid) t.bid = o.bid; return t;
  }
  function addTaskTo(d, t) { var l = tasksOn(d); l.push(t); saveTasks(d, l); }
  function nextFree(d, du) { var from = d === today() ? Math.ceil((nowMin() + 10) / 15) * 15 : 0, g = gaps(d, from).filter(function (x) { return x[1] - x[0] >= du; })[0]; return g ? g[0] : null; }

  /* ---- Din ---- */
  function dayStrip() {
    var wk = weekOf(S.pd, 0), t0 = today();
    return '<div class="pl-wk"><button class="pl-ar" data-a="pwk" data-d="-7" aria-label="Pichla hafta">‹</button><div class="pl-days">' + wk.map(function (d, i) {
      var n = tasksOn(d).length, on = d === S.pd;
      return '<button class="pl-d' + (on ? ' on' : '') + (d === t0 ? ' td' : '') + '" data-a="pday" data-d="' + d + '"><small>' + DAYL[(i + 1) % 7] + '</small><b>' + d.slice(8) + '</b>' + (n ? '<i></i>' : '') + '</button>';
    }).join('') + '</div><button class="pl-ar" data-a="pwk" data-d="7" aria-label="Next hafta">›</button></div>';
  }
  function dayV() {
    var d = S.pd, tk = tasksOn(d), tot = 0, dn = 0;
    tk.forEach(function (t) { var m = dur(t); tot += m; if (isDone(t)) dn += m; });
    var timed = tk.filter(slot).sort(function (a, b) { return slot(a)[0] - slot(b)[0]; }), un = tk.filter(function (t) { return !slot(t); });
    var cands = bPend().filter(function (b) { return !b.sd; }).sort(function (a, b) { return bAge(b) - bAge(a); });
    var sum = '<div class="card pl-sum"><div class="pl-sr"><b>' + (tk.length ? (d === today() ? 'Today: ' : '') + hm(tot) + ' plan' : 'This day has no plan') + '</b><span class="G"><b>' + hm(dn) + ' done</b></span></div><div class="bar"><i style="width:' + (tot ? dn / tot * 100 : 0) + '%"></i></div></div>';
    var rows = '', cur = d === today() ? nowMin() : -1, prevEnd = null, used = {};
    function gapRow(a, b) {
      var len = b - a; if (len < 45) return '';
      var c = cands.filter(function (x) { return !used[x.id] && bEst(x) <= len; })[0], sg = '';
      if (c) { used[c.id] = 1; sg = '<span>Add backlog? ' + esc(NAME[String(c.sub).toLowerCase()] || c.sub) + ' · ' + esc(c.chap) + ' (' + hm(bEst(c)) + ')</span><div style="margin-top:8px"><button class="pl-mini" data-a="gapfill" data-s="' + a + '" data-id="' + c.id + '">+ Yahan rakho</button><button class="pl-mini ghost" data-a="padd" data-s="' + a + '" data-du="' + Math.min(len, 60) + '">Add more</button></div>'; }
      else sg = '<span>Want to add something?</span><div style="margin-top:8px"><button class="pl-mini" data-a="padd" data-s="' + a + '" data-du="' + Math.min(len, 60) + '">+ Add plan</button></div>';
      return '<div class="pl-ti"><div class="pl-tm">' + t12(hhmm(a)) + '<small>' + hm(len) + '</small></div><div class="pl-ln"><i class="hol"></i></div><div class="pl-gap"><b>Free time · ' + hm(len) + '</b>' + sg + '</div></div>';
    }
    timed.forEach(function (t) {
      var s = slot(t), sub = tsub(t), c = SC[sub] || 'C', fin = isDone(t), now = cur >= s[0] && cur < s[1] && !fin;
      if (prevEnd != null && s[0] > prevEnd) rows += gapRow(prevEnd, s[0]);
      prevEnd = Math.max(prevEnd || 0, s[1]);
      rows += '<div class="pl-ti"><div class="pl-tm ' + c + '">' + t12(hhmm(s[0])) + '<small>' + hm(s[1] - s[0]) + '</small></div><div class="pl-ln"><i class="bg' + c + '"></i></div><button class="pl-blk ' + c + (fin ? ' dn' : '') + (now ? ' now' : '') + (S.pmulti && (S.psel || []).indexOf(String(t.id)) >= 0 ? ' sel' : '') + '" data-a="' + (S.pmulti ? 'ptog' : 'pdet') + '" data-id="' + t.id + '"><b>' + esc(t.chap || String(t.text || '').replace(/^\[[^\]]*\]\s*/, '')) + '</b><span class="' + c + '">' + esc(NAME[sub] || t.sub) + '</span><div class="pl-bt"><span class="pl-tag">' + esc(qtyLbl(t)) + '</span>' + (fin ? '<span class="G"><b>✓ Done</b></span>' : now ? '<span class="G"><b>● In progress</b></span>' : (t.rem ? '<span class="pl-bell">🔔 ' + t12(hhmm(s[0] - t.rem)) + '</span>' : '')) + '</div></button></div>';
    });
    if (timed.length) { var last = slot(timed[timed.length - 1])[1], from = d === today() ? Math.max(last, Math.ceil((nowMin() + 10) / 15) * 15) : last; if (1320 - from >= 60) rows += gapRow(from, 1320); }
    if (un.length) rows += '<div class="lbl" style="margin:14px 2px 8px">No time set</div>' + un.map(function (t) { var c = SC[tsub(t)] || 'C', fin = isDone(t); return '<button class="pl-un ' + c + (fin ? ' dn' : '') + (S.pmulti && (S.psel || []).indexOf(String(t.id)) >= 0 ? ' sel' : '') + '" data-a="' + (S.pmulti ? 'ptog' : 'pdet') + '" data-id="' + t.id + '"><b>' + esc(t.chap || t.text) + '</b><span>' + esc(qtyLbl(t)) + (fin ? ' · ✓' : '') + '</span></button>'; }).join('');
    if (!tk.length) rows = emp('🗓️', 'This day has no plan', 'Tell me what to do, how much and when. The planner handles the rest.', '＋ Add plan', 'padd', '');
    var bulk = ''; if (S.pmulti) { var nSel = (S.psel || []).length; bulk = '<div class="pbulk"><span>' + nSel + ' chune</span><button data-a="pbulk" data-k="d"' + (nSel ? '' : ' disabled') + '>D · Done</button><button data-a="pbulk" data-k="nd"' + (nSel ? '' : ' disabled') + '>ND</button><button class="ghost" data-a="pmulti">Band</button></div>'; }
    return dayStrip() + sum + '<div class="pl-tl">' + rows + '</div>' + bulk;
  }

  /* ---- Hafta ---- */
  function weekV() {
    var wk = weekOf(today(), S.pw), g = goalH(), data = wk.map(function (d) { var tk = tasksOn(d), s = { P: 0, C: 0, M: 0 }, dn = 0, tot = 0; tk.forEach(function (t) { var m = dur(t); tot += m; if (isDone(t)) dn += m; var k = SC[tsub(t)]; if (k) s[k] += m; }); return { d: d, s: s, tot: tot, dn: dn, n: tk.length }; });
    var planned = 0, done = 0; data.forEach(function (x) { planned += x.tot; done += x.dn; });
    var bk = bPend().reduce(function (a, b) { return a + bEst(b); }, 0), mx = Math.max(g * 60 * 1.2, Math.max.apply(null, data.map(function (x) { return x.tot; }).concat([60])));
    var bars = data.map(function (x, i) {
      var h = x.tot / mx * 100, over = x.tot > g * 60 + 45;
      return '<button class="pl-c" data-a="pday2" data-d="' + x.d + '"><div class="pl-st' + (over ? ' ov' : '') + '" style="height:' + Math.max(x.tot ? 4 : 0, h) + '%">' + ['P', 'C', 'M'].map(function (k) { return x.s[k] ? '<i class="bg' + k + '" style="flex:' + x.s[k] + '"></i>' : ''; }).join('') + '</div><span' + (x.d === today() ? ' class="G"' : '') + '>' + DAYL[(i + 1) % 7] + '</span></button>';
    }).join('');
    var tgtTop = 100 - g * 60 / mx * 100;
    var warn = '', over = data.filter(function (x) { return x.tot > g * 60 + 45 && x.d >= today(); })[0], light = data.filter(function (x) { return x.d >= today() && x.tot < 60; }).sort(function (a, b) { return a.tot - b.tot; })[0];
    if (over) warn += '<div class="pl-warn">⚠️<span><b>' + DAYN[dow(over.d)] + ' me ' + hm(over.tot) + ' done.</b> Daily target ' + g + 'h hai. Shift a task to another day?</span><button class="pl-mini" data-a="pshift" data-d="' + over.d + '">Shift</button></div>';
    if (light) warn += '<div class="pl-warn ok">💡<span><b>' + DAYN[dow(light.d)] + ' is almost empty.</b> Yahan backlog catch-up rakh sakte ho.</span><button class="pl-mini" data-a="pcu">Catch-up</button></div>';
    if (!warn) warn = '<div class="pl-warn ok">✅<span><b>Week is balanced.</b> No day is overloaded.</span></div>';
    return '<div class="pl-wnav"><button class="pl-ar" data-a="pwv" data-d="-1">‹</button><b>' + dlabel(wk[0]) + ' – ' + dlabel(wk[6]) + '</b><button class="pl-ar" data-a="pwv" data-d="1">›</button></div>' +
      '<div class="stats"><div><b>' + hm(planned) + '</b><span>Plan</span></div><div><b class="G">' + hm(done) + '</b><span>Done</span></div><div><b class="P">' + hm(bk) + '</b><span>Backlog</span></div></div>' +
      '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><span class="lbl">Daily hours</span><button class="pl-mini ghost" data-a="pgoal">Target ' + g + 'h ✎</button></div><div class="pl-chart"><div class="pl-tg" style="top:' + tgtTop + '%"><span>' + g + 'h</span></div>' + bars + '</div><div class="pl-lg"><span class="P">● Physics</span><span class="C">● Chemistry</span><span class="M">● Maths</span></div></div><div style="margin-top:12px">' + warn + '</div>';
  }

  /* ---- Backlog manager ---- */
  function backlogV2() {
    var all = bPend(), tot = all.reduce(function (a, b) { return a + bEst(b); }, 0), by = { physics: 0, chemistry: 0, maths: 0 }, old = 0, mid = 0, nw = 0;
    all.forEach(function (b) { var s = String(b.sub).toLowerCase(); if (by[s] != null) by[s] += bEst(b); var a = bAge(b); if (a >= 3) old++; else if (a >= 1) mid++; else nw++; });
    var list = all.filter(function (b) { return S.bf === 'ALL' || S.bf === 'OLD' || String(b.sub).toLowerCase() === S.bf; });
    if (S.bf === 'OLD') list = list.slice().sort(function (a, b) { return bAge(b) - bAge(a); });
    var mxs = Math.max.apply(null, [by.physics, by.chemistry, by.maths, 1]), arc = all.length ? Math.round(old / all.length * 100) : 0;
    var chips = [['ALL', 'Sab'], ['OLD', 'Sabse purane'], ['physics', 'Physics'], ['chemistry', 'Chem'], ['maths', 'Maths']].map(function (x) { return '<button class="chip' + (S.bf === x[0] ? ' on' : '') + '" data-a="pbf" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    var rows = list.map(function (b) {
      var s = String(b.sub).toLowerCase(), c = SC[s] || 'C', a = bAge(b), tag = '<span class="pl-age ' + (a >= 3 ? '' : a >= 1 ? 'o' : 'n') + '">' + (a ? a + ' din' : 'Aaj') + '</span>';
      var act = b.sd ? '<span class="pl-sch">📅 ' + (b.sd === today() ? 'Aaj' : dlabel(b.sd)) + (b.st ? ' · ' + t12(b.st) : '') + '</span>' : '<button class="pl-mini" data-a="bplan" data-id="' + b.id + '" data-w="0">Today</button><button class="pl-mini" data-a="bplan" data-id="' + b.id + '" data-w="1">Tomorrow</button>';
      return '<div class="pl-bi ' + c + '"><div class="pl-bx"><b>' + esc(b.chap) + ' · ' + esc(String(b.task || '').replace(/\s*\(Qty:.*\)/, '')) + '</b><small>' + esc(NAME[s] || b.sub) + ' · ' + hm(bEst(b)) + ' · Qty ' + (b.count || 1) + '</small></div>' + tag + '<div class="pl-ba">' + act + '<button class="pl-ok" data-a="pbdone" data-id="' + b.id + '" aria-label="Mark complete">✓</button></div></div>';
    }).join('') || emp('🎉', all.length ? 'Nothing in this filter' : 'No backlog', all.length ? 'Try another filter.' : 'Well done! All clear.', all.length ? '' : '＋ Add backlog', 'sheet', 'backlog');
    return '<div class="card"><div class="pl-hl"><div class="pl-rg" style="background:conic-gradient(var(--red) 0 ' + arc + '%,rgba(255,255,255,.1) 0)"><div><b>' + hm(tot) + '</b>left</div></div><div style="flex:1;min-width:0">' + [['physics', 'Physics', 'P'], ['chemistry', 'Chemistry', 'C'], ['maths', 'Maths', 'M']].map(function (x) { return '<div class="pl-sb"><span>' + x[1] + '</span><div class="bar"><i class="bg' + x[2] + '" style="width:' + by[x[0]] / mxs * 100 + '%"></i></div><b>' + hm(by[x[0]]) + '</b></div>'; }).join('') + '</div></div><div class="pl-ag"><span class="P"><b>' + old + '</b> 3+ days old</span><span class="M"><b>' + mid + '</b> 1-2 days</span><span class="G"><b>' + nw + '</b> naye</span></div></div>' +
      '<div class="chips">' + chips + '</div>' + rows + (all.length ? '<button class="btn pl-auto" data-a="pcu">⚡ Auto-schedule (Catch-up plan)</button>' : '');
  }

  function plannerV() {
    var seg = [['day', 'Din'], ['week', 'Hafta'], ['backlog', 'Backlog']].map(function (t) { return '<button class="seg' + (S.pt === t[0] ? ' on' : '') + '" data-a="ptab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    var sub = S.pt === 'day' ? dlabel(S.pd) + dtTag(S.pd) : S.pt === 'week' ? 'Weekly load' : bPend().length + ' items left';
    var right = '<button class="chip ico" data-a="schoolsheet" aria-label="School" title="School">🏫</button><button class="chip ico" data-a="pclr" aria-label="Clear" title="Clear by date">🗑</button>' + (S.pt === 'day' ? '<button class="chip ico" data-a="pmode" aria-label="View" title="Cards / Timeline">' + (S.pm === 'time' ? '🃏' : '⏱') + '</button>' : '');
    var body;
    if (S.pt === 'week') body = weekV(); else if (S.pt === 'backlog') body = backlogV2();
    else if (S.pm === 'cards' && S.pd === today()) { body = dayStrip() + plan().replace(/^<div class="top">.*?<\/span><\/div>/s, '').replace(/<div style="margin-top:20px"><button class="pill" data-a="go" data-v="backlog">.*$/s, ''); }
    else body = dayV();
    return '<div class="top"><div><h1>My Planner</h1><div class="sub">' + sub + '</div></div>' + right + '</div><div class="segs">' + seg + '</div>' + body + '<button class="fab" data-a="' + (S.pt === 'backlog' ? 'sheet' : 'padd') + '" data-v="backlog" aria-label="Add">+</button>';
  }

  /* ---- Add / edit sheet ---- */
  function pfNew(d, st, du) {
    var c = CATS.Questions, f = { id: null, date: d, sub: 'physics', chap: ((sd().physics || [])[0] || {}).name || '', cat: 'Questions', qty: c.def, dur: du || c.dur, rep: 'once', days: [1, 2, 3, 4, 5], rem: true, bid: null, custom: false };
    f.start = st != null ? st : (nextFree(d, f.dur) != null ? nextFree(d, f.dur) : 1080); return f;
  }
  function pfConflict(f) {
    var a = f.start, b = f.start + f.dur, hit = null;
    tasksOn(f.date).forEach(function (t) { if (String(t.id) === String(f.id)) return; var s = slot(t); if (s && s[0] < b && s[1] > a && !hit) hit = t; });
    var sc = dtSlot(f.date); if (!hit && sc && sc[0] < b && sc[1] > a) hit = { chap: 'School time', text: 'School time', time: hhmm(sc[0]) + ' - ' + hhmm(sc[1]), category: 'School' };
    return hit;
  }
  function bkPending(sub) {
    var key = String(sub || '').toLowerCase(), chaps = [], count = {}, items = [];
    backlog().forEach(function (b) { if (String(b.sub || '').toLowerCase() === key && b.status !== 'done') { items.push(b); if (chaps.indexOf(b.chap) < 0) chaps.push(b.chap); count[b.chap] = (count[b.chap] || 0) + 1; } });
    return { chaps: chaps, count: count, items: items };
  }
  function paddSheet() {
    var f = S.pf; if (!f) return ''; var cc = CATS[f.cat], hit = pfConflict(f), td = today(), tm = addD(td, 1);
    var pend = bkPending(f.sub);
    var revList = (f.cat === 'Revision' && window.RV) ? window.RV.theoryDone(f.sub) : null;
    var ch = f.cat === 'Revision' ? (revList && revList.length ? revList.map(function (c) { return '<option' + (c.name === f.chap ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') : '<option value="">No theory-complete chapter in this subject</option>')
      : f.cat === 'Backlog'
      ? (pend.chaps.length ? pend.chaps.map(function (c) { return '<option' + (c === f.chap ? ' selected' : '') + '>' + esc(c) + ' (' + pend.count[c] + ' left)</option>'; }).join('') : '<option value="">No backlog in this subject</option>')
      : (sd()[f.sub] || []).map(function (c) { return '<option' + (c.name === f.chap ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('');
    var rep = [['once', 'Just one day'], ['daily', 'Roz'], ['weekdays', 'Mon-Fri'], ['custom', 'Custom']].map(function (r) { return '<button class="chip' + (f.rep === r[0] ? ' on' : '') + '" data-a="pf" data-k="rep" data-v="' + r[0] + '">' + r[1] + '</button>'; }).join('');
    return '<div class="sheet" data-a="shx"><div class="box pl-box"><h3 style="margin:0">' + (f.id ? 'Plan badlo' : 'What to do?') + '</h3>' +
      '<div class="fld"><span class="lbl">Day</span><div class="chips" style="margin:0"><button class="chip' + (f.date === td ? ' on' : '') + '" data-a="pf" data-k="date" data-v="' + td + '">Today</button><button class="chip' + (f.date === tm ? ' on' : '') + '" data-a="pf" data-k="date" data-v="' + tm + '">Tomorrow</button><input id="pfDate" type="date" value="' + f.date + '" class="pl-in"></div></div>' +
      '<div class="chips" style="margin:12px 0 0">' + SUBS.map(function (s) { return '<button class="chip' + (f.sub === s ? ' on' : '') + '" data-a="pf" data-k="sub" data-v="' + s + '">' + NAME[s] + '</button>'; }).join('') + '</div>' +
      '<div class="fld"><span class="lbl">Chapter</span><select id="pfChap">' + ch + '</select></div>' +
      '<div class="fld"><span class="lbl">What (pick more than one)</span><div class="chips" style="margin:0">' + Object.keys(CATS).map(function (k) { return '<button class="chip' + ((f.cats || [f.cat]).indexOf(k) >= 0 ? ' on' : '') + '" data-a="pf" data-k="cat" data-v="' + k + '">' + k + '</button>'; }).join('') + '</div></div>' +
      '<div class="fld"><span class="lbl">How much (' + cc.unit + ')</span><div class="pl-stp"><button data-a="pq" data-d="-1" aria-label="Kam">−</button><div class="v">' + f.qty + ' ' + cc.unit + '</div><button data-a="pq" data-d="1" aria-label="Zyada">+</button></div><div class="chips" style="margin:8px 0 0">' + cc.q.map(function (q) { return '<button class="chip' + (f.qty === q ? ' on' : '') + '" data-a="pf" data-k="qty" data-v="' + q + '">' + q + '</button>'; }).join('') + '</div></div>' +
      '<div class="fld"><span class="lbl">Kab · kitni der</span><div style="display:flex;gap:8px;align-items:center"><input id="pfTime" type="time" value="' + hhmm(f.start) + '" class="pl-in" style="width:126px"><div class="chips" style="margin:0;flex:1">' + ((f.cat === 'School' ? [240, 300, 360, 420] : [30, 45, 60, 90, 120]).concat([].indexOf.call(f.cat === 'School' ? [240, 300, 360, 420] : [30, 45, 60, 90, 120], f.dur) < 0 ? [f.dur] : []).map(function (m) { return '<button class="chip' + (f.dur === m ? ' on' : '') + '" data-a="pf" data-k="dur" data-v="' + m + '">' + (m < 60 ? m + 'm' : m === 60 ? '1h' : m === 90 ? '90m' : m === 120 ? '2h' : m + 'm') + '</button>'; }).join('') + '<button class="chip" data-a="pcust">✎ Custom</button>') + '</div></div></div>' +
      (f.id ? '' : '<div class="fld"><span class="lbl">Repeat</span><div class="chips" style="margin:0">' + rep + '</div>' + (f.rep === 'custom' ? '<div class="chips" style="margin:8px 0 0">' + [1, 2, 3, 4, 5, 6, 0].map(function (n) { return '<button class="chip' + (f.days.indexOf(n) >= 0 ? ' on' : '') + '" data-a="pday3" data-v="' + n + '">' + DAYN[n] + '</button>'; }).join('') + '</div>' : '') + '</div>') +
      '<button class="pl-sw" data-a="prem"><span>🔔 Remind me 10 min before</span><i class="' + (f.rem ? 'on' : '') + '"></i></button>' +
      '<div class="pl-conf ' + (hit ? 'bad' : '') + '">' + (hit ? '⚠️ <b>' + t12(hhmm(slot(hit)[0])) + '</b> par "' + esc(hit.chap || hit.text) + '" clashes with this. You can still add it.' : '<b class="G">✓ Time is free</b><br>' + dlabel(f.date) + ' · ' + t12(hhmm(f.start)) + ' – ' + t12(hhmm(f.start + f.dur)) + ' · ' + esc(NAME[f.sub]) + ' · ' + f.qty + ' ' + cc.unit) + '</div>' +
      '<button class="btn" data-a="psave">' + (f.id ? 'Save changes' : 'Add to planner') + '</button></div></div>';
  }
  function pfDraw() { var el = root.querySelector('.sheet'); if (!el) return; var bx = el.querySelector('.box'), y = bx ? bx.scrollTop : 0, tmp = document.createElement('div'); tmp.innerHTML = paddSheet(); el.replaceWith(tmp.firstChild); var nb = root.querySelector('.sheet .box'); if (nb) nb.scrollTop = y; }
  function pdetSheet() {
    var l = tasksOn(S.pdd), t = l.filter(function (x) { return String(x.id) === String(S.pdid); })[0]; if (!t) return '';
    var s = slot(t), c = SC[tsub(t)] || 'C', ld = t.ldn || { l: false, d: false, n: false };
    return '<div class="sheet" data-a="shx"><div class="box pl-box"><div class="pl-dh"><div><span class="pl-tag ' + c + '">' + esc(NAME[tsub(t)] || t.sub) + '</span><h3 style="margin:8px 0 2px">' + esc(t.chap || t.text) + '</h3><div class="sub" style="margin:0">' + dlabel(S.pdd) + (s ? ' · ' + t12(hhmm(s[0])) + ' – ' + t12(hhmm(s[1])) : '') + '</div></div></div>' +
      '<div class="pl-dq"><span>' + esc(t.category || 'Kaam') + '</span><b>' + esc(qtyLbl(t)) + '</b>' + (t.bid ? '<em>From backlog</em>' : '') + (t.gid ? '<em>Repeat</em>' : '') + '</div>' +
      '<div class="ldn" style="margin:6px 0"><button class="' + (isDone(t) ? 'd' : '') + '" data-a="pdnd" data-k="d">D · Done</button><button class="' + (isDone(t) ? '' : 'd') + '" data-a="pdnd" data-k="nd">ND · Not done</button></div><div class="sub" style="margin:4px 2px 8px">' + (isDone(t) ? '✓ This task is done' : 'Still pending') + '</div>' +
      '<div class="pl-act"><button class="btn" data-a="pfin">' + (isDone(t) ? '↺ Reopen' : '✓ Mark done (+20 XP)') + '</button></div><div class="pl-act2"><button class="pill" data-a="pmove" data-d="1">⏭ Do tomorrow</button><button class="pill" data-a="pedit">✎ Badlo</button><button class="pill r" data-a="pdel" data-all="0">🗑 Delete</button></div>' + (t.gid ? '<button class="pill r" style="margin-top:8px;width:100%" data-a="pdel" data-all="1">Delete whole series</button>' : '') + '</div></div>';
  }

  /* ---- Catch-up ---- */
  function cuPlan(days, skipSun) {
    var items = bPend().filter(function (b) { return !b.sd; }).sort(function (a, b) { return bAge(b) - bAge(a); }).map(function (b) { return { b: b, est: bEst(b) }; }), total = items.reduce(function (a, x) { return a + x.est; }, 0);
    var cand = [], dd = nowMin() < 1200 ? today() : addD(today(), 1), g0 = 0;
    while (cand.length < 21 && g0++ < 80) { if (skipSun && dow(dd) === 0 && dtGet(dd).type !== 'holiday') { dd = addD(dd, 1); continue; } cand.push(dd); dd = addD(dd, 1); }
    var wsum = cand.slice(0, days).reduce(function (a, x) { return a + cuWeight(x); }, 0) || 1, base = Math.max(30, Math.ceil(total / wsum / 15) * 15);
    var out = [], left = total, burn = [total];
    for (var ci = 0; ci < cand.length && (out.length < days || items.length); ci++) {
      var d = cand[ci], w = ci < days ? cuWeight(d) : 1, budget = Math.max(30, Math.round(base * w / 15) * 15);
      var g = gaps(d, d === today() ? Math.ceil((nowMin() + 15) / 15) * 15 : 0), blocks = [];
      for (var i = 0; i < items.length && budget > 0; ) {
        var it = items[i], gi = -1; for (var k = 0; k < g.length; k++) if (g[k][1] - g[k][0] >= it.est) { gi = k; break; }
        if (gi < 0 || (blocks.length && it.est > budget + 20)) { i++; continue; }
        blocks.push({ b: it.b, start: g[gi][0], dur: it.est }); g[gi][0] += it.est; budget -= it.est; left -= it.est; items.splice(i, 1);
      }
      out.push({ d: d, blocks: blocks }); burn.push(Math.max(0, left));
    }
    return { days: out, burn: burn, total: total, per: base, left: items };
  }
  function pcuSheet() {
    var c = S.cu, p = cuPlan(c.days, c.sun), W = 300, H = 88, mx = Math.max(p.total, 1);
    var pts = p.burn.map(function (v, i) { return (6 + i / Math.max(1, p.burn.length - 1) * (W - 12)).toFixed(1) + ',' + (10 + (1 - v / mx) * (H - 24) + (v / mx) * 0).toFixed(1); });
    var yv = p.burn.map(function (v) { return 10 + (1 - v / mx) * 0 + (1 - (1 - v / mx)) * 0; });
    var poly = p.burn.map(function (v, i) { return (6 + i / Math.max(1, p.burn.length - 1) * (W - 12)).toFixed(1) + ',' + (8 + (1 - v / mx) * (H - 20)).toFixed(1); }).join(' ');
    var placed = 0; p.days.forEach(function (x) { placed += x.blocks.length; });
    return '<div class="sheet" data-a="shx"><div class="box pl-box"><h3 style="margin:0">Catch-up plan</h3><div class="sub" style="margin:2px 0 8px">Backlog kab tak clear karna hai?</div>' +
      '<div class="segs" style="margin:6px 0 12px">' + [3, 5, 7, 10].map(function (n) { return '<button class="seg' + (c.days === n ? ' on' : '') + '" data-a="cud" data-v="' + n + '">' + n + ' days</button>'; }).join('') + '</div>' +
      '<div class="card"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px"><div><div class="lbl">Daily for backlog</div><div class="pl-big">' + hm(p.per) + '</div></div><div class="sub" style="text-align:right;margin:0">' + hm(p.total) + ' ÷ ' + c.days + ' days<br>new tasks won\'t break</div></div>' +
      '<svg class="pl-bd" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><line x1="6" y1="8" x2="294" y2="' + (H - 12) + '" stroke="rgba(255,200,87,.7)" stroke-width="2" stroke-dasharray="5 5"/><polyline fill="none" stroke="var(--green)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" points="' + poly + '"/></svg><div style="display:flex;justify-content:space-between;font-size:11px;color:var(--sub)"><span>Today: ' + hm(p.total) + '</span><span>' + (p.left.length ? hm(p.left.reduce(function (a, x) { return a + x.est; }, 0)) + ' bacha' : 'Ant: 0h ✓') + '</span></div></div>' +
      '<div class="lbl" style="margin:14px 0 6px">Preview · in free slots</div>' + (p.days.map(function (x) { return '<div class="pl-pv"><b>' + dlabel(x.d) + '</b><div class="chips" style="margin:6px 0 0">' + (x.blocks.length ? x.blocks.map(function (b) { var k = SC[String(b.b.sub).toLowerCase()] || 'C'; return '<span class="chip pl-pc ' + k + '">' + t12(hhmm(b.start)) + ' · ' + esc(NAME[String(b.b.sub).toLowerCase()] || b.b.sub).slice(0, 4) + ' · ' + hm(b.dur) + '</span>'; }).join('') : '<span class="sub" style="margin:0">Nothing this day</span>') + '</div></div>'; }).join('') || '<div class="empty">No backlog.</div>') +
      (p.left.length ? '<div class="pl-warn">⚠️<span><b>' + p.left.length + ' item(s) found no room.</b> Pick more days or add free time.</span></div>' : '') +
      '<button class="pl-sw" data-a="cus"><span>Sunday off (schedule nothing)</span><i class="' + (c.sun ? 'on' : '') + '"></i></button>' +
      '<button class="btn" style="margin-top:12px' + (placed ? '' : ';opacity:.5') + '" data-a="cuok">' + (placed ? 'Add to planner (' + placed + ' tasks)' : 'Nothing to add') + '</button></div></div>';
  }
  var _sheet8 = sheet;
  sheet = function () { return S.sheet === 'padd' ? paddSheet() : S.sheet === 'pdet' ? pdetSheet() : S.sheet === 'pcu' ? pcuSheet() : _sheet8(); };
  function pwkSheet() {
    var wk = weekOf(today(), 0), df = dtDef() || { on: false, from: '08:00', to: '14:30', days: [1, 2, 3, 4, 5, 6] };
    var rows = wk.map(function (d) {
      var t = dtGet(d), tp = t.type;
      return '<div class="card" style="margin-bottom:8px;padding:10px 12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>' + dlabel(d) + (d === today() ? ' · Today' : '') + '</b><div class="chips" style="margin:0">' +
        [['school', '🏫 School'], ['holiday', '🌴 Holiday']].map(function (x) { return '<button class="chip' + (tp === x[0] ? ' on' : '') + '" data-a="dtt" data-d="' + d + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
        (tp === 'school' ? '<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><span class="sub" style="margin:0">School</span><input type="time" class="pl-in dtin" data-d="' + d + '" data-k="from" value="' + t.from + '" style="width:112px"><span>→</span><input type="time" class="pl-in dtin" data-d="' + d + '" data-k="to" value="' + t.to + '" style="width:112px"></div>' : tp === 'holiday' ? '<div class="sub" style="margin:6px 0 0">Whole day free: more backlog will be scheduled</div>' : '') + '</div>';
    }).join('');
    return '<div class="sheet" data-a="shx"><div class="box pl-box"><h3 style="margin:0">School / Holiday</h3><div class="sub" style="margin:2px 0 10px">Har din batao. School ke time par koi kaam nahi lagega, holiday par zyada backlog.</div>' + rows +
      '<div class="lbl" style="margin:12px 0 6px">Daily school timing (every week)</div><div style="display:flex;gap:8px;align-items:center"><input id="dtDf" type="time" class="pl-in" value="' + (df.from || '08:00') + '" style="width:112px"><span>→</span><input id="dtDt" type="time" class="pl-in" value="' + (df.to || '14:30') + '" style="width:112px"></div>' +
      '<button class="pl-sw" data-a="dtdays"><span>Mon-Sat har hafte school (automatic)</span><i class="' + (df.on ? 'on' : '') + '"></i></button>' +
      '<button class="btn" style="margin-top:12px" data-a="dtgo">Make backlog plan →</button><button class="btn ghost" style="margin-top:8px" data-a="dtskip">School nahi hai, skip</button></div></div>';
  }
  var _sheet9 = sheet;
  function clrSheet() {
    var td = today(), to = addD(td, 6);
    return '<div class="sheet" data-a="shx"><div class="box pl-box"><h3 style="margin:0">Clear tasks by date</h3><div class="sub" style="margin:4px 0 12px">Date range chuno. Is range ke sab tasks delete ho jayenge.</div>' +
      '<div class="lbl">From</div><input type="date" id="clrF" class="pl-in" value="' + td + '" style="width:100%">' +
      '<div class="lbl" style="margin-top:10px">To</div><input type="date" id="clrT" class="pl-in" value="' + to + '" style="width:100%">' +
      '<button class="btn" style="margin-top:14px;background:#ff5b6e" data-a="pclrgo">🗑 Delete tasks in this range</button><button class="btn ghost" style="margin-top:8px" data-a="pclrx">Cancel</button></div></div>';
  }
  sheet = function () { return S.sheet === 'pclr' ? clrSheet() : S.sheet === 'pwk' ? pwkSheet() : _sheet9(); };
  var _go8 = go; go = function (v) { if (v === 'backlog') { S.pt = 'backlog'; v = 'plan'; } _go8(v); };

  var VIEWS = { home: home, plan: plannerV, backlog: backlogScr, cards: cards, progress: progress, rank: rank, me: me, ai: ai, chapter: chapterV3, focus: focusV, practice: practiceV, more: function () { return moreV(); }, school: schoolV, rewards: rewardsV, lofi: lofiV, rewards: rewardsV, errors: errorV, revision: function () { return '<div id="rv-body"></div>'; }, tests: testsV, formulas: formulasV, settings: settingsV };
  window.arjunaStats = { totals: totals, hoursWeek: hoursWeek };
  window.arjunaGo = function (v) { go(v); };
  window.arjunaPlanner = { cuPlan: cuPlan, dtGet: dtGet, dtSlot: dtSlot, gaps: gaps };
  VIEWS.calc = function () { return '<div id="af-calc-body"></div>'; };
  VIEWS.autopilot = function () { return '<div id="af-auto-body"></div>'; };
  VIEWS.testseries = function () { return '<div id="af-test-body"></div>'; };
  VIEWS.focuslock = function () { return '<div id="fl-body"></div>'; };
  VIEWS.doubt = function () { return '<div id="ds-body"></div>'; };
  VIEWS.report = function () { return '<div id="wr-body"></div>'; };
  VIEWS.exam = function () { return '<div id="em-body"></div>'; };
  VIEWS.qbank = function () { return '<div id="qb-body"></div>'; };
  function render() {
    if (!root) return;
    try { rwTick(); } catch (e) {}
    try { var th = localStorage.getItem('ar2theme'); root.classList.toggle('dh', th === 'dhanush'); root.classList.toggle('au', th === 'aurora'); } catch (e) {}
    var keep = root.querySelector('.scr'), top = (keep && S.last === S.scr) ? keep.scrollTop : 0, _l = (S.last = S.scr), q = document.getElementById('ar2q'), qv = q ? q.value : '';
    root.innerHTML = '<div class="scr">' + (SUBSET.indexOf(S.scr) >= 0 && S.stack.length ? '<button class="bk2" data-a="bk">‹ Wapas</button>' : '') + (VIEWS[S.scr] || home)() + '</div>' + (S.splash ? '' : miniPl() + aiPill()) + nav() + sheet() + modalHtml() + (S.lb ? '<div class="lbx" data-a="lbx"><img src="' + S.lb + '" alt="Photo"><span>✕</span></div>' : '') + (S.splash ? splash() : '');
    root.classList.toggle('hasmini', !!root.querySelector('.minipl'));
    var sc = root.querySelector('.scr'); if (sc) sc.scrollTop = top;
    var nq = document.getElementById('ar2q'); if (nq && qv) nq.value = qv;
    if (S.scr === 'rank') mirror();
    if (window.afMount) { try { window.afMount(S.scr); } catch (e) { console.error(e); } }
    hydrate(); refreshVn();
  }
  function mirror() {
    var src = document.getElementById('leaderboardListContainer'), dst = document.getElementById('ar2lb');
    if (src && dst && src.innerHTML.trim()) { dst.innerHTML = src.innerHTML; }
  }
  function go(v) { S.scr = v; S.flip = false; if (v === 'tests') loadTests(); if (v === 'rank') { try { switchTab('leaderboard'); } catch (e) {} } render(); }

  var _go = go;
  go = function (v) {
    if (SUBSET.indexOf(v) >= 0) { if (!S.popping && S.scr !== v) S.stack.push(S.scr); } else S.stack = [];
    _go(v);
  };
  /* ---- AI (local jawab) ---- */
  function answer(t) {
    var s = t.toLowerCase(), tk = tasksOn(today()), pend = tk.filter(function (x) { return !isDone(x); });
    if (/plan|kaam|aaj/.test(s)) return pend.length ? 'Today ' + pend.length + ' tasks left.\n' + pend.slice(0, 4).map(function (x, i) { return (i + 1) + '. ' + (x.chap || x.text) + (x.time ? ' (' + t12(String(x.time).split('-')[0]) + ')' : ''); }).join('\n') : (tk.length ? 'All of today\'s tasks are done. Well done!' : 'Today\'s plan is empty. Plan screen par + tap + to add a task.');
    if (/backlog/.test(s)) { var b = backlog().filter(function (x) { return x.status !== 'done'; }); return b.length ? 'Backlog has ' + b.length + ' items left. First: ' + b[0].chap + '.' : 'No backlog left.'; }
    if (/formula/.test(s)) { try { var a = getAllFormulasCombined(), f = a[Math.floor(Math.random() * a.length)]; return f.chapter + ': ' + f.formula; } catch (e) {} return 'No formulas available yet.'; }
    return null;
  }
  /* Arjuna AI: sawal ka jawab Gemini proxy se aata hai (key server par, phone mein nahi).
     Phone se abhi ka IST time + student ka live status jata hai. Timeout/retry, cooldown, aur AI na chale to local jawab. */
  var AIP = 'https://jrvqowyvcyjmmkcbdgui.supabase.co/functions/v1/gemini-proxy', AIPUB = 'sb_publishable_ihkj6vC52LESilX72TIMwQ_d24CaOY4';
  var AI_TIMEOUT = 30000, AI_COOL = 'ar2aiCooldownUntil';
  S.aiBusy = false; S.aiImg = null;

  function nowLine() {
    try { return new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) + ' IST'; }
    catch (e) { return new Date().toString(); }
  }
  function liveCtx() {
    var out = [];
    try {
      var tk = tasksOn(today()), pend = tk.filter(function (x) { return !isDone(x); });
      out.push('Today\'s tasks: ' + tk.length + ' total, ' + pend.length + ' left' + (pend.length ? ' (' + pend.slice(0, 5).map(function (x) { return x.chap || x.text; }).join(', ') + ')' : ''));
    } catch (e) {}
    try { out.push('Backlog left: ' + backlog().filter(function (x) { return x.status !== 'done'; }).length); } catch (e) {}
    return out.join('\n');
  }
  function cooldownLeft() { try { return Math.max(0, (+localStorage.getItem(AI_COOL) || 0) - Date.now()); } catch (e) { return 0; } }
  function setCooldown(ms) { try { localStorage.setItem(AI_COOL, String(Date.now() + ms)); } catch (e) {} }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function post(body) {
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, AI_TIMEOUT);
    return fetch(AIP, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: AIPUB, Authorization: 'Bearer ' + AIPUB }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j || {} }; }); })
      .then(function (res) { clearTimeout(timer); return res; }, function (err) { clearTimeout(timer); throw err; });
  }

  function aiChat(t, img) {
    var ctx = S.chat.slice(-6).map(function (m) { return (m[0] === 'u' ? 'Student: ' : 'Arjuna: ') + m[1]; }).join('\n');
    var prompt = 'Current time: ' + nowLine() + '\n' +
      'Student live status:\n' + liveCtx() + '\n\n' +
      'You are Arjuna, a JEE tutor and study buddy. Answer in short, clear, simple English (4-6 lines). If the question asks for current infont/latest info maangta hai aur tumhe pakka nahi pata, to saaf bolo. Purani date ya purane fact pe bharosa mat karo.\n\n' +
      'Student\'s question: ' + t + '\n\nPichli baatcheet:\n' + ctx;
    var body = { task: 'research', prompt: prompt, search: true };
    if (img) {
      body.prompt = 'You are Arjuna, a JEE tutor. The student sent a photo.\n1) First, in one line, say what question or problem is in the photo.\n2) Phir poora solution step by step do: har step me concept ya formula aur calculation likho, chhote steps me.\n3) Aakhir me alag line me "Final Answer:" likho.\nAgar photo dhundhli ya adhoori hai to saaf batao ki kya dikh nahi raha. Answer in simple English. Math simple text me likho, markdown ya LaTeX ke symbols ($ ** #) mat use karo.\nStudent ka sawal ya note: ' + (t || 'none');
      body.image_base64 = img.b64; body.mime = img.mime; delete body.search;
    }
    function attempt(n) {
      return post(body).then(function (res) {
        if (res.ok) { var tx = res.j.text || ''; return img ? tx.replace(/\*\*/g, '').replace(/^#+\s*/gm, '') : tx; }
        var e = new Error(res.j.error || ('status ' + res.status));
        e.kind = res.j.kind || ''; e.status = res.status; e.retryAfter = res.j.retryAfter || 0;
        var transient = res.status === 503 || res.status === 429 || res.status >= 500;
        if (n < 2 && transient && e.kind !== 'quota_daily') return wait(1500).then(function () { return attempt(n + 1); });
        throw e;
      }, function (err) {
        if (n < 2) return wait(1500).then(function () { return attempt(n + 1); });
        throw err;
      });
    }
    return attempt(1);
  }

  function fallbackText(t, why, code) {
    var local = answer(t);
    var msg = why === 'limit' ? 'AI free limit is used up for now. Ask again later.' : 'AI is busy or the network is slow. Try again shortly.' + (code ? ' [debug: ' + code + ']' : '');
    return local ? local + '\n\n(' + msg + ')' : msg;
  }

  function ask(t) {
    t = (t || '').trim(); var img = S.aiImg; if (!t && !img) return;
    S.chat.push(img ? ['u', t || 'Solve this photo', img.url] : ['u', t]); S.chat = S.chat.slice(-8); S.aiImg = null;
    var a = img ? null : answer(t);
    if (a) { S.chat.push(['a', a]); S.chat = S.chat.slice(-8); render(); return; }
    if (cooldownLeft() > 0) { S.chat.push(['a', fallbackText(t, 'limit')]); S.chat = S.chat.slice(-8); render(); return; }
    S.aiBusy = true; render();
    aiChat(t, img).then(function (txt) { S.chat.push(['a', txt || 'Empty answer. Please ask again.']); })
      .catch(function (e) {
        if (e.kind === 'locked' || e.kind === 'big') { S.chat.push(['a', e.message]); return; }
        var daily = e.kind === 'quota_daily';
        if (daily || e.retryAfter > 300) setCooldown(Math.min((e.retryAfter || 3600) * 1000, 24 * 3600 * 1000));
        S.chat.push(['a', fallbackText(t, (daily || e.kind === 'quota') ? 'limit' : 'busy', (e.kind || e.status || e.message || 'err') + '')]);
      })
      .then(function () { S.aiBusy = false; S.chat = S.chat.slice(-8); render(); });
  }
  function aiPick(f) {
    if (!f || !/^image\//.test(f.type || 'image/')) return;
    var u = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); var d = c.toDataURL('image/jpeg', 0.85); URL.revokeObjectURL(u);
      S.aiImg = { url: d, b64: d.split(',')[1], mime: 'image/jpeg' }; render(); var q = document.getElementById('ar2q'); if (q) q.focus();
    };
    im.onerror = function () { URL.revokeObjectURL(u); alert('Couldn\'t open the photo. Try another one.'); };
    im.src = u;
  }

  /* ---- actions ---- */
  var A = {

    lfpick: function () { var f = document.getElementById('lfFile'); if (f) f.click(); },
    lfplay: function (e) { var i = +e.dataset.i; if (i === L.cur) { if (aud.paused) aud.play(); else aud.pause(); } else playIdx(i); },
    lftoggle: function () { if (L.cur < 0) { if (L.tracks.length) playIdx(0); return; } if (aud.paused) aud.play(); else aud.pause(); },
    lfnext: function () { lfNext(1); }, lfprev: function () { lfNext(-1); },
    lfshuf: function () { L.shuffle = !L.shuffle; render(); },
    lfloop: function () { L.loop = L.loop === 'all' ? 'one' : L.loop === 'one' ? 'off' : 'all'; render(); },
    lfdel: function (e) {
      var i = +e.dataset.i, t = L.tracks[i]; if (!t || !confirm('Remove this track?')) return;
      idb(function (d) { if (d) d.transaction('tracks', 'readwrite').objectStore('tracks').delete(t.id); });
      if (i === L.cur) { aud.pause(); aud.removeAttribute('src'); L.cur = -1; L.playing = false; } else if (i < L.cur) L.cur--;
      L.tracks.splice(i, 1); render();
    },

    ef: function (e) { S.ef = e.dataset.v; render(); },
    errres: function (e) { var a = errsAll(); a.forEach(function (x) { if (String(x.id) === e.dataset.id) x.resolved = !x.resolved; }); saveErrs(a); render(); },
    errdel: function (e) { if (!confirm('Delete this mistake?')) return; saveErrs(errsAll().filter(function (x) { return String(x.id) !== e.dataset.id; })); render(); },
    revt: function (e) { var a = J('arjunaRevision_prog', {}), k = e.dataset.k; if (!a[k]) a[k] = { r1: false, r3: false, r7: false }; a[k][e.dataset.s] = !a[k][e.dataset.s]; localStorage.setItem('arjunaRevision_prog', JSON.stringify(a)); render(); },
    rs: function (e) { S.rs = e.dataset.v; render(); },
    fs: function (e) { S.fs = e.dataset.v; render(); },
    setsave: function () {
      var v = function (id) { return (document.getElementById(id) || {}).value || ''; };
      var cfg = { batchName: v('sBatch') || 'Arjuna JEE 2027', teachers: { physics: v('sTp') || 'TEACHER NAME', chemistry: v('sTc') || 'TEACHER NAME', maths: v('sTm') || 'TEACHER NAME' } };
      localStorage.setItem('arjunaBatchConfig', JSON.stringify(cfg)); try { batchConfig = cfg; } catch (x) {}
      if (v('sName').trim()) localStorage.setItem('arjunaStudentName', v('sName').trim());
      alert('Saved!'); render();
    },
    backup: function () { try { exportBackup(); } catch (x) { alert('Backup is not available right now.'); } },

    stp: function (e) { var t = e.dataset; var cur = t.t === 'm' ? (((mods()[t.key] || {})[t.sec] || { total: 20, done: 0 })[t.f]) : pget(t.key)[t.f]; var v = (+cur || 0) + (+t.d); if (t.t === 'm') mset(t.key, t.sec, t.f, v); else pset(t.key, t.f, v); render(); },
    stpset: function (e) { var t = e.dataset, v = prompt('Nayi value:', t.cur); if (v === null) return; v = parseInt(v); if (isNaN(v)) return; if (t.t === 'm') mset(t.key, t.sec, t.f, v); else pset(t.key, t.f, v); render(); },
    goback: function () { S.scr = S.prev || 'progress'; render(); },
    chapt: function (e) { S.prev = S.scr; S.cs = e.dataset.s; S.cx = +e.dataset.i; S.ctab = e.dataset.t || 'all'; S.scr = 'chapter'; render(); },
    fmode: function (e) { try { setTimerMode(+e.dataset.m, e.dataset.n); } catch (x) {} setTimeout(function () { render(); syncFocus(); }, 50); },
    ftoggle: function () { try { toggleTimer(); } catch (x) {} setTimeout(syncFocus, 50); },
    freset: function () { try { resetTimer(); } catch (x) {} setTimeout(syncFocus, 50); },
    go: function (e) { go(e.dataset.v); },
    splash: function () { S.splash = false; try { sessionStorage.setItem('ar2splash', '1'); } catch (x) {} render(); },
    psub: function (e) { S.planSub = e.dataset.v; render(); },
    pick: function (e) { var l = tasksOn(today()), t = l.filter(function (x) { return String(x.id) === e.dataset.id; })[0]; if (t) S.planSub = tsub(t); render(); },
    ldn: function (e) {
      var d = today(), l = tasksOn(d), t = l.filter(function (x) { return String(x.id) === e.dataset.id; })[0]; if (!t) return;
      var was = isDone(t); t.ldn = t.ldn || { l: false, d: false, n: false }; t.ldn[e.dataset.k] = !t.ldn[e.dataset.k];
      t.completed = !!(t.ldn.l && t.ldn.d && t.ldn.n); if (t.completed && !was) { xp(20); try { syncLectureProgress(t, true); } catch (x) {} }
      saveTasks(d, l); render();
    },
    poora: function (e) {
      var d = today(), l = tasksOn(d), t = l.filter(function (x) { return String(x.id) === e.dataset.id; })[0]; if (!t) return;
      if (!isDone(t)) { xp(20); try { syncLectureProgress(t, true); } catch (x) {} }
      t.ldn = { l: true, d: true, n: true }; t.completed = true; saveTasks(d, l); render();
    },
    later: function (e) {
      var d = today(), l = tasksOn(d), t = l.filter(function (x) { return String(x.id) === e.dataset.id; })[0]; if (!t) return;
      saveTasks(d, l.filter(function (x) { return x !== t; })); t.date = tomorrow(); var n = tasksOn(t.date); n.unshift(t); saveTasks(t.date, n); render();
    },
    blf: function (e) { S.blF = e.dataset.v; render(); },
    bst: function (e) { var a = backlog(); a.forEach(function (b) { if (String(b.id) === e.dataset.id) b[e.dataset.k] = !b[e.dataset.k]; }); saveBacklog(a); render(); },
    bdone: function (e) { var a = backlog(); a.forEach(function (b) { if (String(b.id) === e.dataset.id) { b.status = 'done'; b.lecDone = b.notesDone = b.dppDone = true; R.day.backlog = (R.day.backlog || 0) + 1; saveR(); xp(15); } }); saveBacklog(a); render(); },
    aaj: function (e) {
      var b = backlog().filter(function (x) { return String(x.id) === e.dataset.id; })[0]; if (!b) return;
      var d = today(), l = tasksOn(d), s = String(b.sub).toLowerCase();
      l.unshift({ id: Date.now(), date: d, sub: NAME[s] || b.sub, chap: b.chap, text: '[Backlog] ' + (NAME[s] || b.sub) + ': ' + b.chap, category: 'Backlog', time: '', ldn: { l: false, d: false, n: false }, completed: false });
      saveTasks(d, l); S.planSub = s; go('plan');
    },
    flip: function () { S.flip = !S.flip; render(); },
    fc: function (e) { if (e.dataset.v === 'yes') { R.day.cards = (R.day.cards || 0) + 1; saveR(); xp(10); } S.ci++; S.flip = false; render(); },
    sub: function (e) { S.sub = e.dataset.v; render(); },
    chap: function (e) { S.prev = S.scr; S.cs = e.dataset.s; S.cx = +e.dataset.i; S.ctab = 'all'; S.scr = 'chapter'; render(); },
    ctab: function (e) { S.ctab = e.dataset.v; render(); },
    stage: function (e) {
      var key = S.cs + '_' + S.cx, p; try { p = userProgress; } catch (x) { p = null; } if (!p) return;
      if (!p[key]) p[key] = { totalLec: 10, doneLec: 0, totalDpp: 10, doneDpp: 0, questionsDone: 0 };
      p[key][e.dataset.v] = !p[key][e.dataset.v]; localStorage.setItem('arjunaHUD_prog_v4', JSON.stringify(p)); render();
    },
    theme: function (e) { try { var cyc = { night: 'dhanush', dhanush: 'aurora', aurora: 'night' }; localStorage.setItem('ar2theme', e.dataset.v || cyc[localStorage.getItem('ar2theme')] || 'dhanush'); } catch (x) {} render(); },
    rng: function (e) { S.range = e.dataset.v; render(); },
    open: function (e) {
      try {
        var v = e.dataset.v === 'old' ? 'leaderboard' : e.dataset.v, h = document.documentElement;
        h.classList.add('ar2-old'); root.style.display = 'none';
        var b = document.createElement('button'); b.id = 'ar2back'; b.textContent = '← Naya UI';
        b.onclick = function () { b.remove(); h.classList.remove('ar2-old'); root.style.display = ''; render(); };
        document.body.appendChild(b); switchTab(v);
      } catch (x) {}
    },
    logout: function () { if (confirm('Log out?')) { try { logoutUser(); } catch (x) {} } },
    timer: function () {
      if (S.timer) { clearInterval(S.timer); S.timer = null; render(); return; }
      S.timer = setInterval(function () { S.tleft--; if (S.tleft <= 0) { clearInterval(S.timer); S.timer = null; S.tleft = 1500; xp(15); } if (S.scr === 'home') render(); }, 1000); render();
    },
    ask: function (e) { ask(e.dataset.v); },
    send: function () { var q = document.getElementById('ar2q'); if (q) { var v = q.value; q.value = ''; ask(v); } },
    aiatt: function () { var f = document.getElementById('ar2img'); if (f) f.click(); },
    aiclr: function () { S.aiImg = null; render(); },
    sheet: function (e) { S.sheet = e.dataset.v; render(); },
    shx: function (e, ev) { if (ev.target === e) { S.sheet = null; render(); } },
    shsub: function () { var s = document.getElementById('shSub').value; document.getElementById('shChap').innerHTML = chOpts(s); },
    shsave: function (e) {
      var s = (document.getElementById('shSub') || {}).value, ch = (document.getElementById('shChap') || {}).value;
      if (e.dataset.v === 'err') {
        var ds2 = (document.getElementById('shDesc').value || '').trim(); if (!ds2) { alert('Log a mistake'); return; }
        var ea = errsAll(); ea.unshift({ id: Date.now(), sub: s.toUpperCase(), chap: ch, desc: ds2, level: document.getElementById('shLvl').value, image: null, resolved: false }); saveErrs(ea); S.ef = 'ALL'; S.sheet = null; render(); return;
      }
      if (e.dataset.v === 'test') {
        var gv = function (id) { return (document.getElementById(id) || {}).value || ''; }, nmv = gv('tName').trim(), sc = gv('tScore'), tt = gv('tTotal');
        if (!nmv || !sc || !tt) { alert('Enter name, marks and total'); return; }
        try { db.transaction(['testLogs'], 'readwrite').objectStore('testLogs').add({ id: Date.now(), name: nmv, score: sc, total: tt, percentage: ((sc / tt) * 100).toFixed(1), mistakes: gv('tMis'), image: '', date: new Date().toLocaleDateString('hi-IN') }).onsuccess = function () { loadTests(); }; } catch (x) { alert('Couldn\'t save the test.'); }
        S.sheet = null; render(); return;
      }
      if (e.dataset.v === 'task') {
        var cat = document.getElementById('shCat').value, tm = document.getElementById('shTime').value || '18:00', d = today(), l = tasksOn(d), h = +tm.split(':')[0], m = tm.split(':')[1];
        l.unshift({ id: Date.now(), date: d, sub: NAME[s], chap: ch, text: '[' + cat + '] ' + NAME[s] + ': ' + ch, category: cat, time: tm + ' - ' + pad((h + 1) % 24) + ':' + m, ldn: { l: false, d: false, n: false }, completed: false });
        saveTasks(d, l); S.planSub = s;
      } else {
        var a = backlog(), q = parseInt(document.getElementById('shQty').value) || 1, t = document.getElementById('shTask').value.trim() || 'Pending';
        var mv = parseInt((document.getElementById('shMins') || {}).value, 10); if (!(mv >= 5 && mv <= 480)) mv = 45;
        a.unshift({ id: Date.now(), sub: s.toUpperCase(), chap: ch, task: t + ' (Qty: ' + q + ')', level: 'JEE Main', count: q, mins: mv, status: 'pending', lecDone: false, notesDone: false, dppDone: false }); saveBacklog(a);
      }
      S.sheet = null; render();
    }
  };

  A.shmin = function (e) { var v = e.dataset.v; var inp = document.getElementById('shMins'); if (v === 'custom') { if (inp) inp.focus(); return; } if (inp) inp.value = v; };
  A.bk = function () { S.popping = true; var p = S.stack.pop() || 'home'; go(p); S.popping = false; };
  A.sheet = function (e) { S.sheet = e.dataset.v; if (S.sheet === 'err' || S.sheet === 'test') S.draft = newDraft(); render(); };
  A.shx = function (e, ev) { if (ev.target === e) closeSheet(); };
  A.es = function (e) { S.es = e.dataset.v; render(); };
  A.dcam = function () { var f = document.getElementById('dCam'); if (f) f.click(); };
  A.dgal = function () { var f = document.getElementById('dGal'); if (f) f.click(); };
  A.dimgx = function (e) { var d = S.draft; if (!d) return; var x = d.imgs.splice(+e.dataset.i, 1)[0]; if (x) try { URL.revokeObjectURL(x.url); } catch (z) {} drawMedia(); };
  A.daudx = function () { var d = S.draft; if (!d) return; if (d.aurl) try { URL.revokeObjectURL(d.aurl); } catch (z) {} d.aud = null; d.aurl = null; d.dur = 0; drawMedia(); };
  A.drec = function () {
    var d = S.draft; if (!d) return; if (d.rec) { stopRec(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { alert('Recording is not supported in this browser.'); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      d.stream = st; d.chunks = []; var mr = new MediaRecorder(st); d.mr = mr;
      mr.ondataavailable = function (ev) { if (ev.data && ev.data.size) d.chunks.push(ev.data); };
      mr.onstop = function () { var b = new Blob(d.chunks, { type: mr.mimeType || 'audio/webm' }); st.getTracks().forEach(function (t) { t.stop(); }); clearInterval(d.tm); d.rec = false; if (d.aurl) try { URL.revokeObjectURL(d.aurl); } catch (z) {} d.aud = b; d.aurl = URL.createObjectURL(b); d.dur = (Date.now() - d.t0) / 1000; drawMedia(); };
      d.t0 = Date.now(); mr.start(); d.rec = true;
      d.tm = setInterval(function () { var s = (Date.now() - d.t0) / 1000, t = document.getElementById('recT'); if (t) t.textContent = fmt(s); if (s >= 180) stopRec(); }, 250);
      drawMedia();
    }).catch(function () { alert('Allow mic access to record a voice note.'); });
  };
  A.errsave = function () {
    var ds = val('shDesc').trim(), d = S.draft; if (!d) return;
    if (!ds && !d.imgs.length && !d.aud) { alert('Log a mistake, take a photo or record a voice note.'); return; }
    var s = val('shSub'), ch = val('shChap'), lv = val('shLvl');
    persist(function (m) { var ea = errsAll(); ea.unshift({ id: Date.now(), sub: s.toUpperCase(), chap: ch, desc: ds, level: lv, image: null, imgs: m.imgs, aud: m.aud, audDur: m.dur, resolved: false }); saveErrs(ea); S.ef = 'ALL'; S.es = 'all'; closeSheet(); });
  };
  A.errdel = function (e) {
    if (!confirm('Delete this mistake?')) return; var a = errsAll(), x = a.filter(function (y) { return String(y.id) === e.dataset.id; })[0];
    if (x) delM((x.imgs || []).concat([x.aud])); saveErrs(a.filter(function (y) { return String(y.id) !== e.dataset.id; })); render();
  };
  A.testsave = function () {
    var nmv = val('tName').trim(), sc = val('tScore'), tt = val('tTotal'); if (!nmv || sc === '' || !tt) { alert('Enter name, marks and total'); return; }
    persist(function (m) {
      var tdv = val('tDate') || new Date().toISOString().slice(0,10); var tdd = new Date(tdv + 'T12:00:00');
      try { var th = JSON.parse(localStorage.getItem('arjunaHUD_testHistory') || '[]'); th.unshift({ title: nmv, date: tdd.toISOString(), score: +sc, totalMarks: +tt, accuracy: ((sc / tt) * 100).toFixed(1) + '%', source: 'manual' }); localStorage.setItem('arjunaHUD_testHistory', JSON.stringify(th.slice(0, 300))); } catch (e) {}
      try { db.transaction(['testLogs'], 'readwrite').objectStore('testLogs').add({ id: Date.now(), name: nmv, score: sc, total: tt, percentage: ((sc / tt) * 100).toFixed(1), mistakes: val('tMis').trim(), image: '', date: tdd.toLocaleDateString('en-GB'), imgs: m.imgs, aud: m.aud, audDur: m.dur }).onsuccess = function () { loadTests(); }; } catch (x) { alert('Couldn\'t save the test.'); }
      closeSheet();
    });
  };
  A.testdel = function (e) {
    if (!confirm('Delete this test?')) return; var t = S.tests.filter(function (x) { return String(x.id) === e.dataset.id; })[0];
    if (t) { delM((t.imgs || []).concat([t.aud])); try { db.transaction(['testLogs'], 'readwrite').objectStore('testLogs').delete(t.id).onsuccess = function () { loadTests(); }; } catch (x) {} }
  };
  A.vn = function (e) {
    var id = e.dataset.id; if (vnId === id && !vn.paused) { vn.pause(); return; }
    try { if (!aud.paused) aud.pause(); } catch (x) {}
    murl(id).then(function (u) { if (!u) return; vnId = id; vn.src = u; var p = vn.play(); if (p && p.catch) p.catch(function () {}); });
  };
  A.lb = function (e) { if (e.dataset.src) { S.lb = e.querySelector('img').src; render(); } else murl(e.dataset.mid).then(function (u) { if (u) { S.lb = u; render(); } }); };
  A.lbx = function () { S.lb = null; render(); };

  A.mdlx = function () { S.modal = null; render(); };
  A.qclaim = function (e) {
    var k = e.dataset.q, q = QD[k]; if (!q || R.day.claimed[k] || q.cur() < q.n) return;
    R.day.claimed[k] = 1; R.coins += 20; rawXp(15); saveR(); lvCheck(); showToast('+15 XP · +20 Baan'); render();
  };
  A.chest = function () {
    if (Object.keys(R.day.claimed).length < 3 || R.day.chest) return;
    var c = 30 + Math.floor(Math.random() * 51), sh = Math.random() < 0.1 && R.shields < 3;
    R.day.chest = 1; R.coins += c; R.chests += 1; if (sh) R.shields += 1; saveR(); S.modal = { t: 'chest', coins: c, shield: sh }; render();
  };
  A.buy = function (e) {
    var k = e.dataset.k;
    if (k === 'shield') { if (R.shields >= 3) { alert('Shield limit is 3.'); return; } if (R.coins < 60) { alert('Aur ' + (60 - R.coins) + ' Baan needed.'); return; } R.coins -= 60; R.shields += 1; showToast('🛡️ Shield received'); }
    else { if (R.boost === today()) return; if (R.coins < 120) { alert('Aur ' + (120 - R.coins) + ' Baan needed.'); return; } R.coins -= 120; R.boost = today(); showToast('⚡ 2x XP today!'); }
    saveR(); render();
  };
  A.inamsave = function () {
    var n = val('inName').trim(), c = parseInt(val('inCost')); if (!n || !c || c < 1) { alert('Write the reward name and Baan.'); return; }
    R.inaam.push({ id: Date.now(), name: n, cost: c, done: '' }); saveR(); S.sheet = null; render();
  };
  A.inamred = function (e) {
    var it = R.inaam.filter(function (x) { return String(x.id) === e.dataset.id; })[0]; if (!it || it.done) return;
    if (R.coins < it.cost) { alert('Aur ' + (it.cost - R.coins) + ' Baan needed.'); return; }
    R.coins -= it.cost; it.done = today(); saveR(); S.modal = { t: 'chest', coins: 0, shield: false, redeem: it.name }; showToast('🎁 ' + it.name + ' received!'); S.modal = null; render();
  };
  A.inamdel = function (e) { R.inaam = R.inaam.filter(function (x) { return String(x.id) !== e.dataset.id; }); saveR(); render(); };


  A.sschip = function (e) { S.ss = e.dataset.v; render(); };
  A.schtog = function (e) { var p = schProg(), k = e.dataset.k; if (!p[k]) p[k] = { theory: false, notes: false, ncert: false }; p[k][e.dataset.s] = !p[k][e.dataset.s]; localStorage.setItem('arjunaSchool_prog', JSON.stringify(p)); try { schoolProgress = p; } catch (x) {} render(); };

  /* ---- planner actions ---- */
  function sheetDraw() { var el = root.querySelector('.sheet'); if (!el) return; var bx = el.querySelector('.box'), y = bx ? bx.scrollTop : 0, tmp = document.createElement('div'); tmp.innerHTML = sheet(); if (!tmp.firstChild) return; el.replaceWith(tmp.firstChild); var nb = root.querySelector('.sheet .box'); if (nb) nb.scrollTop = y; }
  var _cs8 = closeSheet; closeSheet = function () { S.pf = null; S.pdid = null; _cs8(); };
  function findT(d, id) { var l = tasksOn(d); return { l: l, t: l.filter(function (x) { return String(x.id) === String(id); })[0] }; }
  function clearBk(bid) { if (!bid) return; var a = backlog(); a.forEach(function (b) { if (String(b.id) === String(bid)) { delete b.sd; delete b.st; } }); saveBacklog(a); }
  A.ptab = function (e) { S.pt = e.dataset.v; render(); };
  A.pday = function (e) { S.pd = e.dataset.d; render(); };
  A.pday2 = function (e) { S.pd = e.dataset.d; S.pt = 'day'; render(); };
  A.pwk = function (e) { S.pd = addD(S.pd, +e.dataset.d); render(); };
  A.pclr = function () { S.sheet = 'pclr'; render(); };
  A.pclrx = function () { closeSheet(); };
  A.pclrgo = function () {
    var f = (document.getElementById('clrF') || {}).value, t = (document.getElementById('clrT') || {}).value;
    if (!f || !t || t < f) { alert('Choose a valid date range (from, to).'); return; }
    var n = 0, cnt = 0, d = f;
    for (var i = 0; i < 400 && d <= t; i++) { var l = tasksOn(d); cnt += l.length; if (l.length) { saveTasks(d, []); n += l.length; } d = addD(d, 1); }
    if (!cnt) { alert('No tasks found in this range.'); return; }
    if (!confirm(cnt + ' task(s) will be deleted (' + f + ' to ' + t + '). Sure?')) return;
    S.sheet = null; render();
  };
  A.pwv = function (e) { S.pw += +e.dataset.d; render(); };
  A.pmode = function () { S.pm = S.pm === 'time' ? 'cards' : 'time'; render(); };
  A.pgoal = function () { var v = prompt('Daily target (hours):', goalH()); if (v === null) return; v = parseFloat(v); if (!isNaN(v) && v > 0 && v <= 16) { localStorage.setItem('ar2plan_goal', v); render(); } };
  A.pbf = function (e) { S.bf = e.dataset.v; render(); };
  A.padd = function (e) { S.pf = pfNew(S.pd, e.dataset.s != null ? +e.dataset.s : null, e.dataset.du ? +e.dataset.du : null); S.sheet = 'padd'; render(); };
  A.pcust = function () { var f = S.pf; if (!f) return; var v = parseInt(prompt('How many minutes? (5 to 480)', f.dur || 45), 10); if (v >= 5 && v <= 480) { f.dur = v; render(); } };
  A.pf = function (e) {
    var f = S.pf, k = e.dataset.k, v = e.dataset.v; if (!f) return;
    if (k === 'qty' || k === 'dur') f[k] = +v; else f[k] = v;
    if (k === 'sub') f.chap = ((sd()[v] || [])[0] || {}).name || '';
    if (k === 'cat') {
      var cs = (f.cats || [f.cat]).slice();
      if (v === 'Backlog') cs = ['Backlog'];
      else { cs = cs.filter(function (x) { return x !== 'Backlog'; }); var ix = cs.indexOf(v); if (ix >= 0) { if (cs.length > 1) cs.splice(ix, 1); } else cs.push(v); }
      f.cats = cs; f.cat = cs[0]; f.qty = CATS[f.cat].def; f.dur = CATS[f.cat].dur;
    }
    sheetDraw();
  };
  A.pq = function (e) { var f = S.pf; if (!f) return; var st = f.cat === 'Questions' || f.cat === 'Revision' ? 5 : 1; f.qty = Math.max(1, f.qty + (+e.dataset.d) * st); sheetDraw(); };
  A.pday3 = function (e) { var f = S.pf, n = +e.dataset.v, i = f.days.indexOf(n); if (i >= 0) { if (f.days.length > 1) f.days.splice(i, 1); } else f.days.push(n); sheetDraw(); };
  A.prem = function () { var f = S.pf; f.rem = !f.rem; if (f.rem && 'Notification' in window && Notification.permission === 'default') { try { Notification.requestPermission(); } catch (x) {} } sheetDraw(); };
  A.psave = function () {
    var f = S.pf; if (!f) return; var tv = val('pfTime'), dv = val('pfDate'), cv = val('pfChap'); if (tv) f.start = toMin(tv); if (dv) f.date = dv; if (cv) f.chap = cv;
    if (f.cat === 'Backlog') { var pb = bkPending(f.sub).items.filter(function (b) { return b.chap === (f.chap || '').replace(/ \(\d+ left\)$/, ''); })[0]; if (!pb) { alert('Backlog for this chapter not found'); return; } f.chap = pb.chap; f.bid = pb.id; f.dur = pb.mins ? +pb.mins : 45; }
    if (f.cat === 'School') f.chap = 'School';
    if (!f.chap) { alert('Choose a chapter'); return; }
    var opt = function (id, gid, g) { g = g || f; return { id: id, sub: f.sub, chap: f.chap, cat: g.cat, qty: g.qty, start: g.start != null ? g.start : f.start, dur: g.dur, rem: f.rem ? 10 : 0, gid: gid, bid: f.bid }; };
    if (f.id) {
      var r = findT(f.orig || f.date, f.id); if (!r.t) { closeSheet(); return; }
      var nt = mkTask(f.date, opt(r.t.id, r.t.gid)); nt.ldn = r.t.ldn; nt.completed = r.t.completed;
      if (f.date !== (f.orig || f.date)) { saveTasks(f.orig, r.l.filter(function (x) { return x !== r.t; })); addTaskTo(f.date, nt); } else { r.l[r.l.indexOf(r.t)] = nt; saveTasks(f.date, r.l); }
    } else {
      var dates = [], i;
      if (f.rep === 'once') dates = [f.date]; else for (i = 0; i < 30; i++) { var d = addD(f.date, i), w = dow(d); if (f.rep === 'daily' || (f.rep === 'weekdays' && w >= 1 && w <= 5) || (f.rep === 'custom' && f.days.indexOf(w) >= 0)) dates.push(d); }
      var gid = dates.length > 1 ? 'g' + Date.now() : undefined, base = Date.now();
      var cats = f.cats && f.cats.length ? f.cats : [f.cat];
      var nxt = f.start; cats.forEach(function (c, ci) { var g = c === f.cat ? { cat: f.cat, qty: f.qty, dur: f.dur } : { cat: c, qty: CATS[c].def, dur: CATS[c].dur }; if (nxt != null) { g.start = nxt; nxt += g.dur; } dates.forEach(function (d, k) { addTaskTo(d, mkTask(d, opt(base + k + ci * 1000, gid, g))); }); });
    }
    syncGlobal(); S.pd = f.date; S.pt = 'day'; if (S.pm === 'cards') S.pm = 'time'; closeSheet();
  };
  A.fcustom = function () {
    var v = parseInt(prompt('How many minutes of focus? (1 to 480)', '45'), 10);
    if (v >= 1 && v <= 480) { try { setTimerMode(v, 'Custom'); } catch (x) {} }
    setTimeout(function () { render(); syncFocus(); }, 50);
  };
  A.pdet = function (e) { S.pdid = e.dataset.id; S.pdd = S.pd; S.sheet = 'pdet'; render(); };

  /* Motivation line: har task poora hone par aaj ka hisaab */
  function motivate() {
    var l = tasksOn(today()), dn = l.filter(isDone), n = l.length, k = dn.length;
    var mins = dn.reduce(function (a, t) { return a + (+t.dur || 45); }, 0);
    var tm = (mins >= 60 ? Math.floor(mins / 60) + 'h ' : '') + (mins % 60) + 'm';
    var line = k === n ? 'All ' + n + ' tasks done today. You showed up fully.' : k + ' of ' + n + ' done today. ' + tm + ' of focused work.';
    var tails = ['Keep the momentum.', 'One more step.', 'Consistency beats intensity.', 'Nice pace, stay with it.', 'This is how the rank is built.'];
    line += ' ' + tails[(k * 7 + n) % tails.length];
    try { var wk = arjunaProgress.weekHours(); if (wk) line += ' This week: ' + wk + ' h.'; } catch (e) {}
    showToast(line);
  }
  function setDone(t, on, d) {
    var was = isDone(t);
    if (on) { t.ldn = { l: true, d: true, n: true }; t.completed = true; if (!was) { try { syncLectureProgress(t, true); } catch (x) {} } }
    else { t.ldn = { l: false, d: false, n: false }; t.completed = false; }
  }
  A.pdnd = function (e) { var r = findT(S.pdd, S.pdid), t = r.t; if (!t) return; var was = isDone(t); setDone(t, e.dataset.k === 'd'); saveTasks(S.pdd, r.l); render(); if (!was && isDone(t)) motivate(); };
  A.pmulti = function () { S.pmulti = !S.pmulti; S.psel = []; render(); };
  A.ptog = function (e) { S.psel = S.psel || []; var id = String(e.dataset.id), i = S.psel.indexOf(id); if (i >= 0) S.psel.splice(i, 1); else S.psel.push(id); render(); };
  A.pbulk = function (e) {
    var sel = S.psel || []; if (!sel.length) return; var d = S.pd, l = tasksOn(d);
    l.forEach(function (t) { if (sel.indexOf(String(t.id)) >= 0) setDone(t, e.dataset.k === 'd'); });
    saveTasks(d, l); S.psel = []; S.pmulti = false; render(); if (e.dataset.k === 'd') motivate();
  };
  A.pldn = function (e) {
    var r = findT(S.pdd, S.pdid), t = r.t; if (!t) return; var k = e.dataset.k; t.ldn = t.ldn || { l: false, d: false, n: false }; t.ldn[k] = !t.ldn[k];
    var all = t.ldn.l && t.ldn.d && t.ldn.n; if (all && !t.completed) { t.ldn = { l: false, d: false, n: false }; t.ldn[k] = true; var keep = { l: true, d: true, n: true }; finishTask(t); t.ldn = keep; } else if (!all) t.completed = false;
    saveTasks(S.pdd, r.l); render();
  };
  A.pfin = function () { var r = findT(S.pdd, S.pdid), t = r.t; if (!t) return; if (isDone(t)) { t.ldn = { l: false, d: false, n: false }; t.completed = false; } else finishTask(t); saveTasks(S.pdd, r.l); render(); };
  A.pmove = function () {
    var r = findT(S.pdd, S.pdid), t = r.t; if (!t) return; saveTasks(S.pdd, r.l.filter(function (x) { return x !== t; })); t.date = addD(S.pdd, 1); var l = tasksOn(t.date); l.push(t); saveTasks(t.date, l);
    if (t.bid) { var a = backlog(); a.forEach(function (b) { if (String(b.id) === String(t.bid)) { b.sd = t.date; } }); saveBacklog(a); } closeSheet();
  };
  A.pedit = function () {
    var r = findT(S.pdd, S.pdid), t = r.t; if (!t) return; var s = slot(t), cat = CATS[t.category] ? t.category : 'Lecture', c = CATS[cat];
    S.pf = { id: t.id, orig: S.pdd, date: S.pdd, sub: tsub(t), chap: t.chap || '', cat: cat, qty: t.qty || c.def, dur: s ? s[1] - s[0] : (t.dur || c.dur), start: s ? s[0] : 1080, rep: 'once', days: [1, 2, 3, 4, 5], rem: t.rem !== 0, bid: t.bid, gid: t.gid };
    S.sheet = 'padd'; render();
  };
  A.pdel = function (e) {
    var r = findT(S.pdd, S.pdid), t = r.t; if (!t) return; var all = e.dataset.all === '1' && t.gid;
    if (!confirm(all ? 'Delete the whole repeating series?' : 'Delete this task?')) return;
    if (all) { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('arjuna_tasks_') === 0) { var d = k.slice(13), l = tasksOn(d), n = l.filter(function (x) { return x.gid !== t.gid; }); if (n.length !== l.length) saveTasks(d, n); } } }
    else saveTasks(S.pdd, r.l.filter(function (x) { return x !== t; }));
    clearBk(t.bid); closeSheet();
  };
  A.gapfill = function (e) {
    var b = backlog().filter(function (x) { return String(x.id) === e.dataset.id; })[0]; if (!b) return; var st = +e.dataset.s, s = String(b.sub).toLowerCase();
    addTaskTo(S.pd, mkTask(S.pd, { sub: s, chap: b.chap, cat: 'Backlog', start: st, dur: bEst(b), bid: b.id }));
    var a = backlog(); a.forEach(function (x) { if (String(x.id) === String(b.id)) { x.sd = S.pd; x.st = hhmm(st); } }); saveBacklog(a); render();
  };
  A.bplan = function (e) {
    var b = backlog().filter(function (x) { return String(x.id) === e.dataset.id; })[0]; if (!b) return; var d = addD(today(), +e.dataset.w), s = String(b.sub).toLowerCase(), est = bEst(b), st = nextFree(d, est);
    if (st == null) alert('No free slot this day. Added without a time, set one in the planner.');
    addTaskTo(d, mkTask(d, { sub: s, chap: b.chap, cat: 'Backlog', start: st, dur: est, bid: b.id, rem: st == null ? 0 : 10 }));
    var a = backlog(); a.forEach(function (x) { if (String(x.id) === String(b.id)) { x.sd = d; x.st = st == null ? '' : hhmm(st); } }); saveBacklog(a); render();
  };
  A.pbdone = function (e) { var a = backlog(); a.forEach(function (b) { if (String(b.id) === e.dataset.id && b.status !== 'done') { b.status = 'done'; b.lecDone = b.notesDone = b.dppDone = true; xp(15); } }); saveBacklog(a); render(); };
  A.pcu = function () { S.sheet = 'pwk'; render(); };
  A.schoolsheet = function () { S.sheet = 'pwk'; render(); };
  A.dtt = function (e) { var d = e.dataset.d, v = e.dataset.v, cur = dtGet(d); dtSet(d, cur.type === v && cur.set ? '' : v); sheetDraw(); };
  A.dtdays = function () { var df = dtDef() || { from: '08:00', to: '14:30', days: [1, 2, 3, 4, 5, 6] }; df.on = !df.on; df.from = (document.getElementById('dtDf') || {}).value || df.from; df.to = (document.getElementById('dtDt') || {}).value || df.to; localStorage.setItem('arjuna_school_default', JSON.stringify(df)); sheetDraw(); };
  A.dtgo = function () { localStorage.removeItem('arjuna_dt_skip'); S.sheet = 'pcu'; render(); };
  A.dtskip = function () { localStorage.setItem('arjuna_dt_skip', '1'); S.sheet = 'pcu'; render(); };
  A.cud = function (e) { S.cu.days = +e.dataset.v; sheetDraw(); };
  A.cus = function () { S.cu.sun = !S.cu.sun; sheetDraw(); };
  A.cuok = function () {
    var p = cuPlan(S.cu.days, S.cu.sun), first = null, a = backlog();
    p.days.forEach(function (x) { x.blocks.forEach(function (b) { var s = String(b.b.sub).toLowerCase(); addTaskTo(x.d, mkTask(x.d, { sub: s, chap: b.b.chap, cat: 'Backlog', start: b.start, dur: b.dur, bid: b.b.id })); a.forEach(function (y) { if (String(y.id) === String(b.b.id)) { y.sd = x.d; y.st = hhmm(b.start); } }); if (!first) first = x.d; }); });
    saveBacklog(a); syncGlobal(); if (first) { S.pd = first; S.pt = 'day'; } closeSheet();
  };
  A.pshift = function (e) {
    var d = e.dataset.d, l = tasksOn(d), cand = l.filter(function (t) { return !isDone(t); }).sort(function (a, b) { return (slot(b) ? slot(b)[0] : 0) - (slot(a) ? slot(a)[0] : 0); })[0]; if (!cand) return;
    var du = dur(cand), best = null, bs = null; weekOf(d, 0).forEach(function (x) { if (x === d || x < today()) return; var tot = tasksOn(x).reduce(function (a, t) { return a + dur(t); }, 0), st = nextFree(x, du); if (st != null && (best === null || tot < best)) { best = tot; bs = [x, st]; } });
    if (!bs) { alert('No free slot this week.'); return; }
    saveTasks(d, l.filter(function (t) { return t !== cand; })); cand.date = bs[0]; cand.time = hhmm(bs[1]) + ' - ' + hhmm(bs[1] + du); var n = tasksOn(bs[0]); n.push(cand); saveTasks(bs[0], n);
    if (cand.bid) { var a = backlog(); a.forEach(function (b) { if (String(b.id) === String(cand.bid)) { b.sd = bs[0]; b.st = hhmm(bs[1]); } }); saveBacklog(a); }
    alert('"' + (cand.chap || cand.text) + '" ko ' + dlabel(bs[0]) + ' ' + t12(hhmm(bs[1])) + ' par shift kar diya.'); render();
  };

  function onClick(ev) {
    var el = ev.target.closest('[data-a]'); if (!el || !root.contains(el)) return;
    var f = A[el.dataset.a]; if (f) f(el, ev);
  }
  function boot() {
    if (!document.body || document.getElementById('ar2')) return;
    document.documentElement.classList.add('ar2-on');
    root = document.createElement('div'); root.id = 'ar2'; document.body.appendChild(root);
    root.addEventListener('click', onClick);

    root.addEventListener('change', function (e) {
      if (e.target.id === 'ar2img') { var ff = e.target.files && e.target.files[0]; e.target.value = ''; aiPick(ff); return; }
      if (dtChange(e)) return;
      if ((e.target.id === 'dCam' || e.target.id === 'dGal') && S.draft) {
        var fs = [].slice.call(e.target.files || []).filter(function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name); }); e.target.value = '';
        fs.reduce(function (p, f) { return p.then(function () { return shrink(f); }).then(function (b) { if (S.draft) S.draft.imgs.push({ blob: b, url: URL.createObjectURL(b) }); }); }, Promise.resolve()).then(drawMedia); return;
      }
      if (e.target.id !== 'lfFile') return; var fl = [].slice.call(e.target.files || []).filter(function (f) { return /^audio\//.test(f.type) || /\.(mp3|m4a|wav|ogg|aac|flac|opus)$/i.test(f.name); }); if (!fl.length) { alert('Choose an audio file (mp3, m4a, wav...).'); return; }
      idb(function (d) {
        if (!d) { alert('Tracks could not be saved.'); return; }
        var tx = d.transaction('tracks', 'readwrite'), st = tx.objectStore('tracks'), base = Date.now();
        fl.forEach(function (f, i) { st.put({ id: base + i, name: f.name, size: f.size, type: f.type, blob: f }); });
        tx.oncomplete = function () { var first = L.tracks.length; loadTracks(); setTimeout(function () { if (L.cur < 0 && L.tracks.length) playIdx(first); }, 250); };
      });
      e.target.value = '';
    });
    root.addEventListener('input', function (e) {
      if (e.target.id === 'lfSeek' && aud.duration) aud.currentTime = e.target.value / 1000 * aud.duration;
      if (e.target.id === 'lfVol') { L.vol = +e.target.value; aud.volume = L.vol / 100; try { localStorage.setItem('ar2vol', L.vol); } catch (x) {} }
    });
    root.addEventListener('input', function (e) {
      if (e.target.id !== 'ar2q') return;
      var qs = document.getElementById('ar2qs'); if (qs) qs.style.display = e.target.value.trim() ? 'none' : '';
    });
    loadTracks();
    root.addEventListener('change', function (e) { if (e.target.id === 'shSub') A.shsub(); });
    root.addEventListener('input', function (e) { if (e.target.id === 'ar2fq') { S.fq = e.target.value; var p = e.target.selectionStart; render(); var n = document.getElementById('ar2fq'); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (x) {} } } });
    root.addEventListener('change', function (e) { if (e.target.id === 'stImp') { try { importBackup(e); } catch (x) { alert('Restore failed.'); } } });
    root.addEventListener('input', function (e) { if (e.target.id === 'fq') { S.fq = e.target.value; var f = document.getElementById('flist'); if (f) f.innerHTML = flist(); } });
    root.addEventListener('change', function (e) {
      var f = S.pf; if (!f) return;
      if (e.target.id === 'pfDate' && e.target.value) { f.date = e.target.value; sheetDraw(); }
      else if (e.target.id === 'pfTime' && e.target.value) { f.start = toMin(e.target.value); sheetDraw(); }
      else if (e.target.id === 'pfChap') { f.chap = e.target.value; }
    });
    root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'ar2q') A.send(); });
    try { S.splash = !sessionStorage.getItem('ar2splash'); } catch (e) { S.splash = false; }
    try { var go2 = new URLSearchParams(location.search).get('go'); var m = { todo: 'plan', backlog: 'backlog', flashcards: 'cards', dashboard: 'progress' }; if (go2 && m[go2]) { S.scr = m[go2]; S.splash = false; } } catch (e) {}
    render();
    var src = document.getElementById('leaderboardListContainer');
    if (src) new MutationObserver(function () { if (S.scr === 'rank') mirror(); }).observe(src, { childList: true, subtree: true });
    window.addEventListener('storage', function () { if (!S.sheet) render(); });
    window.ar2 = { go: go, render: render, aud: aud, L: L };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
