/* AI badge: chhota gol button "AI" par account ke hisaab se lock. Lock nahi to bina lock ke. */
(function () {
  var API = 'https://jrvqowyvcyjmmkcbdgui.supabase.co/functions/v1/gemini-proxy', KEY = 'sb_publishable_ihkj6vC52LESilX72TIMwQ_d24CaOY4';
  var allowed = null, timer = null;
  function token() {
    try { var u = firebase.auth().currentUser; return u ? u.getIdToken().catch(function () { return ''; }) : Promise.resolve(''); } catch (e) { return Promise.resolve(''); }
  }
  function paint() {
    var b = document.getElementById('aiBadge'); if (!b) return;
    var lk = allowed === false;
    b.className = lk ? 'locked' : (allowed ? 'open' : 'wait');
    b.querySelector('.lk').style.display = lk ? 'grid' : 'none';
    b.setAttribute('aria-label', lk ? 'Arjuna AI is off' : 'Arjuna AI');
  }
  function check() {
    return token().then(function (t) {
      var h = { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY };
      if (t) h['x-firebase-token'] = t;
      return fetch(API, { method: 'POST', headers: h, body: JSON.stringify({ action: 'status' }) });
    }).then(function (r) { return r.json(); }).then(function (j) { allowed = j.lock ? !!j.allowed : true; paint(); })
      .catch(function () { /* net nahi: purani state rakho */ });
  }
  function toast(t) {
    var e = document.getElementById('aiToast'); if (!e) { e = document.createElement('div'); e.id = 'aiToast'; document.body.appendChild(e); }
    e.textContent = t; e.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(function () { e.className = ''; }, 3200);
  }
  function build() {
    if (document.getElementById('aiBadge')) return;
    var b = document.createElement('button'); b.id = 'aiBadge'; b.type = 'button'; b.className = 'wait';
    b.innerHTML = '<span class="ai">AI</span><span class="lk" aria-hidden="true">🔒</span>';
    b.onclick = function () {
      if (allowed === false) { toast('Is account par Arjuna AI is off. Access ke liye owner se kaho.'); return; }
      if (window.arjunaGo) { window.arjunaGo('ai'); return; }
      var go = document.querySelector('[data-a=go][data-v=ai]'); if (go) go.click();
    };
    document.body.appendChild(b);
  }
  function boot() {
    build(); check();
    try { firebase.auth().onAuthStateChanged(function () { check(); }); } catch (e) {}
    timer = setInterval(check, 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  }
  window.aiBadgeRefresh = check;
  /* Badge turant bane. Intro (splash) ke dauran chhupa rahe, splash hatte hi home par dikhe. */
  function gate() {
    var b = document.getElementById('aiBadge'); if (!b) return;
    var intro = !!document.querySelector('#ar2 .splash');
    var onHome = !!document.querySelector('#ar2 .hello');
    b.style.display = (intro || !onHome) ? 'none' : '';
  }
  function boot2() { build(); check(); gate(); setInterval(gate, 250); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot2); else boot2();
  var _boot = boot; /* purana boot (listeners) bhi chalta rahe */
  setTimeout(function () { try { firebase.auth().onAuthStateChanged(function () { check(); }); } catch (e) {} }, 1500);
  setInterval(check, 60000);
})();
