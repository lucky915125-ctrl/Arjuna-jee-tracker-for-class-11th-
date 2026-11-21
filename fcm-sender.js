/* Arjuna Message-Style Task Reminder: 10 mins before & exact time */
(function () {
    window.__arjunaMsgReminders = true; // alarm.js ab alag notification nahi bhejega
    const CHECK_INTERVAL_MS = 20000; // Har 20 sec mein check karega
    const SENT_KEY = 'arjuna_sent_task_reminders_v1';

    function getSentMap() {
        try {
            return JSON.parse(localStorage.getItem(SENT_KEY) || '{}') || {};
        } catch (e) {
            return {};
        }
    }

    function markSent(key) {
        const map = getSentMap();
        map[key] = Date.now();
        const cutoff = Date.now() - (2 * 24 * 60 * 60 * 1000);
        Object.keys(map).forEach((k) => {
            if (map[k] < cutoff) delete map[k];
        });
        try {
            localStorage.setItem(SENT_KEY, JSON.stringify(map));
        } catch (e) {}
    }

    function requestNotificationPermissionOnce() {
        if (!('Notification' in window)) return;
        if (Notification.permission === 'default') {
            Notification.requestPermission().catch(() => {});
        }
    }

    function buildMessageCopy(stage, task) {
        const titleText = task.title || task.name || task.text || 'Study Task';
        const subj = task.subject || task.sub ? ` [${task.subject || task.sub}]` : '';
        const timeLabel = task.time ? ` (${task.time})` : '';

        if (stage === '10m') {
            return {
                title: `Arjuna Coach${subj}`,
                body: `10 min baad "${titleText}"${timeLabel} shuru hone wala hai. Sab set kar lo!`
            };
        }

        return {
            title: `Arjuna Coach${subj}`,
            body: `Time ho gaya! "${titleText}"${timeLabel} abhi start karo.`
        };
    }

    function deliverMessageNotification(title, body, tag) {
        if (!('Notification' in window) || Notification.permission !== 'granted') return;

        const opts = {
            body: body,
            icon: './icon-192.png',
            badge: './icon-192.png',
            tag: tag,
            renotify: true,
            data: { url: './?go=todo' }
        };

        if ('serviceWorker' in navigator && navigator.serviceWorker.ready) {
            navigator.serviceWorker.ready.then((reg) => {
                if (reg && typeof reg.showNotification === 'function') {
                    reg.showNotification(title, opts);
                    return;
                }
                new Notification(title, opts);
            }).catch(() => {
                try {
                    new Notification(title, opts);
                } catch (e) {}
            });
        } else {
            try {
                new Notification(title, opts);
            } catch (e) {}
        }
    }

    function parseTaskDateTime(task) {
        if (!task || !task.time) return null;
        const timeStr = String(task.time).split(/\s*[-\u2013]\s*/)[0].trim();
        const match = timeStr.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
        if (!match) return null;

        let hours = parseInt(match[1], 10);
        const minutes = parseInt(match[2], 10);
        const meridiem = (match[3] || '').toUpperCase();

        if (meridiem === 'PM' && hours < 12) hours += 12;
        if (meridiem === 'AM' && hours === 12) hours = 0;

        const now = new Date();
        let year = now.getFullYear();
        let month = now.getMonth();
        let day = now.getDate();

        if (task.date) {
            const parts = String(task.date).trim().split('-');
            if (parts.length === 3) {
                year = parseInt(parts[0], 10) || year;
                month = (parseInt(parts[1], 10) || (month + 1)) - 1;
                day = parseInt(parts[2], 10) || day;
            }
        }

        const target = new Date(year, month, day, hours, minutes, 0, 0);
        return isNaN(target.getTime()) ? null : target;
    }

    function readAllTasks() {
        const keys = ['arjunaHUD_tasks', 'arjuna_tasks', 'tasks'];
        for (let i = 0; i < keys.length; i++) {
            try {
                const raw = JSON.parse(localStorage.getItem(keys[i]) || 'null');
                if (Array.isArray(raw)) return raw;
            } catch (e) {}
        }
        return [];
    }

    function checkDueReminders() {
        if (!('Notification' in window) || Notification.permission !== 'granted') return;

        const nowMs = Date.now();
        const sentMap = getSentMap();
        const tasks = readAllTasks();

        tasks.forEach((task, idx) => {
            if (!task || task.completed || task.done || (task.ldn && task.ldn.l && task.ldn.d && task.ldn.n)) return;
            const targetDate = parseTaskDateTime(task);
            if (!targetDate) return;

            const titleText = task.title || task.name || task.text || 'Study Task';
            const taskId = task.id || (titleText + '_' + targetDate.getTime() + '_' + idx);
            const tenMinBeforeMs = targetDate.getTime() - (10 * 60 * 1000);
            const exactMs = targetDate.getTime();

            const key10m = taskId + '_10m';
            if (!sentMap[key10m] && nowMs >= tenMinBeforeMs && nowMs <= tenMinBeforeMs + 90000) {
                markSent(key10m);
                const msg10m = buildMessageCopy('10m', task);
                deliverMessageNotification(msg10m.title, msg10m.body, key10m);
            }

            const keyExact = taskId + '_exact';
            if (!sentMap[keyExact] && nowMs >= exactMs && nowMs <= exactMs + 90000) {
                markSent(keyExact);
                const msgExact = buildMessageCopy('exact', task);
                deliverMessageNotification(msgExact.title, msgExact.body, keyExact);
            }
        });
    }

    document.addEventListener('click', requestNotificationPermissionOnce, { once: true });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            checkDueReminders();
            setInterval(checkDueReminders, CHECK_INTERVAL_MS);
        });
    } else {
        checkDueReminders();
        setInterval(checkDueReminders, CHECK_INTERVAL_MS);
    }
})();
