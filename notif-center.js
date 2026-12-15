/* Notification Center: har notification (app ki ya server push) date-wise yahan save hoti hai.
   Home ke upar bell se khulta hai. Store: IndexedDB 'arjuna_notif' (service worker bhi isi mein likhta hai). */
(function () {
  var items = [], ready = false, mute = false, lastKey = '', lastAt = 0, MAX = 400;
  function idb() { return new Promise(function (ok, no) { var r = indexedDB.open('arjuna_notif', 1); r.onupgradeneeded = function () { r.result.createObjectStore('n', { keyPath: 'id' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function allN() { return idb().then(function (db) { return new Promise(function (ok) { var q = db.transaction('n').objectStore('n').getAll(); q.onsuccess = function () { ok(q.result || []); }; q.onerror = function () { ok([]); }; }); }).catch(function () { return []; }); }
  function putN(it) { return idb().then(function (db) { return new Promise(function (ok) { var t = db.transaction('n', 'readwrite'); t.objectStore('n').put(it); t.oncomplete = ok; t.onerror = ok; }); }).catch(function () {}); }
  function delN(ids) { return idb().then(function (db) { return new Promise(function (ok) { var t = db.transaction('n', 'readwrite'), s = t.objectStore('n'); ids.forEach(function (i) { s.delete(i); }); t.oncomplete = ok; t.onerror = ok; }); }).catch(function () {}); }
  function sortDesc(a) { return a.sort(function (x, y) { return y.ts - x.ts; }); }
  function load() { return allN().then(function (a) { items = sortDesc(a); ready = true; badge(); }); }
  function unread() { return items.filter(function (i) { return !i.read; }).length; }
  function badge() {
    var n = unread(), els = document.querySelectorAll('.arbell .n');
    for (var i = 0; i < els.length; i++) { els[i].textContent = n > 99 ? '99+' : n; els[i].hidden = !n; }
    try { if (navigator.setAppBadge) { n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } } catch (e) {}
  }
  function add(title, body, type) {
    title = String(title || 'Arjuna'); body = String(body || '');
    var key = title + '|' + body, now = Date.now();
    if (key === lastKey && now - lastAt < 4000) return null; lastKey = key; lastAt = now;
    var it = { id: now + '-' + Math.random().toString(36).slice(2, 7), ts: now, title: title, body: body, type: type || 'app', read: false };
    items.unshift(it); putN(it);
    if (items.length > MAX) { var old = items.splice(MAX); delN(old.map(function (o) { return o.id; })); }
    badge(); try { window.dispatchEvent(new Event('arjuna:notif')); } catch (e) {}
    return it;
  }
  /* purani notifications bhi pakdo: new Notification(...) aur registration.showNotification(...) */
  (function () {
    var N = window.Notification; if (N && !N.arw) {
      var W = function (t, o) { if (!mute) add(t, o && o.body); return new N(t, o); };
      W.prototype = N.prototype; W.arw = 1; W.requestPermission = function () { return N.requestPermission.apply(N, arguments); };
      Object.defineProperty(W, 'permission', { get: function () { return N.permission; } }); window.Notification = W;
    }
    try { var P = ServiceWorkerRegistration.prototype, o = P.showNotification; if (o && !o.arw) { P.showNotification = function (t, op) { if (!mute) add(t, op && op.body); return o.apply(this, arguments); }; P.showNotification.arw = 1; } } catch (e) {}
  })();
  /* naye features ke liye: inbox + system notification + in-app banner */
  function toast(t, b) {
    var e = document.getElementById('arToast'); if (!e) { e = document.createElement('div'); e.id = 'arToast'; document.body.appendChild(e); }
    e.innerHTML = '<b></b><span></span>'; e.firstChild.textContent = t; e.lastChild.textContent = b || ''; e.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(function () { e.className = ''; }, 5000);
    e.onclick = function () { e.className = ''; open(); };
  }
  function notify(title, body, opt) {
    opt = opt || {}; var it = add(title, body, opt.type || 'app'); if (!it) return;
    mute = true;
    try {
      if (window.Notification && Notification.permission === 'granted') {
        var o = { body: body, icon: 'icon-192.png', badge: 'icon-192.png', tag: opt.tag || it.id, data: { url: opt.url || './' } };
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { mute = true; try { if (r) r.showNotification(title, o); else new Notification(title, o); } catch (e) {} mute = false; }).catch(function () {});
        else new Notification(title, o);
      }
    } catch (e) {}
    mute = false;
    if (!document.hidden) toast(title, body);
  }
  /* panel */
  function dayLabel(ts) {
    var d = new Date(ts), t = new Date(), y = new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1);
    if (d.toDateString() === t.toDateString()) return 'Aaj'; if (d.toDateString() === y.toDateString()) return 'Kal';
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }
  function tm(ts) { return new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function paint() {
    var box = document.getElementById('arNtBody'); if (!box) return;
    if (!items.length) { box.innerHTML = '<div class="ntE">Abhi koi notification nahi.<br><small>Reminder, class alert aur lecture ke alerts yahan save hote hain.</small></div>'; return; }
    var h = '', cur = '';
    items.forEach(function (i) { var l = dayLabel(i.ts); if (l !== cur) { cur = l; h += '<div class="ntD">' + esc(l) + '</div>'; } h += '<div class="ntI' + (i.read ? '' : ' un') + '"><div class="ntT"><b>' + esc(i.title) + '</b><time>' + tm(i.ts) + '</time></div>' + (i.body ? '<p>' + esc(i.body) + '</p>' : '') + '</div>'; });
    box.innerHTML = h;
  }
  function open() {
    var p = document.getElementById('arNt');
    if (!p) { p = document.createElement('div'); p.id = 'arNt'; p.innerHTML = '<div class="ntH"><button type="button" id="arNtX" aria-label="Band karo">&#8592;</button><b>Notifications</b><button type="button" id="arNtC">Clear</button></div><div id="arNtBody"></div>'; document.body.appendChild(p);
      p.querySelector('#arNtX').onclick = function () { p.classList.remove('on'); };
      p.querySelector('#arNtC').onclick = function () { if (confirm('Saari notifications hata dein?')) { delN(items.map(function (i) { return i.id; })); items = []; badge(); paint(); } }; }
    p.classList.toggle('dh', !!document.querySelector('#ar2.dh')); load().then(function () { paint(); p.classList.add('on'); setTimeout(function () { var ch = items.filter(function (i) { return !i.read; }); ch.forEach(function (i) { i.read = true; putN(i); }); badge(); }, 1200); });
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.arbell')) { e.preventDefault(); open(); } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  window.addEventListener('focus', load);
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.arjunaNotif) load().then(function () { var p = document.getElementById('arNt'); if (p && p.classList.contains('on')) paint(); if (!document.hidden) toast(e.data.arjunaNotif.title, e.data.arjunaNotif.body); }); });
  window.arjunaNotif = {
    bell: function () { var n = unread(); return '<button class="arbell" type="button" aria-label="Notifications"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg><b class="n"' + (n ? '' : ' hidden') + '>' + (n > 99 ? '99+' : n) + '</b></button>'; },
    notify: notify, add: add, open: open, list: function () { return items.slice(); }, unread: unread, reload: load
  };
  load();
})();
