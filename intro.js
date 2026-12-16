/* Arjuna opening: a growth ladder. A glowing orb climbs Concepts > Practice > Mock Test > Revision > Top Rank, a target appears, then login. Once per session; skipped for logged-in users. */
(function () {
    var name = '', seen = '';
    try { name = localStorage.getItem('arjunaStudentName'); seen = sessionStorage.getItem('arjunaIntro'); } catch (e) {}
    if (name || seen || !window.THREE || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function boot() {
        try { sessionStorage.setItem('arjunaIntro', '1'); } catch (e) {}
        var wrap = document.createElement('div'); wrap.id = 'introWrap';
        wrap.innerHTML = '<canvas id="introCv"></canvas><div class="intro-title"><div class="intro-name">Arjuna</div><div class="intro-tag">Every day, one step up.</div></div><button class="intro-skip" type="button">Skip</button>';
        document.body.appendChild(wrap);
        var R; try { R = new THREE.WebGLRenderer({ canvas: wrap.querySelector('#introCv'), antialias: true, alpha: true }); } catch (e) { wrap.remove(); return; }
        R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        var S = new THREE.Scene(), C = new THREE.PerspectiveCamera(50, 1, .1, 100);
        S.add(new THREE.AmbientLight(0x99a8d0, .9));
        var p1 = new THREE.PointLight(0x2F7BFF, 2.4, 80); p1.position.set(-6, 6, 10); S.add(p1);
        var p2 = new THREE.PointLight(0x2F7BFF, 2.2, 80); p2.position.set(8, -2, 10); S.add(p2);
        function size() { R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); }
        size(); addEventListener('resize', size);
        var M = function (c, e) { return new THREE.MeshStandardMaterial({ color: c, roughness: .35, metalness: .3, emissive: e || 0x000000 }); };
        function label(txt, col) {
            var c = document.createElement('canvas'); c.width = 384; c.height = 96; var x = c.getContext('2d');
            x.font = '700 50px "Plus Jakarta Sans",Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(txt, 192, 50);
            var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); s.scale.set(3.2, .8, 1); return s;
        }
        function rail(a, b, z) {
            var dx = b[0] - a[0], dy = b[1] - a[1], m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, Math.sqrt(dx * dx + dy * dy), 8), M(0xF4F6FF));
            m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); m.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; S.add(m);
        }

        var NAMES = ['Concepts', 'Practice', 'Mock Test', 'Revision', 'Top Rank'];
        var COL = [0x4fc3ff, 0x7aa8ff, 0x2F7BFF, 0xff7eb6, 0xFFC247], HEX = ['#9ADCFF', '#B3C8FF', '#C9C0FF', '#FFB3D3', '#FFE0A0'];
        var P = [], steps = [], labels = [];
        for (var i = 0; i < 5; i++) {
            P.push([-3.4 + i * 1.7, -3.2 + i * 1.5, -i * .5]);
            var st = new THREE.Mesh(new THREE.BoxGeometry(2, .28, 1.4), M(COL[i], COL[i] & 0x333333)); st.position.set(P[i][0], P[i][1], P[i][2]); st.scale.y = .001; S.add(st); steps.push(st);
            var lb = label(NAMES[i], HEX[i]); lb.position.set(P[i][0], P[i][1] - .55, P[i][2] + .9); lb.material.opacity = 0; S.add(lb); labels.push(lb);
        }
        rail([P[0][0] - 1, P[0][1] - .5], [P[4][0] + 1, P[4][1] - .5], .7); rail([P[0][0] - 1, P[0][1] - .5], [P[4][0] + 1, P[4][1] - .5], -.7);
        var orb = new THREE.Mesh(new THREE.SphereGeometry(.32, 24, 18), M(0x2F7BFF, 0x2F7BFF)); S.add(orb);
        var og = new THREE.PointLight(0x2F7BFF, 2.2, 7); S.add(og);

        var target = new THREE.Group(), TP = [P[4][0] + .8, P[4][1] + 2.4, P[4][2] - 2];
        [[2.4, 0xF4F6FF], [1.8, 0x2F7BFF], [1.2, 0xF4F6FF], [.6, 0x2F7BFF]].forEach(function (r, k) { var t = new THREE.Mesh(new THREE.TorusGeometry(r[0], .12, 12, 56), M(r[1])); t.position.z = k * .08; target.add(t); });
        target.position.set(TP[0], TP[1], TP[2]); target.scale.setScalar(.001); S.add(target);

        var N = 80, pg = new THREE.BufferGeometry(), pp = new Float32Array(N * 3), dir = [];
        for (i = 0; i < N; i++) { var a = Math.random() * 6.283; dir.push([Math.cos(a) * (1 + Math.random() * 2), Math.sin(a) * (1 + Math.random() * 2), (Math.random() - .5) * 2]); }
        pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
        var pm = new THREE.PointsMaterial({ color: 0x2F7BFF, size: .14, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
        var burst = new THREE.Points(pg, pm); S.add(burst);

        var HOP = .65, T0 = 1.0, END = T0 + HOP * 4, cam = [P[0][0] + 4.5, P[0][1] + 2.2, 8.5];
        var t0 = performance.now(), raf = 0, done = false;
        var ease = function (x) { return x * x * (3 - 2 * x); };
        function finish(fast) {
            if (done) return; done = true; cancelAnimationFrame(raf); wrap.classList.add('out');
            var lbx = document.querySelector('.login-box'); if (lbx) lbx.classList.add('reveal');
            setTimeout(function () { removeEventListener('resize', size); R.dispose(); wrap.remove(); }, fast ? 500 : 800);
        }
        function frame(now) {
            raf = requestAnimationFrame(frame);
            var t = (now - t0) / 1000, k, u, h, pos;
            for (k = 0; k < 5; k++) { u = Math.min(Math.max((t - k * .12) / .5, 0), 1); steps[k].scale.y = Math.max(ease(u), .001); labels[k].material.opacity = u; }
            h = Math.min(Math.max((t - T0) / HOP, 0), 4); k = Math.min(Math.floor(h), 3); u = h - k;
            var a = P[k], b = P[k + 1], e = ease(u);
            pos = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(Math.PI * u) * .9 + .47, a[2] + (b[2] - a[2]) * e];
            if (t < T0) pos = [P[0][0], P[0][1] + .47, P[0][2]];
            orb.position.set(pos[0], pos[1], pos[2]); og.position.set(pos[0], pos[1] + .5, pos[2] + 1);
            for (k = 1; k < 5; k++) { var near = Math.abs(t - (T0 + HOP * k)); labels[k].scale.set(3.2 * (1 + .25 * Math.max(0, 1 - near * 3)), .8 * (1 + .25 * Math.max(0, 1 - near * 3)), 1); }
            var dt = Math.max(0, t - END);
            if (t >= END) {
                target.scale.setScalar(Math.max(ease(Math.min(dt / .7, 1)) * (1 + .12 * Math.exp(-5 * dt) * Math.cos(14 * dt)), .001));
                target.rotation.y = Math.sin(t * 1.2) * .25;
                burst.position.set(P[4][0], P[4][1] + .5, P[4][2]); pm.opacity = Math.max(0, 1 - dt * 1.2);
                for (var j = 0; j < N; j++) { pp[j * 3] = dir[j][0] * dt * 2; pp[j * 3 + 1] = dir[j][1] * dt * 2; pp[j * 3 + 2] = dir[j][2] * dt * 2; }
                pg.attributes.position.needsUpdate = true;
                if (dt > .3) wrap.classList.add('on');
            }
            var tx = t < END ? pos[0] + 4.5 : P[4][0] - 1.5, ty = t < END ? pos[1] + 2.2 : P[4][1] + .8, tz = t < END ? 8.5 : 16, f = t < END ? .08 : .04;
            cam[0] += (tx - cam[0]) * f; cam[1] += (ty - cam[1]) * f; cam[2] += (tz - cam[2]) * f;
            C.position.set(cam[0], cam[1], cam[2]);
            C.lookAt(t < END ? pos[0] : P[4][0] + .4, t < END ? pos[1] + .5 : P[4][1] + .9, t < END ? pos[2] : P[4][2]);
            R.render(S, C);
            if (t > END + 2) finish(false);
        }
        wrap.addEventListener('click', function () { finish(true); });
        raf = requestAnimationFrame(frame);
    }
    window.addEventListener('DOMContentLoaded', boot);
})();
