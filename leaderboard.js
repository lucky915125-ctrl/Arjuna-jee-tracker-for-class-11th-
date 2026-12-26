/* Asli leaderboard: students ka XP, streak aur padhai ke hours Supabase (leaderboard-api) se. Login zaroori hai. */
(function () {
    var d = document, TAB = 'hours', rows = [], poll = null, lastHash = '', started = false;
    var LB_API = 'https://jrvqowyvcyjmmkcbdgui.supabase.co/functions/v1/leaderboard-api', LB_KEY = 'sb_publishable_ihkj6vC52LESilX72TIMwQ_d24CaOY4';
    async function api(action, extra) {
        var u = user(); if (!u) throw new Error('not logged in');
        var tok = await u.getIdToken();
        var r = await fetch(LB_API, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: LB_KEY, Authorization: 'Bearer ' + LB_KEY, 'x-firebase-token': tok }, body: JSON.stringify(Object.assign({ action: action }, extra || {})) });
        var j = await r.json().catch(function () { return {}; });
        if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
        return j;
    }
    function J(k, f) { try { return JSON.parse(localStorage.getItem(k)) || f; } catch (e) { return f; } }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function wk() { var x = new Date(), t = new Date(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())), n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); var y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() + '-W' + Math.ceil(((t - y) / 864e5 + 1) / 7); }
    function stats() {
        var g = J('arjunaHUD_gamification', {}), xp = +g.xp || 0, P = window.arjunaProgress || null;
        var hw = 0, streak = +g.streak || 0, ft = 0;
        try { if (P) { P.apply && 0; hw = P.weekHours(); streak = P.streak(); ft = P.focusHoursWeek(); } } catch (e) {}
        if (!P) { var f = J('arjunaHUD_focus', {}); ft = Math.round((+f.minutes || 0) / 6) / 10; }
        var u = user(), nm = (localStorage.getItem('arjunaStudentName') || (u && (u.displayName || (u.email || '').split('@')[0])) || 'Student').trim().slice(0, 30);
        return { name: nm, xp: xp, level: Math.floor(xp / (window.LVL_XP || 5000)) + 1, streak: streak, hoursWeek: hw, focusHours: ft, week: wk(), updatedAt: Date.now() };
    }
    function user() { try { return window.firebase && firebase.auth && firebase.auth().currentUser; } catch (e) { return null; } }
    function show() { return localStorage.getItem('arjuna_lb_show') !== '0'; }
    function publish(force) {
        var u = user(); if (!u) return;
        if (!show()) { api('hide').catch(function () {}); lastHash = ''; return; }
        var s = stats(), h = [s.name, s.xp, s.streak, s.hoursWeek, s.focusHours].join('|'); if (!force && h === lastHash) return;
        api('publish', { data: s }).then(function () { lastHash = h; }).catch(function (e) { console.warn('leaderboard publish', e && e.message); });
    }
    function box() { return d.getElementById('leaderboardListContainer'); }
    function msg(t) { var c = box(); if (c) c.innerHTML = '<div class="im-empty">' + t + '</div>'; }
    function list() {
        var w = wk();
        return rows.map(function (v) { return { id: v.id, name: v.name || 'Student', xp: +v.xp || 0, streak: +v.streak || 0, level: +v.level || 1, hw: v.week === w ? (+v.hoursWeek || 0) : 0, ft: +v.focusHours || 0 }; });
    }
    function render() {
        var c = box(); if (!c) return; var u = user();
        var L = list(), key = TAB === 'hours' ? 'hw' : TAB, me = u ? u.uid : '';
        L.sort(function (a, b) { return (b[key] - a[key]) || (b.xp - a.xp); });
        var idx = L.findIndex(function (x) { return x.id === me; }), n = L.length, s = stats();
        function met(x) { return x.hw + ' h'; }
        function row(x, i) { return '<div class="im-row' + (x.id === me ? ' me' : '') + (i === 0 ? ' t1' : '') + '"><span class="rk">' + (i + 1) + '</span><div class="nm">' + esc(x.name) + (x.id === me ? ' (You)' : '') + '<small>This week: ' + x.hw + ' h</small></div><span class="xp">' + met(x) + '</span></div>'; }
        var days = 8 - (new Date().getDay() || 7);
        var pos = n > 1 && idx > -1 ? (n - 1 - idx) / (n - 1) * 100 : 50;
        var head = '';
        var hd = d.getElementById('imRankHead'), v = d.getElementById('view-leaderboard');
        if (v && !hd) { hd = d.createElement('div'); hd.id = 'imRankHead'; v.insertBefore(hd, v.firstChild); }
        if (hd) hd.innerHTML = head;
        var tabs = '';
        var pod = '';
        if (n >= 3) { pod = '<div class="pod">' + [1, 0, 2].map(function (k) { var x = L[k]; return '<div class="pd p' + (k + 1) + '"><span class="rk">' + (k + 1) + '</span><b>' + esc(x.name.split(' ')[0]) + '</b><small>' + met(x) + '</small></div>'; }).join('') + '</div>'; }
        var tg = '<label class="lbs"><input type="checkbox" id="lbShow" ' + (show() ? 'checked' : '') + '> Show my name on the leaderboard</label>';
        var top = L.slice(0, 50), out = top.map(row).join('');
        if (idx >= 50) out += '<div class="im-empty">...</div>' + row(L[idx], idx);
        c.innerHTML = tabs + pod + '<div class="lbc">' + n + ' students ne app use kiya</div><div style="display:flex;flex-direction:column;gap:8px">' + (n ? out : '<div class="im-empty">No students yet. Be the first!</div>') + '</div>' + tg;
    }
    function fetchList() {
        return api('list').then(function (j) { rows = j.rows || []; render(); }).catch(function (e) { msg('Leaderboard didn\'t load (' + (e.message || 'error') + ')'); });
    }
    function subscribe() {
        if (poll) return; var u = user();
        if (!u) return msg('Log in with email or Google for the live leaderboard (guest data isn\'t shared online).');
        publish(true); fetchList(); poll = setInterval(fetchList, 30000);
    }
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-lt]'); if (b) { TAB = b.dataset.lt; render(); } });
    d.addEventListener('change', function (e) { if (e.target.id === 'lbShow') { localStorage.setItem('arjuna_lb_show', e.target.checked ? '1' : '0'); publish(true); render(); } });
    function hook() {
        var o = window.updateLeaderboardTabView; if (typeof o !== 'function' || o.imlb) return;
        var w = function () { var r = o.apply(this, arguments); try { if (rows.length) render(); else msg('Loading students...'); subscribe(); } catch (e) { console.error(e); } return r; };
        w.imlb = 1; window.updateLeaderboardTabView = w;
        if (typeof window.openXpLeaderboardModal === 'function') window.openXpLeaderboardModal = function () { if (window.switchTab) window.switchTab('leaderboard'); };
    }
    var pubT = null; function pubSoon(f) { clearTimeout(pubT); pubT = setTimeout(function () { publish(!!f); }, 1500); }
    function authHook() { try { if (!window.firebase || !firebase.auth) return; firebase.auth().onAuthStateChanged(function (u) { if (u) { pubSoon(true); subscribe(); } else if (poll) { clearInterval(poll); poll = null; } }); } catch (e) {} }
    function boot() {
        hook(); setTimeout(hook, 800); setTimeout(hook, 2500); authHook(); setTimeout(authHook, 2000);
        setTimeout(function () { publish(true); }, 4000); setInterval(function () { publish(false); }, 60000);
        window.addEventListener('arjuna:progress', function () { pubSoon(false); });
        window.lbPublish = publish;
    }
    addEventListener('load', boot); if (document.readyState === 'complete') boot();
    document.addEventListener('visibilitychange', function () { if (document.hidden) publish(false); });
})();
