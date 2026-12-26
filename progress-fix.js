/* Progress fix: asli din-streak aur is hafte ke ghante (planner ke done tasks + focus timer se).
   Pehle streak sirf manual check-in se badhta tha aur hafte ke ghante hamesha 0 rehte the. */
(function () {
  function J(k, f) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch (e) { return f; } }
  function S(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ds(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; }
  function isDone(t) { return !!(t && (t.completed || (t.ldn && t.ldn.l && t.ldn.d && t.ldn.n))); }

  /* focus timer ke minutes din ke hisaab se alag likho (pehle sirf lifetime total tha) */
  function trackFocus() {
    var f = J('arjunaHUD_focus', { minutes: 0 }), m = +f.minutes || 0, raw = localStorage.getItem('arjuna_focus_last'), last = raw === null ? m : +raw;
    if (m > last) {
      var log = J('arjuna_focus_log', {}), k = ds(new Date()); log[k] = Math.round(((+log[k] || 0) + (m - last)) * 10) / 10;
      var keys = Object.keys(log).sort(); while (keys.length > 90) delete log[keys.shift()];
      S('arjuna_focus_log', log);
    }
    localStorage.setItem('arjuna_focus_last', String(m));
  }
  function taskMinutes(d) {
    var list = J('arjuna_tasks_' + d, []), m = 0;
    if (!Array.isArray(list)) return 0;
    list.forEach(function (t) { if (isDone(t)) m += +t.dur || 45; });
    return m;
  }
  function weekDates() { var n = new Date(), k = (n.getDay() + 6) % 7, mon = addDays(n, -k), o = []; for (var i = 0; i < 7; i++) o.push(ds(addDays(mon, i))); return o; }
  function weekHours() {
    var log = J('arjuna_focus_log', {}), dates = weekDates(), sw = null;
    try { sw = window.arjunaStats && window.arjunaStats.hoursWeek(); } catch (e) {}
    var tot = 0;
    dates.forEach(function (d, i) {
      var th = sw && sw[i] != null ? +sw[i] : taskMinutes(d) / 60, fh = (+log[d] || 0) / 60;
      tot += Math.max(th, fh);
    });
    return Math.round(tot * 10) / 10;
  }
  function active(d) {
    if (taskMinutes(d) > 0) return true;
    var list = J('arjuna_tasks_' + d, []); if (Array.isArray(list) && list.some(isDone)) return true;
    if ((+J('arjuna_focus_log', {})[d] || 0) > 0) return true;
    return !!J('arjuna_active_days', {})[d];
  }
  function markToday() { var a = J('arjuna_active_days', {}), t = ds(new Date()); if (!a[t] && active(t)) { a[t] = 1; S('arjuna_active_days', a); } }
  function streak() {
    var d = new Date(), n = 0;
    if (!active(ds(d))) d = addDays(d, -1);        /* aaj abhi tak kuch nahi kiya to kal se gino, streak toot'ti nahi */
    for (var i = 0; i < 400; i++) { if (active(ds(d))) { n++; d = addDays(d, -1); } else break; }
    return n;
  }
  function apply() {
    try {
      trackFocus(); markToday();
      var s = streak(), g = J('arjunaHUD_gamification', { xp: 0, streak: 0 });
      if (+g.streak !== s) {
        g.streak = s; S('arjunaHUD_gamification', g);
        try { arjunaGamification.streak = s; } catch (e) {}
        try { if (window.updateHeaderStats) window.updateHeaderStats(); } catch (e) {}
        try { if (typeof updateGamificationUI === 'function') updateGamificationUI(); } catch (e) {}
      }
      window.dispatchEvent(new Event('arjuna:progress'));
    } catch (e) { console.warn('progress-fix', e); }
  }
  function isActive(d) { return active(d); }
  function markDay(d) { var a = J('arjuna_active_days', {}); if (!a[d]) { a[d] = 1; S('arjuna_active_days', a); } apply(); }
  window.arjunaProgress = { isActive: isActive, markDay: markDay, streak: streak, weekHours: weekHours, apply: apply, focusHoursWeek: function () { var l = J('arjuna_focus_log', {}); return Math.round(weekDates().reduce(function (s, d) { return s + (+l[d] || 0); }, 0) / 6) / 10; } };

  var t = null; function soon() { clearTimeout(t); t = setTimeout(apply, 600); }
  function wrap() {
    var o = window.saveTodoList; if (typeof o !== 'function' || o.pf) return;
    var w = function () { var r = o.apply(this, arguments); soon(); return r; }; w.pf = 1; window.saveTodoList = w;
  }
  function boot() { wrap(); setTimeout(wrap, 1500); setTimeout(apply, 1200); setInterval(apply, 20000); document.addEventListener('visibilitychange', function () { if (!document.hidden) apply(); }); }
  if (document.readyState === 'complete') boot(); else addEventListener('load', boot);
})();
