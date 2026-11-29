/* Teen theme: Dark, White, Saffron. Header ke theme button se badalte hain. */
(function () {
    var K = 'arjuna_theme_v2', T = ['dark', 'white', 'saffron'], h = document.documentElement, NM = { dark: 'Dark', white: 'White', saffron: 'Saffron' };
    function cur() { var t = localStorage.getItem(K); return T.indexOf(t) > -1 ? t : (localStorage.getItem('arjunaHUD_theme') === 'white' ? 'white' : 'dark'); }
    function apply(t) {
        var light = t !== 'dark';
        h.classList.remove('th-white', 'th-saffron'); if (t !== 'dark') h.classList.add('th-' + t);
        h.setAttribute('data-theme', light ? 'light' : 'dark');
        if (document.body) document.body.classList.toggle('theme-white', light);
        try { localStorage.setItem(K, t); localStorage.setItem('arjunaHUD_theme', light ? 'white' : 'dark'); } catch (e) {}
        var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'saffron' ? '#FFF6EA' : t === 'white' ? '#F6F4FF' : '#0E0F12';
    }
    function toast(t) { var s = document.createElement('div'); s.className = 'im-say'; s.textContent = 'Theme: ' + NM[t]; document.body.appendChild(s); setTimeout(function () { s.classList.add('x'); setTimeout(function () { s.remove(); }, 600); }, 1400); }
    window.arjunaSetTheme = function (t) { if (T.indexOf(t) < 0) return; apply(t); toast(t); };
    window.cycleAppTheme = function () { window.arjunaSetTheme(T[(T.indexOf(cur()) + 1) % T.length]); };
    apply(cur()); document.addEventListener('DOMContentLoaded', function () { apply(cur()); }); addEventListener('load', function () { apply(cur()); setTimeout(function () { apply(cur()); }, 400); });
})();
