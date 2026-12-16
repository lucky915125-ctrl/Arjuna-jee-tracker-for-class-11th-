/* Lecture alerts: chalte lecture ke dauran kam se kam 4 notifications (lecture 40 min+ ho to 5).
   Server (Supabase push) se bhi schedule hote hain, isliye app band hone par bhi aate hain.
   Push na ho to app khula hone par yahin se local bajte hain. Sab notification center mein save hote hain. */
(function () {
  function J(k, f) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch (e) { return f; } }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ds(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function toMin(s) { var m = /(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(s || ''); if (!m) return null; var h = +m[1], ap = (m[3] || '').toUpperCase(); if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return h * 60 + (+m[2]); }
  function slot(t) { if (!t || !t.time) return null; var p = String(t.time).split(/\s*[-\u2013]\s*/), s = toMin(p[0]), e = p[1] ? toMin(p[1]) : null; if (s == null) return null; if (e == null || e <= s) e = s + (+t.dur || 60); return [s, e]; }
  function isLecture(t) { return /lecture/i.test(t.category || '') || /\b(lecture|class)\b/i.test((t.text || '') + ' ' + (t.chap || '')); }
  function isDone(t) { return !!(t.completed || t.done || (t.ldn && t.ldn.l && t.ldn.d && t.ldn.n)); }
  function points(D) {
    var f = D >= 40 ? [0.12, 0.3, 0.5, 0.7] : [0.25, 0.5, 0.75], p = f.map(function (x) { return Math.max(1, Math.round(D * x)); });
    p.push(Math.max(1, D - (D >= 40 ? 4 : 3)));
    for (var i = 1; i < p.length; i++) if (p[i] <= p[i - 1]) p[i] = p[i - 1] + 1;
    return p;
  }
  var M5 = ['First 5 minutes: listen carefully, keep your phone away', 'If a concept isn\'t clear, note it down now', 'Half the lecture is done. Write one point so far in your own words', 'Make a list of your doubts so far', 'The lecture is ending. Complete your notes'];
  var M4 = ['Focus check: keep listening and keep taking notes', 'Half the lecture is done. Write one point in your own words', 'Final stretch: make your doubt list', 'The lecture is ending. Complete your notes'];
  /* aaj se agle 3 din ke saare lecture ke alerts */
  function plan(days) {
    var out = [], now = new Date();
    for (var k = 0; k < (days || 3); k++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k), date = ds(d), list = J('arjuna_tasks_' + date, []);
      if (!Array.isArray(list)) continue;
      list.forEach(function (t, ti) {
        if (!isLecture(t)) return; var s = slot(t); if (!s) return;
        var D = s[1] - s[0], pts = points(D), M = pts.length === 5 ? M5 : M4, name = String(t.chap || t.text || 'Lecture').replace(/^\[[^\]]*\]\s*/, '').slice(0, 60);
        var id = t.id != null ? String(t.id) : date + '-' + ti;
        pts.forEach(function (m, i) {
          var at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, s[0] + m).getTime(), left = D - m;
          out.push({ key: id + '|L' + (i + 1), task: t, done: isDone(t), at: at, title: '\uD83D\uDCD6 ' + name + (left > 0 ? ' \u00B7 ' + left + ' min left' : ''), body: M[i] });
        });
      });
    }
    return out;
  }
  /* server push rows (supabase-push.js ise sync ke time bulata hai) */
  window.arjunaLectureRows = function (endpoint, now) {
    var rows = [];
    plan(3).forEach(function (p) {
      if (p.at <= now || p.at > now + 72 * 3600000) return;
      rows.push({ id: p.key, endpoint: endpoint, send_at: new Date(p.at).toISOString(), title: p.title, body: p.body, url: './?go=todo', sent: !!p.done });
    });
    return rows;
  };
  /* local fallback: sirf tab jab push active nahi hai */
  var pushOn = false;
  function checkPush() {
    try { if (!('serviceWorker' in navigator) || !window.Notification || Notification.permission !== 'granted') { pushOn = false; return; }
      navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) { pushOn = !!s; }).catch(function () { pushOn = false; }); } catch (e) { pushOn = false; }
  }
  function tick() {
    if (pushOn) return;
    var now = Date.now();
    plan(1).forEach(function (p) {
      if (p.done || now < p.at || now > p.at + 4 * 60000) return;
      var fk = 'arjuna_lec_f_' + ds(new Date(p.at)) + '_' + p.key; if (localStorage.getItem(fk)) return; localStorage.setItem(fk, '1');
      if (window.arjunaNotif) window.arjunaNotif.notify(p.title, p.body, { tag: p.key });
    });
    try { var keys = Object.keys(localStorage).filter(function (k) { return k.indexOf('arjuna_lec_f_') === 0; }), cut = ds(new Date(Date.now() - 3 * 864e5)); keys.forEach(function (k) { if (k.slice(13, 23) < cut) localStorage.removeItem(k); }); } catch (e) {}
  }
  window.arjunaLecture = { plan: plan, points: points };
  function boot() { checkPush(); setInterval(checkPush, 60000); setInterval(tick, 15000); setTimeout(tick, 3000); }
  if (document.readyState === 'complete') boot(); else addEventListener('load', boot);
})();
