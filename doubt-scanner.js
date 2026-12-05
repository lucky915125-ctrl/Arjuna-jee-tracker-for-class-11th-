/* ARJUNA – Doubt Scanner: photo/sawal, pehle hint, poora solution baad me. AI proxy ke through. */
(function () {
  'use strict';
  var PROXY = 'https://jrvqowyvcyjmmkcbdgui.supabase.co/functions/v1/gemini-proxy';
  var PUB = 'sb_publishable_ihkj6vC52LESilX72TIMwQ_d24CaOY4';
  var DS = window.DS = window.DS || {};
  var st = { subject: 'Physics', topic: 'Laws of Motion', question: '', image: null, hint1: null, hint2: null, solution: null, firstHintAt: 0, busy: false, err: '' };
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function render() {
    var b = $('ds-body'); if (!b) return;
    var canSolution = st.firstHintAt && (Date.now() - st.firstHintAt) > 120000;
    var left = st.firstHintAt ? Math.max(0, 120 - Math.round((Date.now() - st.firstHintAt) / 1000)) : 120;
    b.innerHTML =
      '<div class="ds-top"><div><h1>Doubt Scanner</h1><div class="ds-sub">Sawal ki photo lo, pehle khud try karo</div></div><button class="ds-ico" data-ds="clear">↺</button></div>' +
      '<label class="ds-drop">' + (st.image ? '<img src="' + st.image.preview + '">' : '📷 Sawal ki photo chuno') +
        '<input type="file" accept="image/*" id="ds-file" style="display:none"></label>' +
      '<textarea class="ds-q" id="ds-q" placeholder="Ya sawal yahan likho">' + esc(st.question) + '</textarea>' +
      '<div class="ds-chips">' +
        ['Physics', 'Chemistry', 'Maths'].map(function (s) { return '<button class="ds-chip' + (st.subject === s ? ' on' : '') + '" data-ds="sub" data-v="' + s + '">' + s + '</button>'; }).join('') +
      '</div>' +
      '<div class="ds-lbl">Hint ladder · ek ek karke</div>' +
      (st.hint1 ? '<div class="ds-card g"><b>💡 Hint 1 · Free</b><div>' + esc(st.hint1) + '</div></div>' :
        '<button class="ds-card g ds-btn" data-ds="hint1">💡 Hint 1 · Free <small>(sochne ke liye)</small></button>') +
      (st.hint1 && !st.hint2 ? '<button class="ds-card g ds-btn" data-ds="hint2">💡 Hint 2 <small>(thoda aur)</small></button>' : '') +
      (st.hint2 ? '<div class="ds-card g"><b>💡 Hint 2</b><div>' + esc(st.hint2) + '</div></div>' : '') +
      (st.solution ? '<div class="ds-card y"><b>✅ Poora solution</b><div>' + esc(st.solution) + '</div></div>' :
        '<div class="ds-card dim"><b>🔒 Poora solution</b><div>' + (st.firstHintAt ? (canSolution ? '<button class="ds-link" data-ds="solution">Ab dekho</button>' : left + ' sec khud try karne ke baad khulega') : '2 min khud try karne ke baad khulega') + '</div></div>') +
      (st.busy ? '<div class="ds-note">AI soch raha hai…</div>' : '') +
      (st.err ? '<div class="ds-err">' + esc(st.err) + '</div>' : '') +
      '<button class="ds-main" data-ds="save"' + (st.question || st.image ? '' : ' disabled') + '>📕 Galti Book me save karo</button>';
    var f = $('ds-file');
    if (f) f.onchange = function () { pick(f.files[0]); };
  }

  function pick(file) {
    if (!file) return;
    var r = new FileReader();
    r.onload = function () {
      st.image = { preview: r.result, b64: String(r.result).split(',')[1], mime: file.type || 'image/jpeg' };
      render();
    };
    r.readAsDataURL(file);
  }

  async function ask(prompt, withImage) {
    var body = { task: 'research', prompt: prompt };
    if (withImage && st.image) { body.image_base64 = st.image.b64; body.mime = st.image.mime; }
    var res = await fetch(PROXY, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: PUB, Authorization: 'Bearer ' + PUB }, body: JSON.stringify(body) });
    var out = await res.json();
    if (!res.ok) throw new Error(out.error || 'AI error');
    return out.text || '';
  }

  var BASE = 'Tum ek JEE tutor ho. Student ko poora solution MAT do. ';
  async function run(kind) {
    st.err = ''; st.busy = true; render();
    try {
      st.question = (($('ds-q') || {}).value || st.question || '').trim();
      var subj = st.subject + '. Sawal: ' + (st.question || '(photo me dekho)');
      if (kind === 'hint1') {
        st.hint1 = await ask(BASE + 'Sirf ek chhota HINT do (2 line): kaunsa concept/formula lagega. Subject: ' + subj, true);
        st.firstHintAt = Date.now();
      } else if (kind === 'hint2') {
        st.hint2 = await ask(BASE + 'Ab ek aur HINT do (2-3 line): pehla step kaise shuru karein, lekin answer nahi. Subject: ' + subj, true);
      } else if (kind === 'solution') {
        st.solution = await ask('Is sawal ka step-by-step solution Hindi/Hinglish me do, clear steps me. Subject: ' + subj, true);
      }
    } catch (e) { st.err = 'AI jawab nahi de paya: ' + e.message; }
    st.busy = false; render();
  }

  function saveToBook() {
    var book = []; try { book = JSON.parse(localStorage.getItem('arjunaHUD_errorbook') || '[]'); } catch (e) {}
    book.unshift({ id: Date.now(), sub: st.subject.toUpperCase(), chap: st.topic, desc: (st.question || 'Photo wala sawal') + (st.hint1 ? ' | Hint: ' + st.hint1 : ''), level: 'JEE Main', image: null, resolved: false });
    localStorage.setItem('arjunaHUD_errorbook', JSON.stringify(book.slice(0, 300)));
    alert('Galti Book me save ho gaya.');
  }

  function onClick(e) {
    var t = e.target.closest('[data-ds]'); if (!t) return;
    var a = t.getAttribute('data-ds'), v = t.getAttribute('data-v');
    if (a === 'sub') { st.subject = v; render(); }
    else if (a === 'hint1' || a === 'hint2' || a === 'solution') run(a);
    else if (a === 'save') saveToBook();
    else if (a === 'clear') { st = { subject: st.subject, topic: st.topic, question: '', image: null, hint1: null, hint2: null, solution: null, firstHintAt: 0, busy: false, err: '' }; render(); }
  }

  DS.render = function () {
    var b = $('ds-body'); if (!b) return;
    if (!b.dataset.wired) { b.dataset.wired = '1'; b.addEventListener('click', onClick); }
    render();
  };
  // solution button unlock ke liye har sec re-render nahi, sirf 1 baar 2 min baad dikhane ke liye tick
  setInterval(function () { if (st.firstHintAt && !st.solution && !st.busy && $('ds-body')) render(); }, 15000);
})();
