/* Server push: app poori tarah band ho tab bhi reminder aaye.
   Ye tabhi kaam karta hai jab (1) index.html me ARJUNA_VAPID_KEY bhari ho aur (2) push-server/ ka Cloud Function deploy ho.
   Key khali ho to ye file kuch nahi karti aur app pehle jaisa chalta hai. */
(function () {
    var VAPID = window.ARJUNA_VAPID_KEY || '';
    if (!VAPID) return;
    var CFG = {
        apiKey: 'AIzaSyBuNF4hTPo43vMpT6NdQiH_-Zq4LsPZbeg', authDomain: 'arjuna-jee-tracker.firebaseapp.com', projectId: 'arjuna-jee-tracker',
        storageBucket: 'arjuna-jee-tracker.firebasestorage.app', messagingSenderId: '712514404112', appId: '1:712514404112:web:da303495d2bfc9164faf95'
    };
    var lastHash = '';
    function tasks() { try { var v = JSON.parse(localStorage.getItem('arjunaHUD_tasks') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
    function startOf(t) {
        var s = String(t.time || '').split(/\s*[-\u2013]\s*/)[0], m = s.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i); if (!m || !t.date) return null;
        var h = +m[1], mi = +m[2], ap = (m[3] || '').toUpperCase(); if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0;
        var d = t.date.split('-'); return new Date(+d[0], +d[1] - 1, +d[2], h, mi, 0).getTime();
    }
    function items() {
        var now = Date.now(), out = [];
        tasks().forEach(function (t) {
            if (t.completed || t.done || (t.ldn && t.ldn.l && t.ldn.d && t.ldn.n)) return;
            var at = startOf(t); if (!at) return;
            var name = String(t.chap || t.text || 'Lecture').replace(/^\[[^\]]*\]\s*/, '');
            [[at - 10 * 60000, '10 minute baad shuru hoga'], [at, 'ka time ho gaya']].forEach(function (p) {
                if (p[0] > now && p[0] < now + 72 * 3600000) out.push({ id: t.id + '|' + p[0], at: p[0], type: /^\[backlog/i.test(String(t.text||'')) ? 'backlog' : (/^\[lecture/i.test(String(t.text||'')) ? 'lecture' : ''), title: 'Arjuna JEE', body: (t.sub ? t.sub + ': ' : '') + name + ' ' + p[1], url: './?go=todo' });
            });
        });
        return out;
    }
    function sync(force) {
        try {
            if (!('Notification' in window) || Notification.permission !== 'granted' || !window.firebase || !firebase.messaging || !navigator.serviceWorker) return;
            var list = items(), hash = JSON.stringify(list.map(function (i) { return i.id; }));
            if (!force && hash === lastHash) return;
            if (!firebase.apps.length) firebase.initializeApp(CFG);
            navigator.serviceWorker.ready.then(function (reg) {
                return firebase.messaging().getToken({ vapidKey: VAPID, serviceWorkerRegistration: reg });
            }).then(function (token) {
                if (!token) return;
                return firebase.firestore().collection('reminders').doc(token).set({ token: token, items: list, updatedAt: Date.now() }).then(function () { lastHash = hash; });
            }).catch(function () {});
        } catch (e) {}
    }
    window.addEventListener('load', function () { setTimeout(function () { sync(true); }, 3000); setInterval(sync, 60000); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) sync(true); });
})();
