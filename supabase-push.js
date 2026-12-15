/* ARJUNA – Supabase Web Push (app band hone par bhi reminder).
   Firebase ki jagah ye file use karo. Load karo index.html mein push-register.js ki jagah. */
(function () {
  var SUPA_URL = 'https://jrvqowyvcyjmmkcbdgui.supabase.co';
  var SUPA_KEY = 'sb_publishable_ihkj6vC52LESilX72TIMwQ_d24CaOY4';
  var VAPID_PUBLIC = 'BL_uO4wLYqJ1p8KiBXSwFCKVq7uiNNauH-tofnyl-FgJSFF0rS4PhI3Z7JII4aB3bPPyxEYcWwJRXc8RAcBn4Ds';
  var HEAD = { 'Content-Type': 'application/json', apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY };

  function b64urlToBytes(s) {
    var pad = '='.repeat((4 - s.length % 4) % 4);
    var raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(raw, function (c) { return c.charCodeAt(0); });
  }
  function keyToB64(buf) {
    return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function tasks() { try { var v = JSON.parse(localStorage.getItem('arjunaHUD_tasks') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }

  // "5:30 PM" + date "2026-12-05" -> timestamp
  function startOf(t) {
    var s = String(t.time || '').split(/\s*[-\u2013]\s*/)[0];
    var m = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!m || !t.date) return null;
    var h = +m[1], mi = +m[2], ap = (m[3] || '').toUpperCase();
    if (ap === 'PM' && h < 12) h += 12;
    if (ap === 'AM' && h === 12) h = 0;
    var d = String(t.date).split('-');
    return new Date(+d[0], +d[1] - 1, +d[2], h, mi, 0).getTime();
  }

  async function upsert(table, rows, conflict) {
    return fetch(SUPA_URL + '/rest/v1/' + table + '?on_conflict=' + conflict, {
      method: 'POST',
      headers: Object.assign({ Prefer: 'resolution=merge-duplicates' }, HEAD),
      body: JSON.stringify(rows)
    });
  }

  async function getSubscription() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
    if (Notification.permission !== 'granted') return null;
    var reg = await navigator.serviceWorker.ready;
    var sub = await reg.pushManager.getSubscription();
    var want = b64urlToBytes(VAPID_PUBLIC);
    if (sub) {
      // purani subscription kisi aur VAPID key se bani ho to hata kar naya banao
      var have = sub.options && sub.options.applicationServerKey ? new Uint8Array(sub.options.applicationServerKey) : null;
      var same = have && have.length === want.length && have.every(function (b, i) { return b === want[i]; });
      if (!same) { await sub.unsubscribe(); sub = null; }
    }
    if (!sub) {
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want });
    }
    return sub;
  }

  async function sync() {
    try {
      var sub = await getSubscription();
      if (!sub) return;
      var endpoint = sub.endpoint;
      await upsert('push_subscriptions', [{
        endpoint: endpoint,
        p256dh: keyToB64(sub.getKey('p256dh')),
        auth: keyToB64(sub.getKey('auth')),
        updated_at: new Date().toISOString()
      }], 'endpoint');

      var now = Date.now(), rows = [];
      tasks().forEach(function (t) {
        if (!t || !t.id || t.completed || t.done) return;
        var at = startOf(t);
        if (!at) return;
        var name = String(t.chap || t.text || t.title || 'Study Task').replace(/^\[[^\]]*\]\s*/, '');
        var sub2 = t.sub ? t.sub + ': ' : '';
        [[at - 10 * 60000, '10m', '10 minute baad shuru hoga'], [at, 'exact', 'ka time ho gaya']].forEach(function (p) {
          if (p[0] <= now || p[0] > now + 72 * 3600000) return;
          rows.push({ id: t.id + '|' + p[1], endpoint: endpoint, send_at: new Date(p[0]).toISOString(),
            title: 'Arjuna JEE', body: sub2 + name + ' ' + p[2], url: './?go=todo', sent: false });
        });
      });
      try { if (window.arjunaLectureRows) rows = rows.concat(window.arjunaLectureRows(endpoint, now)); } catch (e) {}
      if (rows.length) await upsert('reminders', rows, 'id');
    } catch (e) { /* silent: app hamesha chalti rahe */ }
  }

  // Notification permission user ke click par maango
  document.addEventListener('click', function once() {
    document.removeEventListener('click', once);
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(function (p) { if (p === 'granted') sync(); });
    }
  });

  window.addEventListener('load', function () { setTimeout(sync, 3000); });
  setInterval(sync, 60000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) sync(); });
  window.arjunaPushSync = sync;
})();
