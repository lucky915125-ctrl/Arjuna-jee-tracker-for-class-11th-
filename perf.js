/* Fast mode: blur/glass effects aur bhaari animation band, taaki phone par lag na ho. Settings me on/off ka switch hai. */
(function () {
    var K = 'arjuna_perf';
    function on() { return localStorage.getItem(K) !== '0'; }
    function apply() { if (document.body) document.body.classList.toggle('perf', on()); else document.documentElement.classList.toggle('perf', on()); document.documentElement.classList.toggle('perf', on()); }
    try { if (!localStorage.getItem('arjuna_perf_v2')) { localStorage.setItem('arjuna_perf_v2', '1'); if (on()) localStorage.setItem('arjunaBg', 'off'); } } catch (e) {}
    apply(); document.addEventListener('DOMContentLoaded', apply);
    function card() {
        var v = document.getElementById('view-settings'); if (!v || document.getElementById('perfCard')) return;
        var c = document.createElement('div'); c.className = 'hud-card'; c.id = 'perfCard';
        c.innerHTML = '<div class="card-header-sm">Fast mode</div><label style="display:flex;gap:10px;align-items:center;font-size:.9rem"><input type="checkbox" id="perfChk" ' + (on() ? 'checked' : '') + '> Lag kam karo (blur aur bhaari animation band)</label><div style="font-size:.78rem;opacity:.7;margin-top:8px">Phone slow ho to chalu rakho. Zyada sundar look chahiye to band karo.</div>';
        v.insertBefore(c, v.firstChild);
        c.querySelector('input').addEventListener('change', function (e) { localStorage.setItem(K, e.target.checked ? '1' : '0'); apply(); });
    }
    function watch() { var v = document.getElementById('view-settings'); if (!v) return setTimeout(watch, 800); new MutationObserver(card).observe(v, { attributes: true, attributeFilter: ['style', 'class'] }); card(); }
    addEventListener('load', watch);
    window.arjunaPerf = function (x) { localStorage.setItem(K, x ? '1' : '0'); apply(); var c = document.getElementById('perfChk'); if (c) c.checked = x; };
})();
