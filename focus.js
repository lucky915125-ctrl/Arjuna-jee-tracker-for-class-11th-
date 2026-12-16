/* Arjuna focus: celebration when a session ends, breathing ring while running, screen stays awake. */
(function () {
    var wake = null, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function $(id) { return document.getElementById(id); }

    /* ---- running state: ring breathes, screen stays on ---- */
    function sync() {
        var b = $('timerToggleBtn'), stage = document.querySelector('.focus-stage'); if (!b || !stage) return;
        var run = /pause/i.test(b.textContent);
        stage.classList.toggle('running', run);
        if (run && navigator.wakeLock && !wake) { navigator.wakeLock.request('screen').then(function (l) { wake = l; l.addEventListener('release', function () { wake = null; }); }).catch(function () {}); }
        if (!run && wake) { wake.release().catch(function () {}); wake = null; }
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) sync(); });
    window.addEventListener('DOMContentLoaded', function () { var b = $('timerToggleBtn'); if (b) new MutationObserver(sync).observe(b, { childList: true, characterData: true, subtree: true }); });

    /* ---- confetti ---- */
    function confetti(cv) {
        if (reduce) return;
        var x = cv.getContext('2d'), w = cv.width = innerWidth, h = cv.height = innerHeight, C = ['#2F7BFF', '#2F7BFF', '#F4F6FF', '#F4F6FF', '#F4F6FF'], P = [], i;
        for (i = 0; i < 130; i++) { var a = -Math.PI / 2 + (Math.random() - .5) * 1.5, v = 7 + Math.random() * 9; P.push({ x: w / 2, y: h * .42, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, s: 5 + Math.random() * 6, c: C[i % C.length] }); }
        var t0 = performance.now();
        (function f(now) {
            var t = (now - t0) / 1000; x.clearRect(0, 0, w, h);
            P.forEach(function (p) { p.vy += .28; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.globalAlpha = Math.max(0, 1 - t / 3); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .6); x.restore(); });
            if (t < 3 && cv.isConnected) requestAnimationFrame(f);
        })(t0);
    }

    /* ---- session complete ---- */
    window.arjunaFocusDone = function (mode, mins) {
        var old = $('focusDone'); if (old) old.remove();
        var brk = mode === 'Short Break', o = document.createElement('div'); o.id = 'focusDone'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Session complete');
        o.innerHTML = '<canvas class="fd-cv" aria-hidden="true"></canvas><div class="fd-card"><svg class="fd-check" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"></circle><path d="M25 41 l10 10 l21 -22"></path></svg><div class="fd-title"></div><div class="fd-sub"></div><div class="fd-total"></div><button class="fd-go" type="button"></button><button class="fd-sec" type="button">Band karo</button></div>';
        o.querySelector('.fd-title').textContent = brk ? 'Break over' : 'Session complete';
        o.querySelector('.fd-sub').textContent = brk ? 'Recharged. Back to studying.' : mins + ' minutes of full focus. Well done!';
        var go = o.querySelector('.fd-go'); go.textContent = brk ? 'Back to study (25 min)' : 'Take a 5 min break';
        function close() { o.remove(); }
        go.onclick = function () { close(); if (brk) { window.setTimerMode(25, 'Pomodoro'); } else { window.setTimerMode(5, 'Short Break'); } window.toggleTimer(); };
        o.querySelector('.fd-sec').onclick = close;
        document.body.appendChild(o); confetti(o.querySelector('.fd-cv'));
        setTimeout(function () { var s = window.focusStats; if (s && !brk) o.querySelector('.fd-total').textContent = 'Today so far: ' + s.minutes + ' min, ' + s.sessions + ' sessions'; }, 50);
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    };
})();
