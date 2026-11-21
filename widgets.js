/* Arjuna widgets: live tiles on Home, the study squad, deep links (?go=), and the app icon badge. */
(function () {
    var GO = ['todo', 'backlog', 'flashcards', 'practice', 'focus', 'dashboard', 'roadmap', 'formulas', 'smart-planner', 'testanalysis', 'errorbook', 'settings'];
    function $(id) { return document.getElementById(id); }
    function today() { return new Date().toISOString().split('T')[0]; }
    function read(k) { try { var v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
    function isDone(t) { return !!(t.completed || t.done || (t.ldn && t.ldn.l && t.ldn.d && t.ldn.n)); }
    function pct(id) { var e = $(id); return Math.max(0, Math.min(100, parseInt(e && e.textContent) || 0)); }
    function state() {
        var t = read('arjunaHUD_tasks').filter(function (x) { return x.date === today(); }), left = t.filter(function (x) { return !isDone(x); }).length;
        var pend = read('arjunaHUD_backlog').filter(function (b) { return b.status === 'pending'; }).reduce(function (s, i) { return s + (parseInt(i.count) || 1); }, 0);
        var q = 0; try { var d = JSON.parse(localStorage.getItem('arjunaHUD_prog_v4') || '{}'); Object.keys(d).forEach(function (k) { q += Number((d[k] || {}).questionsDone || 0); }); } catch (e) {}
        return { total: t.length, left: left, done: t.length - left, pend: pend, q: q, pc: { phy: pct('physPercent'), chem: pct('chemPercent'), math: pct('mathPercent') } };
    }

    var SUBJ = [['phy', 'Physics', '125,243,255'], ['chem', 'Chemistry', '255,90,95'], ['math', 'Maths', '255,217,138']];
    function say(k, s) {
        var n = Math.floor(Date.now() / 864e5) % 2;
        if (k === 'phy') return s.left > 0 ? ['Aaj ' + s.left + ' task baaki hain. Chalo, speed pakdo!', 'Force lagao, ' + s.left + ' task nikal do!'][n] : (s.total ? 'Sab done! Ek DPP bonus ho jaye?' : 'Aaj ka plan banao, main saath hoon.');
        if (k === 'chem') return s.pend > 0 ? [s.pend + ' backlog pending. Ek-ek reaction ki tarah clear karte hain.', 'Backlog ' + s.pend + ' hai. Aaj thoda kam karein?'][n] : 'Backlog zero! Ab Galti Book dekh lo.';
        return s.q > 0 ? [s.q + ' questions ho chuke. Aaj 5 aur?', 'Ab tak ' + s.q + ' solve! Streak mat todna.'][n] : 'Pehla question solve karo, baaki khud ban jayenge.';
    }

    function build() {
        var b = $('widgetBoard'); if (!b || b.dataset.on) return; b.dataset.on = '1';
        b.innerHTML =
            '<button class="widget" style="--w:242,184,75" type="button" onclick="openSectionWithBack(\'todo\')"><span class="w-label">Aaj ka task</span><span class="w-big" id="wTasks">0</span><span class="w-sub" id="wTasksSub">Plan banao</span><span class="w-bar"><i id="wTasksBar"></i></span></button>' +
            '<button class="widget" style="--w:255,90,95" type="button" onclick="openSectionWithBack(\'backlog\')"><span class="w-label">Total backlog</span><span class="w-big" id="wBack">0</span><span class="w-sub" id="wBackSub">Koi pending nahi</span></button>' +
            '<button class="widget w-focus" style="--w:125,243,255" type="button" onclick="openSectionWithBack(\'focus\')"><span class="w-label">Focus timer</span><span class="w-ring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="r-bg" cx="32" cy="32" r="28"/><circle id="wFocusRing" class="r-fg" cx="32" cy="32" r="28" stroke-dasharray="175.9" stroke-dashoffset="0" transform="rotate(-90 32 32)"/></svg><b id="wFocusTime">25:00</b></span><span class="w-sub" id="wFocusSub">Start karo</span></button>' +
            '<button class="widget" style="--w:255,217,138" type="button" onclick="openSectionWithBack(\'practice\')"><span class="w-label">Questions solved</span><span class="w-big" id="wQs">0</span><span class="w-sub">Practice Zone kholo</span></button>';
        var sq = $('squad'), M = window.ArjunaMascots || {};
        if (sq) sq.innerHTML = SUBJ.map(function (s) {
            return '<div class="squad-card" style="--w:' + s[2] + '" role="button" tabindex="0" onclick="openSectionWithBack(\'roadmap\')"><div class="sq-art">' + (M[s[0]] || '') + '</div><div class="sq-body"><div class="sq-top"><b>' + s[1] + '</b><span id="sq_' + s[0] + 'Pct">0%</span></div><div class="sq-say" id="sq_' + s[0] + 'Say"></div><div class="w-bar"><i id="sq_' + s[0] + 'Bar"></i></div></div></div>';
        }).join('');
    }

    function badge(n) { try { if (navigator.setAppBadge) { if (n > 0) navigator.setAppBadge(n); else navigator.clearAppBadge(); } } catch (e) {} }
    var lastBadge = -1;
    function update() {
        var s = state();
        if (s.left + s.pend !== lastBadge) { lastBadge = s.left + s.pend; badge(lastBadge); }
        var h = $('view-app-hub'); if (!h || h.style.display === 'none' || !$('wTasks')) return;
        $('wTasks').textContent = s.left;
        $('wTasksSub').textContent = s.total ? s.done + ' of ' + s.total + ' ho gaye' : 'Plan banao';
        $('wTasksBar').style.width = (s.total ? 100 * s.done / s.total : 0) + '%';
        $('wBack').textContent = s.pend;
        $('wBackSub').textContent = s.pend ? 'chapters pending' : 'Koi pending nahi';
        $('wQs').textContent = s.q;
        var td = $('timerDisplay'), btn = $('timerToggleBtn'), ring = $('timerProgressRing'), run = !!(btn && /pause/i.test(btn.textContent));
        $('wFocusTime').textContent = td ? td.textContent : '25:00';
        $('wFocusSub').textContent = run ? (window.currentModeName || 'Focus') + ' chal raha hai' : 'Start karo';
        var off = ring ? (parseFloat(ring.style.strokeDashoffset || ring.getAttribute('stroke-dashoffset')) || 0) / 264 : 0;
        $('wFocusRing').setAttribute('stroke-dashoffset', (175.9 * Math.min(Math.max(off, 0), 1)).toFixed(1));
        SUBJ.forEach(function (x) { var p = s.pc[x[0]]; $('sq_' + x[0] + 'Pct').textContent = p + '%'; $('sq_' + x[0] + 'Bar').style.width = p + '%'; $('sq_' + x[0] + 'Say').textContent = say(x[0], s); });
    }

    /* open a section straight from a shortcut or link: index.html?go=backlog */
    function deepLink() {
        var go = ''; try { go = new URLSearchParams(location.search).get('go') || ''; } catch (e) {}
        if (GO.indexOf(go) < 0) return;
        var tries = 0, t = setInterval(function () {
            var lg = $('view-login'), ready = lg && lg.style.display === 'none';
            if (ready && typeof window.openSectionWithBack === 'function') { clearInterval(t); window.openSectionWithBack(go); }
            else if (++tries > 40) clearInterval(t);
        }, 400);
    }

    if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) {
        var d = e.data || {}; if (d.type !== 'arjuna-go') return;
        try { var go = new URL(d.url, location.href).searchParams.get('go'); if (GO.indexOf(go) > -1 && typeof window.openSectionWithBack === 'function') window.openSectionWithBack(go); } catch (x) {}
    });
    window.arjunaWidgets = { update: update, state: state };
    window.addEventListener('DOMContentLoaded', function () { build(); update(); setInterval(update, 1000); deepLink(); });
})();
