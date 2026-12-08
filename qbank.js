/* ARJUNA – Question Bank: subject → chapter → Easy / Moderate / Hard (50 each) + solution + progress */
(function () {
  'use strict';
  var QB = window.QB = window.QB || {};
  var PROG_KEY = 'arjunaQBankDone';
  var SUBS = [['physics', 'Physics'], ['chemistry', 'Chemistry'], ['maths', 'Maths']];
  var LEVELS = [['easy', 'Easy', '#2ee6a6'], ['moderate', 'Moderate', '#ffc857'], ['hard', 'Hard', '#ff5c7a']];
  var st = { sub: 'physics', chap: null, level: 'easy', bank: null, loading: false, err: '' };
  var cache = {};
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function done() { try { return JSON.parse(localStorage.getItem(PROG_KEY) || '{}'); } catch (e) { return {}; } }
  function chapters(sub) { return (typeof syllabusData !== 'undefined' && syllabusData[sub]) ? syllabusData[sub].map(function (c) { return c.name; }) : []; }
  function fileFor(sub, chap) { return 'qbank/' + sub + '__' + chap.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') + '.json'; }

  function loadBank(sub, chap) {
    var key = sub + '|' + chap;
    if (cache[key]) return Promise.resolve(cache[key]);
    return fetch(fileFor(sub, chap)).then(function (r) { if (!r.ok) throw new Error('nahi mila'); return r.json(); })
      .then(function (d) { cache[key] = d; return d; });
  }

  QB.render = function () {
    var b = $('qb-body'); if (!b) return;
    if (!b.dataset.wired) { b.dataset.wired = '1'; b.addEventListener('click', onClick); }
    if (st.chap) return renderChapter(b);
    return renderChapters(b);
  };

  function renderChapters(b) {
    var d = done();
    var tabs = SUBS.map(function (s) { return '<button class="qb-tab' + (st.sub === s[0] ? ' on' : '') + '" data-qb="sub" data-v="' + s[0] + '">' + s[1] + '</button>'; }).join('');
    var list = chapters(st.sub).map(function (c) {
      var has = !!cache[st.sub + '|' + c] || c === 'Laws of Motion' && st.sub === 'physics';
      var doneCount = Object.keys(d).filter(function (k) { return k.indexOf(st.sub + '|' + c + '|') === 0; }).length;
      return '<button class="qb-chap" data-qb="chap" data-v="' + esc(c) + '"><div><b>' + esc(c) + '</b><small>' + (has ? '3 levels · 50 + 50 + 50 sawal' : 'Jaldi aayega') + '</small></div>' +
        '<span class="qb-cnt ' + (has ? 'ok' : '') + '">' + (has ? doneCount + '/150' : '—') + '</span></button>';
    }).join('');
    b.innerHTML = '<div class="qb-top"><h1>Question Bank</h1><div class="qb-sub">Har chapter: Easy, Moderate, Hard · 50-50-50 sawal</div></div>' +
      '<div class="qb-tabs">' + tabs + '</div>' + list;
  }

  function renderChapter(b) {
    var chap = st.chap, sub = st.sub;
    b.innerHTML = '<div class="qb-top"><button class="qb-back" data-qb="back">‹ Chapters</button><h1>' + esc(chap) + '</h1></div>' +
      '<div class="qb-lvls">' + LEVELS.map(function (l) {
        return '<button class="qb-lvl' + (st.level === l[0] ? ' on' : '') + '" style="--c:' + l[2] + '" data-qb="level" data-v="' + l[0] + '">' + l[1] + '</button>';
      }).join('') + '</div>' +
      (st.loading ? '<div class="qb-note">Load ho raha hai…</div>' : '') +
      (st.err ? '<div class="qb-note">' + esc(st.err) + '</div>' : '') +
      (st.bank ? listQuestions(st.bank.levels[st.level] || [], sub, chap) : '');
  }

  function listQuestions(arr, sub, chap) {
    var d = done();
    return '<div class="qb-count">' + arr.length + ' sawal · ' + Object.keys(d).filter(function (k) { return k.indexOf(sub + '|' + chap + '|' + st.level + '|') === 0; }).length + ' done</div>' +
      arr.map(function (q) {
        var key = sub + '|' + chap + '|' + st.level + '|' + q.no;
        var ok = !!d[key];
        return '<div class="qb-q' + (ok ? ' ok' : '') + '"><div class="qb-qh"><b>Q' + q.no + '</b><span class="qb-tp">' + esc(q.type) + '</span>' +
          '<button class="qb-mark" data-qb="mark" data-v="' + key + '">' + (ok ? '✓ Done' : 'Done karo') + '</button></div>' +
          '<div class="qb-qt">' + esc(q.q) + '</div>' +
          '<details><summary>Answer aur solution</summary><div class="qb-ans">Answer: <b>' + esc(q.ans) + '</b></div><div class="qb-sol">' + esc(q.sol) + '</div></details></div>';
      }).join('');
  }

  function onClick(e) {
    var t = e.target.closest('[data-qb]'); if (!t) return;
    var a = t.getAttribute('data-qb'), v = t.getAttribute('data-v');
    if (a === 'sub') { st.sub = v; render(); }
    else if (a === 'chap') { st.chap = v; st.level = 'easy'; st.bank = null; st.err = ''; loadAndRender(); }
    else if (a === 'back') { st.chap = null; st.bank = null; render(); }
    else if (a === 'level') { st.level = v; render(); }
    else if (a === 'mark') {
      var d = done(); if (d[v]) delete d[v]; else d[v] = 1;
      localStorage.setItem(PROG_KEY, JSON.stringify(d)); render();
    }
  }

  function loadAndRender() {
    st.loading = true; render();
    loadBank(st.sub, st.chap).then(function (d) { st.bank = d; st.loading = false; render(); })
      .catch(function () { st.loading = false; st.err = 'Is chapter ka question bank abhi nahi bana hai.'; render(); });
  }
  function render() { var b = $('qb-body'); if (!b) return; if (st.chap) renderChapter(b); else renderChapters(b); }
  function renderSafe() { QB.render(); }
  QB.render2 = renderSafe;
})();
