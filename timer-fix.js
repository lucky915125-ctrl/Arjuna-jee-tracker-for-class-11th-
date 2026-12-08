/* ARJUNA – Focus timer fix: app band/bahar hone par state na khoye, custom minutes, end par notification (server reminder). */
(function () {
  'use strict';
  var KEY = 'arjunaTimerState';
  var SUPA_URL = 'https://jrvqowyvcyjmmkcbdgui.supabase.co';
  var SUPA_KEY = 'sb_publishable_ihkj6vC52LESilX72TIMwQ_d24CaOY4';
  var HEAD = { 'Content-Type': 'application/json', apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY };
  function $(id) { return document.getElementById(id); }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }

  /* ---- server reminder: session khatam hone par notification (app band ho to bhi) ---- */
  async function endpoint() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
    try { var reg = await navigator.serviceWorker.ready; var sub = await reg.pushManager.getSubscription(); return sub ? sub.endpoint : null; } catch (e) { return null; }
  }
  async function scheduleEnd(target, mode) {
    try {
      if (window.arjunaPushSync) await window.arjunaPushSync();
      var ep = await endpoint(); if (!ep) return;
      await fetch(SUPA_URL + '/rest/v1/reminders?on_conflict=id', {
        method: 'POST', headers: Object.assign({ Prefer: 'resolution=merge-duplicates' }, HEAD),
        body: JSON.stringify([{ id: 'focus|' + target, endpoint: ep, send_at: new Date(target).toISOString(), title: 'Focus complete', body: (mode || 'Focus') + ' poora hua. Shabash, break lo!', url: './?go=focus', sent: false }])
      });
    } catch (e) {}
  }
  async function cancelEnd(target) {
    try { await fetch(SUPA_URL + '/rest/v1/reminders?id=eq.' + encodeURIComponent('focus|' + target), { method: 'DELETE', headers: HEAD }); } catch (e) {}
  }

  /* ---- wrap the original toggle so every start/pause/finish is saved ---- */
  var orig = window.toggleTimer;
  window.toggleTimer = function () {
    var before = window.isTimerRunning;
    orig.apply(this, arguments);
    var st = load() || {};
    if (window.isTimerRunning) {
      st = { running: true, target: window.targetTimestamp, total: window.totalSeconds, mode: window.currentModeName };
      scheduleEnd(st.target, st.mode);
    } else {
      if (st.target) cancelEnd(st.target);
      st = { running: false, remaining: window.remainingSeconds, total: window.totalSeconds, mode: window.currentModeName };
    }
    save(st);
  };
  // finish hone par state saaf
  setInterval(function () {
    if (window.isTimerRunning || !window.remainingSeconds) return;
    var st = load(); if (st && st.running) { save({ running: false, remaining: 0, total: st.total, mode: st.mode }); }
  }, 1000);

  /* ---- restore after app ya page dobara khulne par ---- */
  function restore() {
    var st = load(); if (!st) return;
    if (st.running && st.target) {
      var left = Math.round((st.target - Date.now()) / 1000);
      window.totalSeconds = st.total; window.currentModeName = st.mode;
      if (left > 0) {
        window.isTimerRunning = false; window.remainingSeconds = left;
        window.toggleTimer();
      } else {
        window.remainingSeconds = 0; window.isTimerRunning = false;
        if (window.updateTimerDisplay) window.updateTimerDisplay();
        if (window.arjunaFocusDone) try { window.arjunaFocusDone(st.mode, Math.floor(st.total / 60)); } catch (e) {}
        save({ running: false, remaining: 0, total: st.total, mode: st.mode });
      }
    } else if (st.total) {
      window.totalSeconds = st.total; window.remainingSeconds = st.remaining || st.total; window.currentModeName = st.mode || 'Pomodoro';
      if (window.updateTimerDisplay) window.updateTimerDisplay();
    }
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && window.isTimerRunning) { var st = load(); if (st && st.target) { window.remainingSeconds = Math.max(0, Math.round((st.target - Date.now()) / 1000)); if (window.updateTimerDisplay) window.updateTimerDisplay(); } }
  });

  /* ---- custom minutes + notification button ---- */
  function addControls() {
    var marathon = $('modeMarathon'); if (!marathon || $('modeCustom')) return;
    var b = document.createElement('button'); b.id = 'modeCustom'; b.className = 'stage-chip';
    b.innerHTML = '✎ Custom<small>apna time</small>';
    b.onclick = function () {
      var v = parseInt(prompt('Kitne minute ka focus? (1 se 480)', '45'), 10);
      if (v >= 1 && v <= 480) window.setTimerMode(v, 'Custom');
    };
    marathon.parentNode.insertBefore(b, marathon.nextSibling);
    var n = document.createElement('button'); n.id = 'notifOn'; n.className = 'stage-chip';
    n.innerHTML = '🔔 Notification<small>on karo</small>';
    n.onclick = function () {
      if (!('Notification' in window)) return alert('Is browser me notification support nahi hai.');
      Notification.requestPermission().then(function (p) {
        if (p === 'granted') { if (window.arjunaPushSync) window.arjunaPushSync(); alert('Notification on ho gaya. Ab timer khatam hone par bataya jaayega.'); }
        else alert('Notification ki permission nahi mili. Browser settings me allow karo.');
      });
    };
    marathon.parentNode.insertBefore(n, b.nextSibling);
  }
  function init() { addControls(); restore(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 300);
  var mo = new MutationObserver(addControls); mo.observe(document.body, { childList: true, subtree: true });
})();
