/* Arjuna intro: formulas barish ki tarah girte hain, phir kheench kar logo ban jaate hain. */
(function () {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try { if (sessionStorage.getItem('arjIntro4')) return; sessionStorage.setItem('arjIntro4', '1'); } catch (e) {}
    var d = document, o = d.createElement('div'); o.id = 'fi'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<canvas></canvas><div class="ft"><div class="fn">' + 'ARJUNA'.split('').map(function (c, i) { return '<span style="animation-delay:' + (3.75 + i * 0.08) + 's">' + c + '</span>'; }).join('') + '</div><div class="fs">Nishana sirf IIT. Formula se topper tak.</div></div><button class="fk" type="button">Skip</button>';
    var st = d.createElement('style');
    st.textContent = '#fi{position:fixed;inset:0;z-index:100000;background:radial-gradient(90% 60% at 50% 42%,#0d2152,#030610 72%);transition:opacity .8s}#fi.out{opacity:0;pointer-events:none}#fi canvas{position:absolute;inset:0;width:100%;height:100%}.ft{position:absolute;left:0;right:0;top:62%;text-align:center;color:#F4F6FF}.fn{font:800 34px Orbitron,"Plus Jakarta Sans",sans-serif;letter-spacing:8px;padding-left:8px}.fn span{display:inline-block;opacity:0;animation:fiR .7s cubic-bezier(.2,.9,.3,1.2) forwards}.fs{margin-top:10px;font:600 14px "Plus Jakarta Sans",sans-serif;color:#FFC247;opacity:0;animation:fiF 1s 4.8s forwards}.fk{position:absolute;top:calc(env(safe-area-inset-top,0px) + 16px);right:16px;background:none;border:1px solid rgba(47,123,255,.55);color:#2F7BFF;border-radius:999px;padding:6px 14px;font:700 13px "Plus Jakarta Sans",sans-serif}@keyframes fiR{from{opacity:0;transform:translateY(24px) scale(.6);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}@keyframes fiF{to{opacity:1}}';
    d.head.appendChild(st); d.body.appendChild(o);
    var cv = o.querySelector('canvas'), cx = cv.getContext('2d'), W, H, DPR = Math.min(window.devicePixelRatio || 1, 2);
    function rs() { W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    rs(); addEventListener('resize', rs);
    var F = ['F = ma', 'E = mc²', 'v = u + at', 'PV = nRT', '∫ x dx', 'sin²θ + cos²θ = 1', 'λ = h/p', 'ΔG = ΔH − TΔS', 'pH = −log[H⁺]', 'a² + b² = c²', 'V = IR', 's = ut + ½at²', 'dy/dx', 'n(n+1)/2', 'KE = ½mv²', 'ΣFₓ = 0', 'C₆H₁₂O₆', 'log ab', 'x = (−b ± √D)/2a'];
    var col = ['#2F7BFF', '#FF3B54', '#FFC247', '#F4F6FF'], P = [], S = [], i;
    for (i = 0; i < 46; i++) { var z = Math.random(); P.push({ t: F[i % F.length], x: Math.random() * W, y: -Math.random() * H, vy: 50 + z * 170, s: 10 + z * 10, a: 0.25 + z * 0.65, c: col[i % 4], x0: 0, y0: 0 }); }
    for (i = 0; i < 60; i++) S.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + 0.3, p: Math.random() * 6 });
    var T0 = performance.now(), last = T0, done = false, captured = false, raf = 0, CX, CY;
    function eIn(t) { return t * t * t; }
    function eOB(t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
    function logo(sc) {
        cx.save(); cx.translate(CX, CY); cx.scale(sc, sc);
        cx.shadowColor = '#2F7BFF'; cx.shadowBlur = 40; cx.lineWidth = 12; cx.strokeStyle = '#2F7BFF'; cx.beginPath(); cx.arc(0, 0, 70, 0, 7); cx.stroke(); cx.shadowBlur = 0;
        cx.fillStyle = '#0d2152'; cx.beginPath(); cx.arc(0, 0, 63, 0, 7); cx.fill();
        cx.fillStyle = '#FF3B54'; cx.beginPath(); cx.moveTo(0, -52); cx.lineTo(40, 50); cx.lineTo(20, 50); cx.lineTo(0, -2); cx.lineTo(-20, 50); cx.lineTo(-40, 50); cx.closePath(); cx.fill();
        cx.shadowColor = '#FFC247'; cx.shadowBlur = 24; cx.fillStyle = '#FFC247'; cx.beginPath(); cx.arc(0, 26, 13, 0, 7); cx.fill(); cx.restore();
    }
    function finish() { if (done) return; done = true; cancelAnimationFrame(raf); o.classList.add('out'); setTimeout(function () { o.remove(); st.remove(); }, 900); }
    o.addEventListener('click', finish);
    function frame(now) {
        if (done) return;
        var dt = Math.min(0.05, (now - last) / 1000), t = (now - T0) / 1000; last = now; CX = W / 2; CY = H * 0.4;
        cx.clearRect(0, 0, W, H);
        S.forEach(function (s) { cx.globalAlpha = 0.25 + 0.35 * Math.sin(t * 1.6 + s.p); cx.fillStyle = '#F4F6FF'; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 7); cx.fill(); });
        if (t >= 2.6 && !captured) { captured = true; P.forEach(function (p) { p.x0 = p.x; p.y0 = p.y; }); }
        var e = t < 2.6 ? 0 : eIn(Math.min(1, (t - 2.6) / 1.1));
        P.forEach(function (p) {
            var x, y, a, sz;
            if (t < 2.6) { p.y += p.vy * dt; if (p.y > H + 30) { p.y = -30; p.x = Math.random() * W; } x = p.x; y = p.y; a = p.a; sz = p.s; }
            else { x = p.x0 + (CX - p.x0) * e; y = p.y0 + (CY - p.y0) * e; a = p.a * (1 - e * 0.9); sz = p.s * (1 - 0.5 * e); }
            if (a <= 0.01) return;
            cx.globalAlpha = a; cx.fillStyle = p.c; cx.font = '600 ' + sz + 'px "Plus Jakarta Sans",sans-serif'; cx.textAlign = 'center'; cx.fillText(p.t, x, y);
        });
        if (t >= 2.6 && t < 4.2) { var g = cx.createRadialGradient(CX, CY, 0, CX, CY, 140); g.addColorStop(0, 'rgba(255,200,87,' + (0.65 * e) + ')'); g.addColorStop(1, 'rgba(47,123,255,0)'); cx.globalAlpha = 1; cx.fillStyle = g; cx.fillRect(0, 0, W, H); }
        var k = Math.min(1, Math.max(0, (t - 3.6) / 0.8));
        if (k > 0) { cx.globalAlpha = 1; logo(eOB(k) * (1 + 0.02 * Math.sin(t * 3))); }
        if (t > 3.55) {
            var r = (t - 3.55) * 520, al = Math.max(0, 1 - (t - 3.55) / 1.1);
            cx.lineWidth = 4; cx.globalAlpha = al; cx.strokeStyle = '#FFC247'; cx.beginPath(); cx.arc(CX, CY, r, 0, 7); cx.stroke();
            var r2 = (t - 3.7) * 420; if (r2 > 0) { cx.strokeStyle = '#2F7BFF'; cx.beginPath(); cx.arc(CX, CY, r2, 0, 7); cx.stroke(); }
            var fl = Math.max(0, 0.5 - (t - 3.55) * 1.1); if (fl > 0) { cx.globalAlpha = fl; cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); }
        }
        cx.globalAlpha = 1;
        if (t > 6.6) return finish();
        raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
})();
