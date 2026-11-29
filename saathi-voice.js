/* App ke andar ke notification ab Arjuna Saathi bolta hai (bubble + awaaz). App band ho to normal push chalta hai. */
(function () {
    var N = window.Notification, V = 'arjuna_saathi_voice', q = [], busy = false, pend = null, seen = {};
    function clean(s) { return String(s || '').replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim(); }
    function bubble(t) {
        var d = document; if (!d.body) return;
        var s = d.createElement('div'); s.className = 'im-say'; s.textContent = t; d.body.appendChild(s);
        setTimeout(function () { s.classList.add('x'); setTimeout(function () { s.remove(); }, 600); }, Math.min(9000, 3000 + t.length * 55));
    }
    function speak(t, done) {
        if (localStorage.getItem(V) === 'off' || !window.speechSynthesis) { setTimeout(done, Math.min(4000, t.length * 55)); return; }
        try {
            speechSynthesis.cancel();
            var u = new SpeechSynthesisUtterance(t.slice(0, 300)), st = false; u.lang = 'hi-IN';
            u.onstart = function () { st = true; window.TALK = true; };
            u.onend = u.onerror = function () { window.TALK = false; done(); };
            speechSynthesis.speak(u);
            setTimeout(function () { if (!st) { pend = t; done(); } }, 1200);
        } catch (e) { done(); }
    }
    function next() { if (busy || !q.length) return; busy = true; var t = q.shift(); bubble(t); speak(t, function () { setTimeout(function () { busy = false; next(); }, 500); }); }
    window.arjunaSaathiSay = function (t) {
        t = clean(t); if (!t) return; var k = t.slice(0, 60);
        if (seen[k] && Date.now() - seen[k] < 20000) return; seen[k] = Date.now();
        if (q.length < 3) q.push(t); next();
    };
    addEventListener('pointerdown', function () {
        if (pend && window.speechSynthesis) { var t = pend; pend = null; try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'hi-IN'; speechSynthesis.speak(u); } catch (e) {} }
    }, true);
    if (N) {
        var F = function (title, opts) {
            if (document.visibilityState === 'visible') {
                window.arjunaSaathiSay(clean(title) + (opts && opts.body ? '. ' + opts.body : ''));
                this.close = function () {}; this.addEventListener = function () {}; return this;
            }
            return new N(title, opts);
        };
        F.prototype = N.prototype;
        Object.defineProperty(F, 'permission', { get: function () { return N.permission; } });
        F.requestPermission = function () { return N.requestPermission.apply(N, arguments); };
        window.Notification = F;
    }
    if (window.ServiceWorkerRegistration) {
        var o = ServiceWorkerRegistration.prototype.showNotification;
        ServiceWorkerRegistration.prototype.showNotification = function (title, opts) {
            if (document.visibilityState === 'visible') { window.arjunaSaathiSay(clean(title) + (opts && opts.body ? '. ' + opts.body : '')); return Promise.resolve(); }
            return o.apply(this, arguments);
        };
    }
    function J(k, f) { try { return JSON.parse(localStorage.getItem(k)) || f; } catch (e) { return f; } }
    var tries = 0;
    function greet() {
        if (sessionStorage.getItem('arjGreet') || !localStorage.getItem('arjunaStudentName')) return;
        var lg = document.getElementById('view-login');
        if ((document.getElementById('fi') || (lg && getComputedStyle(lg).display !== 'none')) && tries++ < 25) return setTimeout(greet, 1500);
        sessionStorage.setItem('arjGreet', '1');
        var x = new Date(), today = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
        var tasks = J('arjunaHUD_tasks', []).filter(function (t) { return t.date === today && !(t.completed || t.done); }).length;
        var bl = J('arjunaHUD_backlog', []).filter(function (b) { return b.status !== 'done'; }).length, g = J('arjunaHUD_gamification', {});
        var nm = (localStorage.getItem('arjunaStudentName') || '').split(' ')[0];
        window.arjunaSaathiSay('Namaste ' + nm + '! ' + (tasks ? 'Aaj ' + tasks + ' kaam baaki hain. ' : 'Aaj ke saare kaam ho gaye, shabaash! ') + (bl ? bl + ' backlog pending hai. ' : '') + (g.streak ? g.streak + ' din ki streak chal rahi hai. ' : '') + 'Chalo shuru karein.');
    }
    addEventListener('load', function () { setTimeout(greet, 2500); });
})();
