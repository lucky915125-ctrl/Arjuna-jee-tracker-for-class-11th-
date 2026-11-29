/* "Arjuna AI" bolo, AI on ho jaata hai, phir bolkar task/backlog jodo, hatao, poora karo, screen kholo, ya poocho.
   Ye tabhi chalta hai jab app khula ho aur screen on ho (browser band app me mic sunne nahi deta). */
(function () {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, K = 'arjuna_wake', rec = null, state = 'wake', on = false, cmdT = null, mute = 0, btn, fails = 0;
    var d = document;
    function ld(x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
    function J(k, f) { try { return JSON.parse(localStorage.getItem(k)) || f; } catch (e) { return f; } }
    function say(t) { mute = Date.now() + t.length * 65 + 1200; if (window.arjunaSaathiSay) window.arjunaSaathiSay(t); }
    function toast(t) { var s = d.createElement('div'); s.className = 'im-say'; s.textContent = t; d.body.appendChild(s); setTimeout(function () { s.classList.add('x'); setTimeout(function () { s.remove(); }, 600); }, 2600); }
    var NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, ek: 1, do: 2, teen: 3, char: 4, paanch: 5, chhe: 6, saat: 7, aath: 8, nau: 9, das: 10 };
    function norm(s) {
        s = s.toLowerCase().replace(/[.,!?]/g, ' ');
        var dv = { 'अर्जुन': 'arjuna', 'ऐड': 'add', 'जोड़ो': 'jodo', 'जोड़': 'jodo', 'टास्क': 'task', 'काम': 'kaam', 'हटाओ': 'hatao', 'डिलीट': 'delete', 'कल': 'kal', 'आज': 'aaj', 'परसों': 'parso', 'बजे': 'baje', 'फिजिक्स': 'physics', 'केमिस्ट्री': 'chemistry', 'मैथ्स': 'maths', 'लेक्चर': 'lecture', 'बैकलॉग': 'backlog', 'खोलो': 'kholo', 'पूरा': 'poora', 'शाम': 'shaam', 'सुबह': 'subah', 'रात': 'raat', 'दोपहर': 'dopahar' };
        Object.keys(dv).forEach(function (k) { s = s.split(k).join(' ' + dv[k] + ' '); });
        return s.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, function (w) { return NUM[w]; }).replace(/\s+/g, ' ').trim();
    }
    function sub(s) { return /phy|fiz|physics/.test(s) ? 'physics' : /chem|kem/.test(s) ? 'chemistry' : /math|maths|mat/.test(s) ? 'maths' : ''; }
    function parseDate(s) {
        var x = new Date();
        if (/\bparso\b|day after/.test(s)) x.setDate(x.getDate() + 2); else if (/\bkal\b|tomorrow/.test(s)) x.setDate(x.getDate() + 1);
        else { var W = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], i; for (i = 0; i < 7; i++) if (s.indexOf(W[i]) > -1 || s.indexOf(W[i].slice(0, 3) + ' ') > -1) { var diff = (i - x.getDay() + 7) % 7 || 7; x.setDate(x.getDate() + diff); break; } }
        return ld(x);
    }
    function fmt(h, m) { var a = h >= 12 ? 'PM' : 'AM'; return String(h % 12 || 12).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ' ' + a; }
    function parseTime(s) {
        var m = s.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm|baje)?/), p = /shaam|evening|raat|night|dopahar|afternoon/.test(s) ? 'pm' : /subah|morning/.test(s) ? 'am' : '';
        if (!m || !/baje|am|pm|:/.test(m[0] + ' ' + s)) return null;
        var h = +m[1], mi = +(m[2] || 0), ap = (m[3] && m[3] !== 'baje') ? m[3] : p;
        if (h > 23 || mi > 59) return null; if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; if (!ap && h < 7) h += 12;
        return { h: h, m: mi, raw: m[0] };
    }
    function words(s) { return s.split(' ').filter(function (w) { return w.length > 2; }); }
    function best(list, key, q) {
        var qw = words(q), b = null, bs = 0; list.forEach(function (it) { var tw = words(String(key(it)).toLowerCase()), c = qw.filter(function (w) { return tw.some(function (t) { return t.indexOf(w) > -1 || w.indexOf(t) > -1; }); }).length; if (c > bs) { bs = c; b = it; } });
        return bs ? b : null;
    }
    function strip(s, extra) {
        var drop = /\b(arjuna|ai|add|jodo|jod|do|daalo|dalo|karo|kar|create|banao|likho|task|tasks|kaam|ka|ki|ko|me|mein|mai|hatao|hata|remove|delete|mita|cancel|poora|complete|done|ho|gaya|gayi|khatam|finish|please|aaj|kal|parso|today|tomorrow|baje|am|pm|subah|shaam|raat|dopahar|morning|evening|night|lecture|backlog|ek|naya|new|for|to|the|a)\b/g;
        return s.replace(extra || /$^/, ' ').replace(drop, ' ').replace(/\b\d{1,2}(:\d{2})?\b/g, ' ').replace(/\s+/g, ' ').trim();
    }
    function addTask(text, date, time, cat, sb, chap) {
        var prev = localStorage.getItem('arjuna_selected_date'); localStorage.setItem('arjuna_selected_date', date);
        var t = window.getTodoList(); t.unshift({ id: Date.now(), date: date, sub: sb || '', chap: chap || '', text: text, category: cat, time: time, ldn: { l: false, d: false, n: false }, completed: false });
        window.saveTodoList(t);
        if (prev) localStorage.setItem('arjuna_selected_date', prev); else localStorage.removeItem('arjuna_selected_date');
        try { window.renderTodoList(); window.initArjunaDateScroller && window.initArjunaDateScroller(); } catch (e) {}
    }
    function allTasks() {
        var out = [];
        for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('arjuna_tasks_') === 0) { var a = J(k, []), dt = k.slice(13); a.forEach(function (t) { out.push({ t: t, date: dt }); }); } }
        return out;
    }
    function chapOf(sb, s) {
        try { var arr = (typeof syllabusData !== 'undefined' && syllabusData[sb]) || []; var c = best(arr, function (x) { return x.name; }, s); return c ? c.name : ''; } catch (e) { return ''; }
    }
    function doConfirm(fn) { var oc = window.confirm; window.confirm = function () { return true; }; try { fn(); } finally { window.confirm = oc; } }
    var SCR = [[/home|ghar/, 'home'], [/plan|task|todo|kaam/, 'todo'], [/backlog/, 'backlog'], [/flash|card/, 'flashcards'], [/formula/, 'formulas'], [/rank|leader/, 'leaderboard'], [/progress|dashboard/, 'dashboard'], [/practice/, 'practice'], [/focus|timer/, 'focus'], [/planner/, 'smart-hud'], [/analytic/, 'analytics'], [/setting/, 'settings']];
    function handle(raw) {
        var s = norm(raw); if (!s) return;
        var sb = sub(s);
        var s0 = s;
        if (/(voice|assistant|mic|sunna)\s*(band|off)/.test(s)) { on = false; localStorage.setItem(K, '0'); setUI(); state = 'wake'; try { rec && rec.stop(); } catch (e) {} return say('Voice assistant band kar diya. Mic button se dobara chalu karna.'); }
        if (/saffron|kesari|kesariya/.test(s) && window.arjunaSetTheme) { window.arjunaSetTheme('saffron'); return say('Saffron theme laga diya.'); }
        if (/white\s*(theme|mode)|safed/.test(s) && window.arjunaSetTheme) { window.arjunaSetTheme('white'); return say('White theme laga diya.'); }
        if (/dark\s*(theme|mode)|kaala/.test(s) && window.arjunaSetTheme) { window.arjunaSetTheme('dark'); return say('Dark theme laga diya.'); }
        if (/(dark|light)\s*mode|theme\s*(badlo|change)|theme badal/.test(s)) { if (window.cycleAppTheme) window.cycleAppTheme(); return say('Theme badal diya.'); }
        if (/(awaaz|voice reply|bolna)\s*(band|off)|chup rahna/.test(s)) { localStorage.setItem('arjuna_saathi_voice', 'off'); return toast('Awaaz band. Ab sirf likha aayega.'); }
        if (/(awaaz|voice reply|bolna)\s*(chalu|on)/.test(s)) { localStorage.setItem('arjuna_saathi_voice', 'on'); return say('Awaaz chalu.'); }
        if (/\b(flip|palto|answer dikhao)\b/.test(s) && window.flipFlashcard) { window.flipFlashcard(); return; }
        if (/\b(remembered|yaad hai|yaad aa gaya)\b/.test(s) && window.rateFlashcard) { window.rateFlashcard('remembered'); return say('Badhiya!'); }
        if (/\b(forgot|bhool gaya|yaad nahi)\b/.test(s) && window.rateFlashcard) { window.rateFlashcard('forgot'); return say('Koi baat nahi, dobara dekhenge.'); }
        if (/check\s*in|daily bonus/.test(s) && window.claimDailyCheckIn) { window.claimDailyCheckIn(); return say('Daily check in ho gaya.'); }
        if (/\b(kholo|open|dikhao|jao|go to|khol do)\b/.test(s)) {
            for (var i = 0; i < SCR.length; i++) if (SCR[i][0].test(s)) { if (SCR[i][1] === 'home') (window.goBackToHub || function () { window.switchTab('app-hub'); })(); else window.switchTab(SCR[i][1]); return say(SCR[i][1] === 'home' ? 'Home khol diya.' : 'Khol diya.'); }
        }
        if (/\b(hatao|hata do|remove|delete|mita do|cancel)\b/.test(s)) {
            var q = strip(s);
            if (/backlog/.test(s)) { var bl = J('arjunaHUD_backlog', []).filter(function (b) { return b.status !== 'done'; }), b = best(bl, function (x) { return x.chap + ' ' + x.task + ' ' + x.sub; }, q + ' ' + sb); if (!b) return say('Kaun sa backlog hatana hai? Chapter ka naam bolo.'); doConfirm(function () { window.deleteBacklogItem(b.id); }); return say(b.chap + ' ka backlog hata diya.'); }
            var f = best(allTasks(), function (x) { return x.t.text + ' ' + (x.t.chap || ''); }, q + ' ' + sb); if (!f) return say('Kaun sa task hatana hai? Naam bolo.');
            var prev = localStorage.getItem('arjuna_selected_date'); localStorage.setItem('arjuna_selected_date', f.date);
            doConfirm(function () { window.deleteTask(f.t.id); }); if (prev) localStorage.setItem('arjuna_selected_date', prev);
            return say('Task hata diya.');
        }
        if (/\b(poora|complete|done|ho gaya|ho gayi|khatam|finish)\b/.test(s) && !/\badd\b/.test(s)) {
            var q2 = strip(s);
            if (/backlog/.test(s)) { var bl2 = J('arjunaHUD_backlog', []).filter(function (b) { return b.status !== 'done'; }), b2 = best(bl2, function (x) { return x.chap + ' ' + x.task; }, q2 + ' ' + sb); if (!b2) return say('Kaun sa backlog poora hua?'); window.toggleBacklogStatus(b2.id); return say('Shabaash! Backlog poora ho gaya.'); }
            var open2 = allTasks().filter(function (x) { return !x.t.completed; }), f2 = best(open2, function (x) { return x.t.text; }, q2 + ' ' + sb) || (!q2 && open2.length ? open2[0] : null); if (!f2) return say('Kaun sa task poora hua?');
            var pv = localStorage.getItem('arjuna_selected_date'); localStorage.setItem('arjuna_selected_date', f2.date);
            ['l', 'd', 'n'].forEach(function (k) { var cur = (window.getTodoList().find(function (t) { return t.id === f2.t.id; }) || { ldn: {} }).ldn || {}; if (!cur[k]) window.toggleLdnSubTask(f2.t.id, k); });
            if (pv) localStorage.setItem('arjuna_selected_date', pv); return say('Shabaash! Task poora ho gaya.');
        }
        if (/\b(add|jodo|jod|daalo|dalo|create|banao|likho|naya)\b/.test(s)) {
            if (/backlog/.test(s)) {
                var sbj = sb || 'physics', chap = chapOf(sbj, s) || 'General Chapter', cnt = (s.match(/\b(\d{1,2})\b/) || [0, 1])[1] | 0 || 1, desc = strip(s, new RegExp(chap.toLowerCase().replace(/[^a-z0-9 ]/g, ' '), 'g')) || 'Pending Tasks';
                if (typeof backlogData === 'undefined') return say('Backlog abhi load nahi hua.');
                backlogData.unshift({ id: Date.now(), sub: sbj.toUpperCase(), chap: chap, task: desc + ' (Qty: ' + cnt + ')', level: 'JEE Main', count: cnt, status: 'pending', lecDone: false, notesDone: false, dppDone: false });
                localStorage.setItem('arjunaHUD_backlog', JSON.stringify(backlogData)); try { window.renderBacklog(); } catch (e) {}
                return say(chap + ' ka backlog jod diya.');
            }
            var date = parseDate(s), tm = parseTime(s), st = tm ? fmt(tm.h, tm.m) : '04:00 PM', en = tm ? fmt((tm.h + 1) % 24, tm.m) : '06:00 PM', time = st + ' - ' + en;
            var nice = date === ld(new Date()) ? 'aaj' : date;
            if (/lecture/.test(s) && sb) { var ch = chapOf(sb, s) || 'General Chapter'; addTask('[Lecture] ' + sb.toUpperCase() + ': ' + ch, date, time, 'Lecture', sb, ch); return say(ch + ' ka lecture ' + nice + ' ' + st + ' par jod diya.'); }
            var txt = strip(s) || 'Naya task'; txt = txt.charAt(0).toUpperCase() + txt.slice(1);
            addTask(txt, date, time, 'Custom', sb, ''); return say('Task jod diya: ' + txt + ', ' + nice + ' ' + st + ' par.');
        }
        if (/\b(kya|kitne|kitna|batao|bolo|what|how many|sunao)\b/.test(s)) {
            if (/backlog/.test(s)) { var n = J('arjunaHUD_backlog', []).filter(function (b) { return b.status !== 'done'; }).length; return say(n ? n + ' backlog pending hain.' : 'Koi backlog pending nahi hai.'); }
            if (/xp|level|streak|rank/.test(s)) { var g = J('arjunaHUD_gamification', {}), xp = +g.xp || 0; return say('Aapke ' + xp + ' XP hain, Level ' + (Math.floor(xp / 500) + 1) + ', aur ' + (g.streak || 0) + ' din ki streak.'); }
            var today = parseDate(s), lab = today === ld(new Date()) ? 'Aaj' : 'Us din', tl = allTasks().filter(function (x) { return x.date === today && !x.t.completed; });
            return say(tl.length ? lab + ' ' + tl.length + ' kaam baaki hain: ' + tl.slice(0, 3).map(function (x) { return String(x.t.text).replace(/^\[[^\]]*\]\s*/, ''); }).join(', ') + '.' : lab + ' ke saare kaam ho gaye.');
        }
        var kb = J('arjuna_saathi_kb', []), hit = best(kb, function (x) { return x.q; }, s);
        say(hit ? hit.a : 'Samajh nahi aaya. Task jodo, hatao, poora karo, ya kuch kholo bolo.');
    }
    function armIdle() { clearTimeout(cmdT); cmdT = setTimeout(function () { state = 'wake'; }, 600000); }
    var STOP = /(^|\b)(bye|chup|so jao|sleep|stop listening|bas karo|bas ab|band karo bas)(\b|$)/;
    var WAKE = /(?:^|\b)(arjun[a]?|arjan[a]?)\s*(a\.?\s?i\b|ai\b|ay\b|eye\b)/i, ALONE = /^\s*(hey |ok |okay )?arjun[a]?\s*$/i;
    function setUI() { if (!btn) return; btn.classList.toggle('on', on); btn.title = on ? '"Arjuna AI" bolo' : 'Voice assistant band'; }
    function begin() {
        if (!SR || !on || rec || d.visibilityState !== 'visible') return;
        rec = new SR(); rec.lang = 'en-IN'; rec.continuous = true; rec.interimResults = false; rec.maxAlternatives = 1;
        rec.onresult = function (e) {
            if (Date.now() < mute || window.TALK) return;
            var t = e.results[e.results.length - 1][0].transcript.trim(); if (!t) return;
            if (state === 'wake') {
                var m = t.match(WAKE);
                if (m || ALONE.test(t)) { var rest = m ? t.slice(t.search(WAKE) + m[0].length).replace(/^[\s,.]+/, '') : ''; if (rest.split(' ').length > 2) { state = 'active'; armIdle(); return handle(rest); } state = 'active'; toast('Haan, bolo… (ab baar baar bolna nahi padega)'); try { navigator.vibrate && navigator.vibrate(60); } catch (x) {} armIdle(); }
            } else { armIdle(); var tt = t.replace(WAKE, '').trim() || t; if (STOP.test(norm(tt))) { state = 'wake'; clearTimeout(cmdT); return say('Theek hai. Jab chahiye, Arjuna AI bolna.'); } handle(tt); }
        };
        rec.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { on = false; localStorage.setItem(K, '0'); setUI(); toast('Mic ki permission do (browser settings).'); } };
        rec.onend = function () { rec = null; if (on) { fails++; setTimeout(begin, Math.min(5000, 250 * fails)); } };
        rec.onstart = function () { fails = 0; };
        try { rec.start(); } catch (e) { rec = null; }
    }
    function toggle() {
        if (!SR) return toast('Is browser me voice nahi chalta. Chrome use karo.');
        on = !on; localStorage.setItem(K, on ? '1' : '0'); setUI(); state = 'wake';
        if (on) { toast('Ab "Arjuna AI" bolo'); begin(); } else if (rec) { try { rec.stop(); } catch (e) {} }
    }
    function mk() {
        btn = d.createElement('button'); btn.id = 'imWake'; btn.type = 'button'; btn.setAttribute('aria-label', 'Arjuna AI voice on/off'); btn.innerHTML = '<i class="fas fa-microphone"></i>'; btn.onclick = toggle; d.body.appendChild(btn);
        on = localStorage.getItem(K) === '1'; setUI(); if (on) setTimeout(begin, 1500);
    }
    d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'visible' && on) begin(); else if (rec) { try { rec.stop(); } catch (e) {} } });
    var st = d.createElement('style');
    st.textContent = '#imWake{position:fixed;right:90px;bottom:98px;width:40px;height:40px;border-radius:50%;border:1px solid var(--ac1,#A596FF);background:rgba(20,23,42,.85);color:var(--ac1,#A596FF);z-index:9990;font-size:15px;display:flex;align-items:center;justify-content:center}#imWake.on{background:linear-gradient(135deg,var(--ac1,#A596FF),var(--ac2,#FF85B8));color:#0E0F12;border-color:transparent;animation:imWk 1.6s infinite}@keyframes imWk{50%{box-shadow:0 0 0 9px rgba(165,150,255,.28)}}';
    d.head.appendChild(st);
    if (d.readyState === 'complete') mk(); else addEventListener('load', mk);
})();
