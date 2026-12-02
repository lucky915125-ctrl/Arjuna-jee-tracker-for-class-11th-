/* Arjuna lecture alarm: in-app alarm (sound, vibration, notification, snooze) + calendar (.ics) export for when the app is closed. */
(function () {
    var KEY = 'arjunaAlarm', FIRED = 'arjunaAlarmFired';
    function cfg() { var d = { on: true, lead: 5 }; try { return Object.assign(d, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return d; } }
    function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
    function tasks() { try { var v = JSON.parse(localStorage.getItem('arjunaHUD_tasks') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
    function done(t) { return !!(t.completed || t.done || (t.ldn && t.ldn.l && t.ldn.d && t.ldn.n)); }
    function nameOf(t) { return t.chap || String(t.text || '').replace(/^\[[^\]]*\]\s*/, '') || 'Lecture'; }
    function when(t, which) {
        var p = String(t.time || '').split(/\s*[-\u2013]\s*/), s = p[which === 'end' ? 1 : 0];
        var m = s && s.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i); if (!m || !t.date) return null;
        var h = +m[1], mi = +m[2], ap = (m[3] || '').toUpperCase();
        if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0;
        var d = t.date.split('-'); return new Date(+d[0], +d[1] - 1, +d[2], h, mi, 0);
    }

    /* ---- sound + vibration ---- */
    var ctx = null, loop = null;
    function unlock() { if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (A) { try { ctx = new A(); } catch (e) {} } } if (ctx && ctx.state === 'suspended') ctx.resume(); }
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (e) { addEventListener(e, unlock, { passive: true }); });
    function beep(f, at, dur) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
        o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur);
        o.start(t); o.stop(t + dur + .05);
    }
    function stopSound() { clearInterval(loop); loop = null; if (navigator.vibrate) navigator.vibrate(0); }
    function startSound() {
        stopSound();
        var go = function () { try { if (ctx) { beep(880, 0, .25); beep(880, .35, .25); beep(1175, .7, .45); } } catch (e) {} if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 600]); };
        go(); loop = setInterval(go, 2000); setTimeout(stopSound, 60000);
    }

    /* ---- alarm screen ---- */
    var snooze = {};
    function ring(t, s) {
        var tm = s.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), o = document.createElement('div');
        o.id = 'alarmOverlay'; o.setAttribute('role', 'alertdialog'); o.setAttribute('aria-label', 'Lecture alarm');
        o.innerHTML = '<div class="al-card"><div class="al-ring" aria-hidden="true"><i class="fas fa-bell"></i></div><div class="al-eyebrow"></div><div class="al-title"></div><div class="al-meta"></div><button class="al-go" type="button">Shuru karo</button><div class="al-row"><button class="al-sec" data-a="snooze" type="button">5 min baad</button><button class="al-sec" data-a="stop" type="button">Band karo</button></div></div>';
        o.querySelector('.al-eyebrow').textContent = (!t.category || t.category === 'Lecture') ? (s - Date.now() > 30000 ? 'Lecture shuru hone wala hai' : 'Lecture ka time ho gaya') : (s - Date.now() > 30000 ? 'Plan shuru hone wala hai' : 'Plan ka time ho gaya');
        o.querySelector('.al-title').textContent = nameOf(t);
        o.querySelector('.al-meta').textContent = (t.sub ? t.sub + ' \u00b7 ' : '') + tm;
        function close() { stopSound(); o.remove(); }
        o.querySelector('.al-go').onclick = function () { close(); if (typeof window.switchTab === 'function') window.switchTab('focus'); };
        o.querySelector('[data-a="snooze"]').onclick = function () { snooze[t.id] = Date.now() + 5 * 60000; close(); };
        o.querySelector('[data-a="stop"]').onclick = close;
        document.body.appendChild(o); startSound();
        if (!window.__arjunaMsgReminders && 'Notification' in window && Notification.permission === 'granted') {
            var opt = { body: (t.sub ? t.sub + ': ' : '') + nameOf(t) + ' \u00b7 ' + tm, tag: 'arjuna-alarm', requireInteraction: true, vibrate: [300, 150, 300, 150, 600], icon: 'icon-192.png', badge: 'icon-192.png' };
            var reg = navigator.serviceWorker && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration() : Promise.resolve(null);
            reg.then(function (r) { if (r) r.showNotification('Arjuna reminder', opt); else new Notification('Arjuna reminder', opt); }).catch(function () {});
        }
    }

    var fired = {}; try { fired = JSON.parse(localStorage.getItem(FIRED) || '{}'); } catch (e) {}
    function check() {
        var c = cfg(); if (!c.on || document.getElementById('alarmOverlay')) return;
        var now = Date.now();
        Object.keys(fired).forEach(function (k) { if (now - fired[k] > 2 * 864e5) delete fired[k]; });
        tasks().forEach(function (t) {
            if (done(t) || document.getElementById('alarmOverlay')) return;
            var s = when(t); if (!s) return;
            var lead = t.rem === 0 ? null : (t.rem > 0 ? t.rem : c.lead); if (lead == null) return;
            var start = s.getTime(), key = t.id + '|' + lead, sn = snooze[t.id];
            if (sn) { if (now >= sn && now < start + 30 * 60000) { delete snooze[t.id]; ring(t, s); } return; }
            if (!fired[key] && now >= start - lead * 60000 && now < start + 15 * 60000) {
                fired[key] = now; try { localStorage.setItem(FIRED, JSON.stringify(fired)); } catch (e) {}
                ring(t, s);
            }
        });
    }

    /* ---- calendar file: alarms that work even when the app is closed ---- */
    function ics() {
        var c = cfg(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
        var f = function (d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; };
        var stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z', n = 0;
        var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Arjuna JEE//Alarm//EN', 'CALSCALE:GREGORIAN'];
        tasks().forEach(function (t) {
            if (done(t)) return; var s = when(t), e = when(t, 'end'); if (!s || s < Date.now() - 36e5) return;
            if (!e || e <= s) e = new Date(s.getTime() + 36e5);
            var nm = ((t.sub ? t.sub + ': ' : '') + nameOf(t)).replace(/[,;\\\r\n]/g, ' ');
            L.push('BEGIN:VEVENT', 'UID:arjuna-' + t.id + '@arjuna', 'DTSTAMP:' + stamp, 'DTSTART:' + f(s), 'DTEND:' + f(e), 'SUMMARY:' + nm,
                'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Lecture shuru hone wala hai', 'TRIGGER:-PT' + c.lead + 'M', 'END:VALARM', 'END:VEVENT'); n++;
        });
        L.push('END:VCALENDAR'); if (!n) return 0;
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar' }));
        a.download = 'arjuna-lectures.ics'; document.body.appendChild(a); a.click(); a.remove(); return n;
    }

    /* ---- settings card ---- */
    function addCard() {
        var v = document.getElementById('view-settings'); if (!v || document.getElementById('alarmCard')) return;
        var c = cfg(), card = document.createElement('div'); card.id = 'alarmCard'; card.className = 'hud-card';
        card.innerHTML = '<div class="card-header-sm">Lecture alarm</div>' +
            '<label class="al-set"><span>Alarm on rakho</span><input type="checkbox" id="alOn"></label>' +
            '<label class="al-set"><span>Kab bajna chahiye</span><select id="alLead"><option value="0">Lecture ke time pe</option><option value="5">5 minute pehle</option><option value="10">10 minute pehle</option><option value="15">15 minute pehle</option></select></label>' +
            '<button class="al-btn" id="alPerm" type="button">Notification allow karo</button>' +
            '<button class="al-btn" id="alTest" type="button">Alarm test karo</button>' +
            '<button class="al-btn" id="alIcs" type="button">Phone calendar me alarm daalo</button>' +
            '<div class="al-note" id="alNote"></div>';
        v.appendChild(card);
        var on = card.querySelector('#alOn'), lead = card.querySelector('#alLead'), note = card.querySelector('#alNote');
        on.checked = c.on; lead.value = String(c.lead);
        function msg(t) { note.textContent = t; }
        function perm() { return !('Notification' in window) ? 'Is browser me notification nahi hai.' : (Notification.permission === 'granted' ? 'Notification allowed hai.' : (Notification.permission === 'denied' ? 'Notification block hai. Browser settings se allow karo.' : 'Notification abhi allow nahi hai.')); }
        msg(perm() + ' App khula ho tab alarm bajta hai. App band ho to "Phone calendar me alarm daalo" dabao, phir phone ka calendar alarm bajayega.');
        on.onchange = function () { var x = cfg(); x.on = on.checked; save(x); };
        lead.onchange = function () { var x = cfg(); x.lead = +lead.value; save(x); };
        card.querySelector('#alPerm').onclick = function () { unlock(); if ('Notification' in window) Notification.requestPermission().then(function () { msg(perm()); }); else msg(perm()); };
        card.querySelector('#alTest').onclick = function () { unlock(); ring({ id: 'test', sub: 'TEST', chap: 'Alarm kaam kar raha hai' }, new Date(Date.now() + 60000)); };
        card.querySelector('#alIcs').onclick = function () { var n = ics(); msg(n ? n + ' lecture calendar file me hain. Download hui file kholo aur calendar me add karo.' : 'Time wale koi aane wale lecture nahi mile. Aaj ka Plan me start time ke saath lecture add karo.'); };
    }

    window.arjunaAlarm = { check: check, ics: ics };
    window.addEventListener('DOMContentLoaded', function () { addCard(); check(); setInterval(check, 15000); });
})();
