/* Arjuna home: mission card, live tile info, feature titles, theme flag */
(function () {
    var NAMES = { 'todo': 'Today\'s Plan', 'focus': 'Focus Mode', 'practice': 'Practice Zone', 'errorbook': 'Mistake Book', 'backlog': 'Backlog Clear', 'roadmap': 'Syllabus Map', 'dashboard': 'Progress', 'smart-hud': 'Rank Radar', 'smart-planner': 'Auto Planner', 'formulas': 'Formula Vault', 'flashcards': 'Flashcards', 'analytics': 'Study Stats', 'testanalysis': 'Test Lab', 'lofi': 'Lofi Radio', 'settings': 'Settings' };
    var LINES = ['One chapter today, less stress tomorrow.', 'A little every day, and the rank follows.', 'Mistake Book first, then a new chapter.', 'One DPP now, the rest later.', '25 minute focus, phir chhota break.', 'Start cutting your backlog from today.', 'Can\'t recall a formula? Write it out.', 'Don\'t repeat a mistake, that\'s real revision.', 'Don\'t fear mock tests, they show the truth.', 'Full sleep, full memory.', 'Write tomorrow\'s plan tonight.', 'Finish a small target, momentum will follow.'];
    var JEE = new Date('2028-01-24T00:00:00');
    function $(id) { return document.getElementById(id); }
    function today() { return new Date().toISOString().split('T')[0]; }
    function read(k) { try { var v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
    function isDone(t) { return !!(t.completed || t.done || (t.ldn && t.ldn.l && t.ldn.d && t.ldn.n)); }
    function title(t) { var s = t.chap || String(t.text || t.title || t.name || t.task || '').replace(/^\[[^\]]*\]\s*/, ''); s = s || 'next task'; return s.length > 26 ? s.slice(0, 25) + '…' : s; }

    function tile(key) { return document.querySelector('.hub-grid-item[onclick*="\'' + key + '\'"]'); }
    function setTile(key, text, badge) {
        var t = tile(key); if (!t) return;
        var s = t.querySelector('.hub-sub'); if (s && text) s.textContent = text;
        var b = t.querySelector('.hub-badge');
        if (badge > 0) { if (!b) { b = document.createElement('span'); b.className = 'hub-badge'; t.appendChild(b); } b.textContent = badge > 99 ? '99+' : badge; }
        else if (b) b.remove();
    }

    function update() {
        if (!$('heroDays')) return;
        $('heroDays').textContent = Math.max(0, Math.ceil((JEE - Date.now()) / 864e5));
        var name = ''; try { name = (localStorage.getItem('arjunaStudentName') || '').trim().split(/\s+/)[0]; } catch (e) {}
        $('heroName').textContent = name ? 'Namaste, ' + name : 'Namaste';
        $('heroLine').textContent = LINES[Math.floor(Date.now() / 864e5) % LINES.length];

        var t = read('arjunaHUD_tasks').filter(function (x) { return x.date === today(); });
        var left = t.filter(function (x) { return !isDone(x); }), d = t.length - left.length, next = left[0];
        $('heroDone').textContent = !t.length ? 'Make today\'s plan' : (next ? 'Next: ' + title(next) : 'All done, well done');
        $('heroGo').hidden = !next;
        $('heroRing').setAttribute('stroke-dasharray', (t.length ? 327 * d / t.length : 0) + ' 327');

        var openErr = read('arjunaHUD_errorbook').filter(function (e) { return !e.resolved; }).length;
        var pend = read('arjunaHUD_backlog').filter(function (b) { return b.status === 'pending'; }).reduce(function (s, i) { return s + (parseInt(i.count) || 1); }, 0);
        setTile('todo', t.length ? d + ' of ' + t.length + ' done' : 'Make today\'s plan', left.length);
        setTile('errorbook', openErr ? openErr + ' mistakes left' : 'All clear', openErr);
        setTile('backlog', pend ? pend + ' pending' : 'No backlog', pend);
    }

    var FEAT = {
        'todo': ['Today\'s Plan', 'What to study today, in one place', 'fa-tasks', '165,150,255'], 'focus': ['Focus Mode', 'One session, full focus', 'fa-bullseye', '165,150,255'],
        'practice': ['Practice Zone', 'Solve questions, build speed', 'fa-pencil-alt', '165,150,255'], 'errorbook': ['Mistake Book', 'Log your mistakes, don\'t repeat them', 'fa-book-open', '165,150,255'],
        'backlog': ['Backlog Clear', 'Pending chapters, cleared one by one', 'fa-layer-group', '165,150,255'], 'roadmap': ['Syllabus Map', 'Full syllabus, chapter by chapter', 'fa-route', '165,150,255'],
        'dashboard': ['Progress', 'Progress so far', 'fa-chart-line', '165,150,255'], 'smart-hud': ['Rank Radar', 'Your prep at a glance', 'fa-crosshairs', '165,150,255'],
        'smart-planner': ['Auto Planner', 'Your day, built by you', 'fa-magic', '165,150,255'], 'formulas': ['Formula Vault', 'Saare formulas, ek jagah', 'fa-square-root-alt', '165,150,255'],
        'flashcards': ['Flashcards', 'Understand it, don\'t just memorize', 'fa-clone', '165,150,255'], 'analytics': ['Study Stats', 'Study report', 'fa-chart-bar', '165,150,255'],
        'testanalysis': ['Test Lab', 'Learn after tests, right here', 'fa-flask', '165,150,255'], 'settings': ['Settings', 'The app works your way', 'fa-cog', '165,150,255'],
        'leaderboard': ['Toppers', 'Get ahead of your friends', 'fa-trophy', '165,150,255']
    };
    function subj() {
        [['subjPhy', 'physPercent'], ['subjChem', 'chemPercent'], ['subjMath', 'mathPercent']].forEach(function (p) {
            var src = $(p[1]), el = $(p[0]); if (!el) return;
            var v = Math.max(0, Math.min(100, parseInt(src && src.textContent) || 0));
            el.textContent = v + '%'; $(p[0] + 'Bar').style.width = v + '%';
        });
    }

    /* ---- calmer screens: forms fold away, labels in sentence case ---- */
    var ACC = { 'todo': ['Add lecture', 'Add custom task'], 'backlog': ['Add backlog'], 'errorbook': ['Log a mistake'] };
    function accordions(id) {
        var v = $('view-' + id), names = ACC[id]; if (!v || !names || v.dataset.acc) return;
        var cards = [].filter.call(v.querySelectorAll('.hud-card'), function (c) { return !c.parentElement.closest('.hud-card') && c.querySelectorAll('input,select,textarea').length >= 2 && c.querySelector('button'); });
        cards.slice(0, names.length).forEach(function (c, i) {
            var hd = document.createElement('button'); hd.type = 'button'; hd.className = 'acc-head'; hd.setAttribute('aria-expanded', 'false');
            hd.innerHTML = '<span></span><i class="fas fa-plus"></i>'; hd.firstChild.textContent = names[i];
            hd.onclick = function () { var open = c.classList.toggle('collapsed') === false; hd.setAttribute('aria-expanded', open); hd.lastChild.className = 'fas ' + (open ? 'fa-minus' : 'fa-plus'); };
            c.classList.add('acc', 'collapsed'); c.insertBefore(hd, c.firstChild);
        });
        v.dataset.acc = '1';
    }
    var KEEP = /\b(JEE|NTA|DPP|AIR|PYQs?|XP|HUD|AI|PDF|NCERT|IIT|NIT|MCQ|CSV|ID|NEET|OK|FAQ)\b|\bL-D-N\b/gi;
    function sentence(s) { return s.toLowerCase().replace(/^\s*[a-z]/, function (c) { return c.toUpperCase(); }).replace(KEEP, function (m) { return m.toUpperCase(); }); }
    function polishAll() {
        document.querySelectorAll('.section-view *').forEach(function (el) {
            if (el.children.length || /^(SCRIPT|STYLE|OPTION|SELECT|INPUT|TEXTAREA|CANVAS|SVG|TEXT)$/i.test(el.tagName) || el.id === 'timerToggleBtn' || el.closest('svg')) return;
            var t = el.textContent, tr = t.trim();
            if (tr.length > 3 && /[A-Z]{3}/.test(tr) && tr === tr.toUpperCase() && !/^[\d\W]+$/.test(tr)) el.textContent = t.replace(tr, sentence(tr));
        });
    }
    var polishTimer = 0;
    function schedulePolish() { clearTimeout(polishTimer); polishTimer = setTimeout(polishAll, 250); }
    function navState(id) { document.querySelectorAll('.bnav-i').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-go') === id); }); }
    window.toggleMore = function () { var m = $('moreFeatures'), b = $('moreBtn'), open = m.hidden; m.hidden = !open; b.setAttribute('aria-expanded', open); b.firstChild.textContent = open ? 'Kam dikhao' : 'See all features'; };
    window.toggleMoreFeatures = function (b) { var l = b.nextElementSibling, open = l.hidden; l.hidden = !open; b.setAttribute('aria-expanded', open); };
    function decorate(id) {
        var f = FEAT[id];
        document.body.setAttribute('data-view', id); navState(id);
        document.body.style.setProperty('--feat', f ? f[3] : '165,150,255');
        setTimeout(function () {
            var v = $('view-' + id), bar = v && v.querySelector('.back-bar-header');
            if (v && f && !v.querySelector('.feat-head')) {
                var hd = document.createElement('div'); hd.className = 'feat-head';
                hd.innerHTML = '<span class="feat-ico"><i class="fas ' + f[2] + '"></i></span><div><div class="feat-name"></div><div class="feat-sub"></div></div>';
                hd.querySelector('.feat-name').textContent = f[0]; hd.querySelector('.feat-sub').textContent = f[1];
                if (bar) bar.insertAdjacentElement('afterend', hd); else v.insertBefore(hd, v.firstChild);
            }
            accordions(id); polishAll();
            if (id === 'app-hub') { try { if (typeof recalculateSubjectGauges === 'function') recalculateSubjectGauges(); } catch (e) {} subj(); update(); }
        }, 0);
    }
    ['switchTab', 'openSectionWithBack', 'goBackToHub'].forEach(function (n) {
        var f = window[n];
        if (typeof f === 'function') window[n] = function (id) { var r = f.apply(this, arguments); decorate(n === 'goBackToHub' ? 'app-hub' : id); return r; };
    });
    function flag(theme) { document.documentElement.setAttribute('data-theme', theme === 'white' ? 'light' : 'dark'); }
    var ct = window.changeTheme;
    if (typeof ct === 'function') window.changeTheme = function (th) { th = th === 'white' ? 'white' : 'cyan'; flag(th); return ct.call(this, th); };

    window.addEventListener('DOMContentLoaded', function () {
        try { flag(localStorage.getItem('arjunaHUD_theme')); } catch (e) {}
        update(); subj(); document.body.setAttribute('data-view', 'app-hub'); navState('app-hub'); polishAll();
        new MutationObserver(schedulePolish).observe(document.body, { childList: true, subtree: true });
        setInterval(function () { var h = $('view-app-hub'); if (h && h.style.display !== 'none') { update(); subj(); } }, 4000);
    });
})();
