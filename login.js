/* Arjuna login: ek hi controller. Session ka source of truth wahi key hai jo poora app use karta hai: arjunaStudentName. */
(function () {
    var mode = 'signin';
    var CFG = {
        apiKey: 'AIzaSyBuNF4hTPo43vMpT6NdQiH_-Zq4LsPZbeg', authDomain: 'arjuna-jee-tracker.firebaseapp.com', projectId: 'arjuna-jee-tracker',
        storageBucket: 'arjuna-jee-tracker.firebasestorage.app', messagingSenderId: '712514404112', appId: '1:712514404112:web:da303495d2bfc9164faf95'
    };
    function $(id) { return document.getElementById(id); }
    function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
    function set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
    function say(t) { var b = $('pwAuthError'); if (!b) { if (t) alert(t); return; } b.textContent = t || ''; b.hidden = !t; b.style.display = t ? 'block' : 'none'; }
    function nameFrom(id) { var s = (id || '').trim(); return s.indexOf('@') > 0 ? s.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }) : 'Arjuna Aspirant'; }
    function lock(on) { document.documentElement.classList.toggle('is-login-open', on); document.body.classList.toggle('is-login-open', on); }
    function loggedIn() { return !!get('arjunaStudentName'); }

    function enter() {
        var v = $('view-login'); if (v) v.style.display = 'none';
        lock(false);
        try { if (typeof goBackToHub === 'function') goBackToHub(); else if (typeof openSectionWithBack === 'function') openSectionWithBack('app-hub'); } catch (e) {}
        try { if (typeof recalculateSubjectGauges === 'function') recalculateSubjectGauges(); } catch (e) {}
        try { if (window.arjunaWidgets) window.arjunaWidgets.update(); } catch (e) {}
        try { window.scrollTo(0, 0); } catch (e) {}
    }
    function complete(name, identity) {
        identity = (identity || '').trim();
        name = (name || '').trim() || nameFrom(identity);
        set('arjunaStudentName', name);
        set('arjuna_last_identity', identity); set('arjuna_last_name', name);
        if (/^\d{10}$/.test(identity)) { set('arjuna_user_mobile', identity); if ($('studentPhoneInput')) $('studentPhoneInput').value = identity; }
        else if (identity) set('arjuna_user_email', identity);
        say(''); enter();
    }

    window.switchPwAuthTab = function (tab) {
        mode = tab === 'signup' ? 'signup' : 'signin'; say('');
        var g = $('pwNameGroup'); if (g) { g.hidden = mode !== 'signup'; g.style.display = mode === 'signup' ? 'block' : 'none'; }
        var s = document.querySelector('#pwSubmitBtn span'); if (s) s.textContent = mode === 'signup' ? 'Create Account & Start' : 'Sign In to Study Hub';
        document.querySelectorAll('.pw-tab').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-pw-tab') === mode); });
    };
    window.togglePwPass = function () {
        var i = $('studentPassInput'), ic = $('pwEyeIcon'); if (!i) return;
        var show = i.type === 'password'; i.type = show ? 'text' : 'password'; if (ic) ic.className = show ? 'fas fa-eye-slash' : 'fas fa-eye';
    };
    window.submitPwAuth = function (ev) {
        if (ev && ev.preventDefault) ev.preventDefault();
        var id = (($('pwEmailInput') || {}).value || '').trim(), pass = (($('studentPassInput') || {}).value || '').trim(), nm = (($('studentNameInput') || {}).value || '').trim();
        if (!id) return say('Pehle Email ID ya 10-digit Mobile Number likho.');
        if (mode === 'signup' && nm.length < 2) return say('New Account ke liye apna poora naam likho.');
        if (pass.length < 4) return say('Password ya PIN kam se kam 4 characters ka hona chahiye.');
        var name = mode === 'signup' ? nm : (id === get('arjuna_last_identity') ? get('arjuna_last_name') : '');
        complete(name, id);
    };
    window.handleLogin = window.submitPwAuth;
    window.handleQuickGuestLogin = function () { say(''); complete(get('arjuna_last_name') || 'Arjuna Aspirant', 'guest@arjuna.in'); };

    function auth() {
        if (!window.firebase || typeof firebase.auth !== 'function') return null;
        try { if (!firebase.apps.length) firebase.initializeApp(CFG); return firebase.auth(); } catch (e) { return null; }
    }
    window.handleGoogleSignIn = function () {
        say('');
        var a = auth();
        if (!a || !firebase.auth.GoogleAuthProvider) return say('Google login abhi available nahi hai. Email ya Guest se aa jao.');
        var p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
        a.signInWithPopup(p).then(function (r) { var u = (r && r.user) || {}; complete(u.displayName, u.email || ''); }).catch(function (err) {
            var c = (err && err.code) || '';
            if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') { a.signInWithRedirect(p).catch(function () { say('Google login redirect fail hua.'); }); return; }
            if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return;
            if (c === 'auth/unauthorized-domain') return say('Firebase Console me is website ka domain authorize karo.');
            if (c === 'auth/operation-not-allowed' || c === 'auth/configuration-not-found') return say('Firebase Console me Google Sign-In enable karo.');
            say('Google login nahi ho paya. Email ya Guest se aa jao.');
        });
    };
    window.logoutArjunaSession = function () {
        try { var a = auth(); if (a) a.signOut().catch(function () {}); } catch (e) {}
        if (typeof window.logoutUser === 'function') return window.logoutUser();
        set('arjunaStudentName', null); location.reload();
    };

    document.addEventListener('click', function (e) { if (e.target.closest('[data-action="logout"], #logoutBtn, .logout-btn')) { e.preventDefault(); window.logoutArjunaSession(); } });

    function boot() {
        if (loggedIn()) { var v = $('view-login'); if (v) v.style.display = 'none'; lock(false); return; }
        var v2 = $('view-login'); if (v2) v2.style.display = 'flex'; lock(true);
        var a = auth();
        if (a && a.getRedirectResult) a.getRedirectResult().then(function (r) { if (r && r.user) complete(r.user.displayName, r.user.email || ''); }).catch(function () {});
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
