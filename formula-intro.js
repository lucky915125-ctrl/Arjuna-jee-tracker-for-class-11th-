/* Arjuna intro: formulas girte hain, kheench kar logo ban jaate hain. Halka (kam GPU) aur theme ke rang me. */
(function () {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try { if (sessionStorage.getItem('arjIntro4')) return; sessionStorage.setItem('arjIntro4', '1'); } catch (e) {}
    var th = 'dark'; try { th = localStorage.getItem('arjuna_theme_v2') || 'dark'; } catch (e) {}
    var PAL = {
        dark: { bg: 'radial-gradient(90% 60% at 50% 42%,#241f4a,#0E0F12 72%)', a: '#A596FF', b: '#FF85B8', c: '#FFC857', d: '#F5F3FF', inn: '#241f4a', t: '#F5F3FF', s: '#FFC857', A: '#fff' },
        white: { bg: 'radial-gradient(90% 60% at 50% 42%,#e3dcff,#fbfaff 72%)', a: '#7C5CFF', b: '#FF6B9A', c: '#D99200', d: '#1b1b3a', inn: '#14123a', t: '#1b1b3a', s: '#B87800', A: '#fff' },
        saffron: { bg: 'radial-gradient(90% 60% at 50% 42%,#ffd7a3,#fff6ea 72%)', a: '#F28200', b: '#D9480F', c: '#B8860B', d: '#3B1F0A', inn: '#3B1F0A', t: '#3B1F0A', s: '#C2410C', A: '#FFE9CC' }
    };
    var P = PAL[th] || PAL.dark, low = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    var d = document, o = d.createElement('div'); o.id = 'fi'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<canvas></canvas><div class="ft"><div class="fn">' + 'ARJUNA'.split('').map(function (c, i) { return '<span style="animation-delay:' + (3.75 + i * 0.08) + 's">' + c + '</span>'; }).join('') + '</div><div class="fs">Formula se Topper tak</div></div><button class="fk" type="button">Skip</button>';
    var st = d.createElement('style');
    st.textContent = '#fi{position:fixed;inset:0;z-index:100000;background:' + P.bg + ';transition:opacity .6s}#fi.out{opacity:0;pointer-events:none}#fi canvas{position:absolute;inset:0;width:100%;height:100%}#fi:after{content:"";position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}#fi.fl:after{animation:fiFl .7s ease-out}.ft{position:absolute;left:0;right:0;top:62%;text-align:center;color:' + P.t + '}.fn{font:800 34px Orbitron,"Plus Jakarta Sans",sans-serif;letter-spacing:8px;padding-left:8px}.fn span{display:inline-block;opacity:0;animation:fiR .6s cubic-bezier(.2,.9,.3,1.2) forwards}.fs{margin-top:10px;font:600 14px "Plus Jakarta Sans",sans-serif;color:' + P.s + ';opacity:0;animation:fiF 1s 4.8s forwards}.fk{position:absolute;top:calc(env(safe-area-inset-top,0px) + 16px);right:16px;background:none;border:1px solid ' + P.a + ';color:' + P.a + ';border-radius:999px;padding:6px 14px;font:700 13px "Plus Jakarta Sans",sans-serif}@keyframes fiR{from{opacity:0;transform:translateY(22px) scale(.7)}to{opacity:1;transform:none}}@keyframes fiF{to{opacity:1}}@keyframes fiFl{0%{opacity:.5}100%{opacity:0}}';
    d.head.appendChild(st); d.body.appendChild(o);
    var cv = o.querySelector('canvas'), cx = cv.getContext('2d', { alpha: true }), W, H, DPR = Math.min(window.devicePixelRatio || 1, low ? 1 : 1.5);
    function rs() { W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    rs(); addEventListener('resize', rs);
    var F = ['F = ma', 'E = mc²', 'v = u + at', 'PV = nRT', '∫ x dx', 'sin²θ + cos²θ = 1', 'λ = h/p', 'ΔG = ΔH − TΔS', 'pH = −log[H⁺]', 'a² + b² = c²', 'V = IR', 's = ut + ½at²', 'dy/dx', 'n(n+1)/2', 'KE = ½mv²', 'ΣFₓ = 0', 'C₆H₁₂O₆', 'log ab'];
    var col = [P.a, P.b, P.c, P.d], N = low ? 16 : 26, P_ = [], S = [], i;
    for (i = 0; i < N; i++) { var z = Math.random(); P_.push({ t: F[i % F.length], x: Math.random() * W, y: -Math.random() * H, vy: 50 + z * 170, s: 10 + z * 10, a: 0.3 + z * 0.6, c: col[i % 4], x0: 0, y0: 0 }); }
    for (i = 0; i < (low ? 20 : 36); i++) S.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + 0.3, p: Math.random() * 6 });
    /* logo ek baar banta hai, phir bas resize hota hai (bahut sasta) */
    var LS = 220, lc = d.createElement('canvas'); lc.width = lc.height = LS * 2; var lx = lc.getContext('2d'); lx.scale(2, 2); lx.translate(LS / 2, LS / 2);
    lx.shadowColor = P.a; lx.shadowBlur = 36; lx.lineWidth = 12; lx.strokeStyle = P.a; lx.beginPath(); lx.arc(0, 0, 70, 0, 7); lx.stroke(); lx.shadowBlur = 0;
    lx.fillStyle = P.inn; lx.beginPath(); lx.arc(0, 0, 63, 0, 7); lx.fill();
    lx.fillStyle = P.b; lx.beginPath(); lx.moveTo(0, -52); lx.lineTo(40, 50); lx.lineTo(20, 50); lx.lineTo(0, -2); lx.lineTo(-20, 50); lx.lineTo(-40, 50); lx.closePath(); lx.fill();
    lx.shadowColor = P.c; lx.shadowBlur = 20; lx.fillStyle = P.c; lx.beginPath(); lx.arc(0, 26, 13, 0, 7); lx.fill();
    var T0 = performance.now(), last = T0, lastDraw = 0, done = false, captured = false, flashed = false, raf = 0, CX, CY, minDt = low ? 33 : 16;
    function eIn(t) { return t * t * t; }
    function eOB(t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
    function finish() { if (done) return; done = true; cancelAnimationFrame(raf); o.classList.add('out'); setTimeout(function () { o.remove(); st.remove(); }, 700); }
    o.addEventListener('click', finish);
    function frame(now) {
        if (done) return;
        raf = requestAnimationFrame(frame);
        if (now - lastDraw < minDt) return; lastDraw = now;
        var dt = Math.min(0.05, (now - last) / 1000), t = (now - T0) / 1000; last = now; CX = W / 2; CY = H * 0.4;
        cx.clearRect(0, 0, W, H);
        cx.fillStyle = P.d; S.forEach(function (s) { cx.globalAlpha = 0.2 + 0.3 * Math.sin(t * 1.6 + s.p); cx.fillRect(s.x, s.y, s.r * 1.6, s.r * 1.6); });
        if (t >= 2.6 && !captured) { captured = true; P_.forEach(function (p) { p.x0 = p.x; p.y0 = p.y; }); }
        var e = t < 2.6 ? 0 : eIn(Math.min(1, (t - 2.6) / 1.1));
        cx.textAlign = 'center';
        P_.forEach(function (p) {
            var x, y, a, sz;
            if (t < 2.6) { p.y += p.vy * dt; if (p.y > H + 30) { p.y = -30; p.x = Math.random() * W; } x = p.x; y = p.y; a = p.a; sz = p.s; }
            else { x = p.x0 + (CX - p.x0) * e; y = p.y0 + (CY - p.y0) * e; a = p.a * (1 - e * 0.9); sz = p.s * (1 - 0.5 * e); }
            if (a <= 0.02) return;
            cx.globalAlpha = a; cx.fillStyle = p.c; cx.font = '600 ' + Math.round(sz) + 'px "Plus Jakarta Sans",sans-serif'; cx.fillText(p.t, x, y);
        });
        var k = Math.min(1, Math.max(0, (t - 3.6) / 0.8));
        if (t >= 2.6 && t < 3.9) { cx.globalAlpha = 0.5 * e; cx.fillStyle = P.c; cx.beginPath(); cx.arc(CX, CY, 70 + 40 * e, 0, 7); cx.fill(); }
        if (k > 0) { var sc = eOB(k) * (1 + 0.02 * Math.sin(t * 3)), sz2 = LS * sc; cx.globalAlpha = 1; cx.drawImage(lc, CX - sz2 / 2, CY - sz2 / 2, sz2, sz2); }
        if (t > 3.55) {
            if (!flashed) { flashed = true; o.classList.add('fl'); }
            var r = (t - 3.55) * 520, al = Math.max(0, 1 - (t - 3.55) / 1.1);
            cx.lineWidth = 4; cx.globalAlpha = al; cx.strokeStyle = P.c; cx.beginPath(); cx.arc(CX, CY, r, 0, 7); cx.stroke();
            var r2 = (t - 3.7) * 420; if (r2 > 0) { cx.strokeStyle = P.a; cx.beginPath(); cx.arc(CX, CY, r2, 0, 7); cx.stroke(); }
        }
        cx.globalAlpha = 1;
        if (t > 6.2) finish();
    }
    raf = requestAnimationFrame(frame);
})();
