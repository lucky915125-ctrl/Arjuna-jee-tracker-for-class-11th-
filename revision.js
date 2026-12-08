/* ARJUNA – Revision: theory complete chapters ka 1 / 3 / 7 din ka revision + reminder + planner link */
(function () {
  'use strict';
  var RKEY = 'arjunaRevState', PKEY = 'arjunaHUD_prog_v4';
  var SUBS = [['physics', 'Physics'], ['chemistry', 'Chemistry'], ['maths', 'Maths']];
  var DAY = 864e5, OFF = { r1: 1, r3: 3, r7: 7 }, SLOTS = ['r1', 'r3', 'r7'];
  var SUPA_URL = 'https://jrvqowyvcyjmmkcbdgui.supabase.co', SUPA_KEY = 'sb_publishable_ihkj6vC52LESilX72TIMwQ_d24CaOY4';
  var HEAD = { 'Content-Type': 'application/json', apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY };
  var sub = 'physics';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function chapters(s) { return (typeof syllabusData !== 'undefined' && syllabusData[s]) ? syllabusData[s] : []; }
  function prog() { return read(PKEY, {}); }
  function st() { return read(RKEY, {}); }
  function saveSt(v) { localStorage.setItem(RKEY, JSON.stringify(v)); }

  /* theory complete hote hi time note karo (pehle se complete chapters ke liye aaj ka time) */
  function ensure() {
    var p = prog(), s = st(), changed = false, now = Date.now();
    Object.keys(p).forEach(function (k) {
      if (p[k] && p[k].theory) {
        if (!s[k]) s[k] = {};
        if (!s[k].theoryAt) { s[k].theoryAt = now; changed = true; }
      }
    });
    if (changed) saveSt(s);
    return s;
  }
  function slotState(k, slot, s) {
    var e = (s || st())[k] || {}, due = e.theoryAt ? e.theoryAt + OFF[slot] * DAY : null;
    return { due: due, done: !!e[slot], at: e[slot + 'At'] || null };
  }
  function dueList(now) {
    now = now || Date.now(); var s = ensure(), out = [];
    Object.keys(s).forEach(function (k) {
      SLOTS.forEach(function (slot) {
        var st2 = slotState(k, slot, s);
        if (st2.due && !st2.done && now >= st2.due) out.push({ key: k, slot: slot, due: st2.due });
      });
    });
    return out;
  }
  function markDone(k, slot) {
    var s = ensure(); if (!s[k]) return; s[k][slot] = true; s[k][slot + 'At'] = Date.now(); saveSt(s);
    scheduleReminders(); if (RV.render) RV.render();
  }
  /* planner ke revision task complete hone par: sabse pehla pending slot done */
  function markFromTask(t) {
    if (!t || t.category !== 'Revision') return;
    var sb = String(t.sub || '').toLowerCase(), list = chapters(sb), idx = -1;
    list.forEach(function (c, i) { if (c.name === t.chap) idx = i; });
    if (idx < 0) return;
    var k = sb + '_' + idx, s = ensure(), e = s[k]; if (!e) return;
    var slot = SLOTS.filter(function (x) { return !e[x]; })[0]; if (!slot) return;
    e[slot] = true; e[slot + 'At'] = Date.now(); saveSt(s);
  }
  function theoryDoneChapters(s2) {
    var p = prog(), out = [];
    chapters(s2).forEach(function (c, i) { var k = s2 + '_' + i; if (p[k] && p[k].theory) out.push({ idx: i, name: c.name, key: k }); });
    return out;
  }

  /* ---- reminders: roz subah 8 baje, due revision ke liye (Supabase reminders table) ---- */
  async function endpoint() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
    try { var reg = await navigator.serviceWorker.ready; var sub2 = await reg.pushManager.getSubscription(); return sub2 ? sub2.endpoint : null; } catch (e) { return null; }
  }
  function nextEight() {
    var d = new Date(); d.setHours(8, 0, 0, 0); if (d.getTime() <= Date.now()) d = new Date(d.getTime() + DAY); return d.getTime();
  }
  async function scheduleReminders() {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      if (window.arjunaPushSync) await window.arjunaPushSync();
      var ep = await endpoint(); if (!ep) return;
      var due = dueList(), when = nextEight(), rows = [];
      var names = {}; SUBS.forEach(function (x) { chapters(x[0]).forEach(function (c, i) { names[x[0] + '_' + i] = { sub: x[1], name: c.name }; }); });
      var byDay = {};
      due.forEach(function (d) { var n = names[d.key]; if (!n) return; var kk = (byDay[d.slot] = byDay[d.slot] || []); kk.push(n.sub + ': ' + n.name); });
      Object.keys(byDay).forEach(function (slot) {
        var list = byDay[slot];
        rows.push({ id: 'rev|' + slot + '|' + new Date(when).toISOString().slice(0, 10), endpoint: ep, send_at: new Date(when).toISOString(),
          title: 'Revision ka time', body: list.length + ' chapter revise karne hain: ' + list.slice(0, 3).join(', ') + (list.length > 3 ? '…' : ''), url: './?go=revision', sent: false });
      });
      if (rows.length) await fetch(SUPA_URL + '/rest/v1/reminders?on_conflict=id', { method: 'POST', headers: Object.assign({ Prefer: 'resolution=merge-duplicates' }, HEAD), body: JSON.stringify(rows) });
    } catch (e) {}
  }

  /* ---- UI ---- */
  var RV = window.RV = window.RV || {};
  RV.sub = 'physics';
  RV.render = function () {
    var b = $('rv-body'); if (!b) return;
    if (!b.dataset.wired) { b.dataset.wired = '1'; b.addEventListener('click', onClick); }
    var s = ensure(), now = Date.now(), due = dueList(now), dueCount = due.length;
    var tabs = SUBS.map(function (x) { return '<button class="rv-tab' + (RV.sub === x[0] ? ' on' : '') + '" data-rv="sub" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    var list = theoryDoneChapters(RV.sub);
    var rows = list.map(function (c) {
      var e = s[c.key] || {};
      var slots = SLOTS.map(function (slot) {
        var st2 = slotState(c.key, slot, s);
        var label = OFF[slot] + ' din';
        if (st2.done) return '<span class="rv-chip ok">✓ ' + label + '</span>';
        if (st2.due && now >= st2.due) return '<button class="rv-chip due" data-rv="done" data-k="' + c.key + '" data-s="' + slot + '">Aaj: ' + label + ' · Done</button>';
        var left = st2.due ? Math.max(1, Math.ceil((st2.due - now) / DAY)) : OFF[slot];
        return '<span class="rv-chip wait">' + label + ' · ' + left + ' din baad</span>';
      }).join('');
      return '<div class="rv-card"><div class="rv-h"><b>' + (c.idx + 1) + '. ' + esc(c.name) + '</b>' +
        '<button class="rv-notes" data-rv="notes" data-i="' + c.idx + '">Notes ›</button></div><div class="rv-chips">' + slots + '</div></div>';
    }).join('') || '<div class="rv-empty">Is subject me abhi koi chapter ki theory complete nahi hai. Chapter ki Theory complete karoge, to yahan revision aayega.</div>';
    b.innerHTML = '<div class="rv-top"><h1>Revision</h1><div class="rv-sub">Theory complete hone ke 1, 3, 7 din baad yaad dilaya jayega</div></div>' +
      (dueCount ? '<div class="rv-banner">🔔 Aaj ' + dueCount + ' revision baaki hai</div>' : '<div class="rv-ok">Aaj ka revision poora ✓</div>') +
      '<div class="rv-tabs">' + tabs + '</div>' + rows;
  };
  function onClick(e) {
    var t = e.target.closest('[data-rv]'); if (!t) return;
    var a = t.getAttribute('data-rv'), v = t.getAttribute('data-v');
    if (a === 'sub') { RV.sub = v; RV.render(); }
    else if (a === 'done') { markDone(t.getAttribute('data-k'), t.getAttribute('data-s')); }
    else if (a === 'notes') { if (window.arjunaOpenChapter) window.arjunaOpenChapter(RV.sub, +t.getAttribute('data-i')); }
  }
  RV.theoryDone = function (s2) { return theoryDoneChapters(s2); };
  RV.markFromTask = markFromTask;
  RV.ensure = ensure;
  RV.scheduleReminders = scheduleReminders;

  // refresh + reminders
  setInterval(function () { ensure(); if (RV.render && $('rv-body')) RV.render(); }, 15000);
  setInterval(scheduleReminders, 30 * 60 * 1000);
  window.addEventListener('load', function () { setTimeout(function () { ensure(); scheduleReminders(); }, 4000); });
})();
