/* AI guard: Arjuna AI ke har request ke saath login ka token bhejta hai, taaki server check kar sake
   ki ye account allowed hai ya nahi (access lock Supabase mein ai_lock + ai_allowlist se chalta hai). */
(function () {
  var orig = window.fetch; if (!orig || orig.aig) return;
  function urlOf(i) { return typeof i === 'string' ? i : (i && i.url) || ''; }
  function token() {
    try {
      if (!window.firebase || !firebase.apps || !firebase.apps.length) return Promise.resolve('');
      var a = firebase.auth(), u = a.currentUser;
      if (u) return u.getIdToken().catch(function () { return ''; });
      return new Promise(function (res) { /* login restore hone ka thoda intezaar */
        var done = false, off = a.onAuthStateChanged(function (x) { if (done) return; done = true; try { off(); } catch (e) {} res(x ? x.getIdToken().catch(function () { return ''; }) : ''); });
        setTimeout(function () { if (!done) { done = true; try { off(); } catch (e) {} res(''); } }, 2500);
      });
    } catch (e) { return Promise.resolve(''); }
  }
  var w = function (input, init) {
    if (urlOf(input).indexOf('/functions/v1/gemini-proxy') < 0) return orig.apply(this, arguments);
    var self = this;
    return token().then(function (t) {
      if (!t) return orig.call(self, input, init);
      var i = Object.assign({}, init || {}), h = new Headers(i.headers || (input && input.headers) || {}); h.set('x-firebase-token', t); i.headers = h;
      return orig.call(self, input, i);
    });
  };
  w.aig = 1; window.fetch = w;
})();
