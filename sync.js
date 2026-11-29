/* Arjuna cloud sync: har account ka data Firestore users/{uid} me save hota hai, dusre phone par login karte hi wapas aata hai. */
(function () {
    var EX = { arjunaStudentName: 1, arjunaHUD_theme: 1, arjuna_selected_date: 1, arjuna_selected_year_month: 1, arjuna_names: 1, arjuna_uid: 1, arjuna_sync_uid: 1, arjuna_sync_at: 1, arjuna_sync_dirty: 1, arjunaLastDailyAlertDate: 1, arjunaLastRevisionAlert: 1, arjunaLastMilestone: 1, arjuna_user_email: 1, arjuna_user_mobile: 1 };
    function ok(k) { return typeof k === 'string' && k.indexOf('arjuna') === 0 && !EX[k]; }
    function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
    var rawSet = Storage.prototype.setItem, rawRem = Storage.prototype.removeItem;
    function put(k, v) { try { rawSet.call(localStorage, k, v); } catch (e) {} }
    function del(k) { try { rawRem.call(localStorage, k); } catch (e) {} }
    var timer = null, db = null, uid = null, busy = false, ready = false, pp = null;
    function init() {
        if (db) return true;
        if (!window.firebase || !firebase.firestore) return false;
        try { if (!firebase.apps.length && window.ARJUNA_FB_CFG) firebase.initializeApp(window.ARJUNA_FB_CFG); db = firebase.firestore(); return true; } catch (e) { return false; }
    }
    function collect() {
        var o = {}, n = 0;
        for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (ok(k)) { o[k] = localStorage.getItem(k); n += o[k].length; } }
        return n > 900000 ? null : o;
    }
    function mark() { put('arjuna_sync_dirty', '1'); if (!uid) return; clearTimeout(timer); timer = setTimeout(push, 5000); }
    Storage.prototype.setItem = function (k, v) { rawSet.apply(this, arguments); if (this === localStorage && ok(k)) mark(); };
    Storage.prototype.removeItem = function (k) { rawRem.apply(this, arguments); if (this === localStorage && ok(k)) mark(); };
    function push() {
        if (!uid || !ready || !init() || busy) return Promise.resolve();
        var d = collect(); if (!d) { console.warn('sync: data bahut bada hai'); return Promise.resolve(); }
        busy = true; var at = Date.now();
        return db.collection('users').doc(uid).set({ v: 1, updatedAt: at, data: d }).then(function () {
            put('arjuna_sync_at', String(at)); put('arjuna_sync_uid', uid); del('arjuna_sync_dirty'); busy = false;
        }, function (e) { busy = false; console.warn('sync push', e && e.code); });
    }
    function wipe() { var ks = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (ok(k)) ks.push(k); } ks.forEach(del); }
    function reload() {
        var n = +(sessionStorage.getItem('arjSyncR') || 0); if (n >= 2) return false;
        sessionStorage.setItem('arjSyncR', String(n + 1)); location.reload(); return true;
    }
    function apply(c, u) {
        wipe(); var d = c.data || {};
        Object.keys(d).forEach(function (k) { if (ok(k)) put(k, String(d[k])); });
        put('arjuna_sync_uid', u); put('arjuna_sync_at', String(c.updatedAt || Date.now())); del('arjuna_sync_dirty');
        return reload();
    }
    function pull(u) {
        uid = u;
        if (!init()) return Promise.resolve(false);
        return db.collection('users').doc(u).get().then(function (s) {
            ready = true;
            var prev = get('arjuna_sync_uid'), at = +get('arjuna_sync_at') || 0, dirty = get('arjuna_sync_dirty') === '1';
            if (!s.exists) {
                if (prev && prev !== u) { wipe(); put('arjuna_sync_uid', u); put('arjuna_sync_at', '0'); del('arjuna_sync_dirty'); return reload(); }
                return push().then(function () { return false; });
            }
            var c = s.data() || {}, ca = c.updatedAt || 0;
            if (prev !== u || (ca > at && !dirty)) return apply(c, u);
            if (dirty || ca < at) return push().then(function () { return false; });
            return false;
        }, function (e) { console.warn('sync pull', e && e.code); return false; });
    }
    function pullOnce(u) { if (!pp) pp = pull(u).then(function (r) { pp = null; return r; }, function () { pp = null; return false; }); return pp; }
    function start() {
        if (!window.firebase || !firebase.auth || !init()) return;
        try { if (!firebase.apps.length && window.ARJUNA_FB_CFG) firebase.initializeApp(window.ARJUNA_FB_CFG); } catch (e) {}
        firebase.auth().onAuthStateChanged(function (u) { if (u) { uid = u.uid; put('arjuna_uid', u.uid); if (get('arjunaStudentName')) pullOnce(u.uid); } else { uid = null; ready = false; } });
    }
    document.addEventListener('visibilitychange', function () {
        if (!uid) return;
        if (document.hidden) { if (get('arjuna_sync_dirty') === '1') push(); }
        else if (get('arjuna_sync_dirty') !== '1') pullOnce(uid);
    });
    addEventListener('pagehide', function () { if (uid && get('arjuna_sync_dirty') === '1') push(); });
    window.arjunaSync = { login: function (user) { return pullOnce(user.uid); }, flush: function () { return push(); } };
    start();
})();
