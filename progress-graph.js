/* Progress graph: din / hafta / mahine ke hisaab se hours, task % aur test average,
   aur har period mein pichle period se improvement. Weekly Report screen par dikhta hai. */
(function () {
  function J(k, f) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch (e) { return f; } }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ds(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function dayTasks(d) { return J('arjuna_tasks_' + d, []); }
  function isDone(t) { return !!(t && (t.completed || (t.ldn && t.ldn.l && t.ldn.d && t.ldn.n))); }
  function tests() { return J('arjunaHUD_testHistory', []); }
  /* ek din ke numbers */
  function dayNums(d) {
    var l = Array.isArray(dayTasks(d)) ? dayTasks(d) : [], done = l.filter(isDone);
    var taskMin = done.reduce(function (a, t) { return a + (+t.dur || 45); }, 0);
    var focusMin = +(J('arjuna_focus_log', {})[d] || 0);
    var hours = Math.max(taskMin, focusMin) / 60;
    var tt = tests().filter(function (t) { return ds(new Date(t.date)) === d; });
    return { hours: hours, total: l.length, done: done.length, tests: tt };
  }
  /* period ke buckets: day = 14 din, week = 8 hafte (Mon se), month = 6 mahine */
  function buckets(period) {
    var now = new Date(), out = [];
    if (period === 'day') {
      for (var i = 13; i >= 0; i--) { var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); out.push({ label: (d.getDate()) + '/' + (d.getMonth() + 1), days: [ds(d)] }); }
    } else if (period === 'week') {
      var mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
      for (var w = 7; w >= 0; w--) {
        var s = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() - 7 * w), days = [];
        for (var k = 0; k < 7; k++) days.push(ds(new Date(s.getFullYear(), s.getMonth(), s.getDate() + k)));
        out.push({ label: 'W' + p2(s.getDate()) + '/' + p2(s.getMonth() + 1), days: days });
      }
    } else {
      for (var m = 5; m >= 0; m--) {
        var first = new Date(now.getFullYear(), now.getMonth() - m, 1), last = new Date(first.getFullYear(), first.getMonth() + 1, 0), dd = [];
        for (var q = 1; q <= last.getDate(); q++) dd.push(ds(new Date(first.getFullYear(), first.getMonth(), q)));
        out.push({ label: first.toLocaleString('en', { month: 'short' }), days: dd });
      }
    }
    return out.map(function (b) {
      var hours = 0, total = 0, done = 0, tsc = [];
      b.days.forEach(function (d) { var n = dayNums(d); hours += n.hours; total += n.total; done += n.done; n.tests.forEach(function (t) { var p = parseFloat(t.accuracy != null ? t.accuracy : ((+t.score / +t.totalMarks) * 100)); if (!isNaN(p)) tsc.push(p); }); });
      return { label: b.label, hours: Math.round(hours * 10) / 10, taskPct: total ? Math.round(done / total * 100) : null, testAvg: tsc.length ? Math.round(tsc.reduce(function (a, x) { return a + x; }, 0) / tsc.length) : null };
    });
  }
  /* pichle period se change */
  function change(cur, prev) {
    if (cur == null || prev == null) return null;
    return prev === 0 ? (cur > 0 ? 100 : 0) : Math.round((cur - prev) / prev * 100);
  }
  function fmtChg(c, unit) { if (c == null) return '<span class="pg-na">—</span>'; var cls = c > 0 ? 'up' : c < 0 ? 'dn' : 'eq'; return '<span class="pg-c ' + cls + '">' + (c > 0 ? '▲ +' : c < 0 ? '▼ ' : '● ') + c + unit + '</span>'; }
  var period = localStorage.getItem('arjunaPgPeriod') || 'week';
  function card() {
    var b = buckets(period), max = Math.max(1, Math.max.apply(null, b.map(function (x) { return x.hours; })));
    var W = 300, H = 120, bw = W / b.length;
    var bars = b.map(function (x, i) { var h = Math.round(x.hours / max * (H - 22)); return '<g><rect x="' + (i * bw + bw * 0.2).toFixed(1) + '" y="' + (H - 18 - h) + '" width="' + (bw * 0.6).toFixed(1) + '" height="' + h + '" rx="4" fill="url(#pgG)"/><text x="' + (i * bw + bw / 2).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" fill="#8e9ab8" font-size="9">' + x.label + '</text></g>'; }).join('');
    var rows = b.map(function (x, i) {
      var p = b[i - 1] || null;
      return '<tr><td>' + x.label + '</td><td>' + x.hours + ' h' + '<br>' + fmtChg(p ? change(x.hours, p.hours) : null, '%') + '</td>' +
        '<td>' + (x.taskPct == null ? '—' : x.taskPct + '%') + '<br>' + fmtChg(p && x.taskPct != null && p.taskPct != null ? x.taskPct - p.taskPct : null, ' pts') + '</td>' +
        '<td>' + (x.testAvg == null ? '—' : x.testAvg + '%') + '<br>' + fmtChg(p && x.testAvg != null && p.testAvg != null ? x.testAvg - p.testAvg : null, ' pts') + '</td></tr>';
    }).join('');
    var last = b[b.length - 1], prev = b[b.length - 2];
    var head = last && prev ? 'This ' + (period === 'day' ? 'day' : period === 'week' ? 'week' : 'month') + ': ' + last.hours + ' h' + (change(last.hours, prev.hours) != null ? ' (' + (change(last.hours, prev.hours) > 0 ? '+' : '') + change(last.hours, prev.hours) + '% vs last)' : '') : '';
    return '<div class="pg-card"><div class="pg-top"><b>Progress</b><div class="pg-seg">' +
      ['day', 'week', 'month'].map(function (k) { return '<button data-pg="' + k + '" class="' + (k === period ? 'on' : '') + '">' + (k === 'day' ? 'Day' : k === 'week' ? 'Week' : 'Month') + '</button>'; }).join('') +
      '</div></div><div class="pg-head">' + head + '</div>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" class="pg-svg"><defs><linearGradient id="pgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f8dff"/><stop offset="1" stop-color="#ff5b8a"/></linearGradient></defs>' + bars + '</svg>' +
      '<table class="pg-tbl"><tr><th>Period</th><th>Study hours</th><th>Tasks done</th><th>Tests</th></tr>' + rows + '</table>' +
      '<div class="pg-note">Change is compared with the previous period. Tests use the date you set when adding them.</div></div>';
  }
  function mount() {
    var b = document.getElementById('wr-body'); if (!b) return;
    var old = document.getElementById('pg-root'); if (old) old.remove();
    var r = document.createElement('div'); r.id = 'pg-root'; r.innerHTML = card(); b.appendChild(r);
    r.onclick = function (e) { var t = e.target.closest('[data-pg]'); if (!t) return; period = t.getAttribute('data-pg'); localStorage.setItem('arjunaPgPeriod', period); mount(); };
  }
  function boot() {
    if (!window.WR || !window.WR.render || window.WR.render.pg) return;
    var orig = window.WR.render; var w = function () { orig.apply(this, arguments); try { mount(); } catch (e) { console.warn('progress', e); } }; w.pg = 1; window.WR.render = w;
  }
  window.arjunaProgressGraph = { buckets: buckets, mount: mount };
  if (document.readyState === 'complete') setTimeout(boot, 800); else addEventListener('load', function () { setTimeout(boot, 800); });
})();
