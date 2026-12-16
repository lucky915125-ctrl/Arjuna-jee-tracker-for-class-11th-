/* Arjuna service worker: offline shell + Firebase push + notification click handling */
const CACHE = 'arjuna-v39-ai-badge';
const ASSETS = [
    './', 'index.html', 'notif-center.js', 'ai-guard.js', 'ai-badge.js', 'ai-badge.css', 'ai-image.css', 'lecture-alerts.js', 'notif-center.css', 'progress-fix.js', 'arjuna-features.js', 'arjuna-features.css', 'focus-lock.js', 'focus-lock.css', 'doubt-scanner.js', 'doubt-scanner.css', 'weekly-exam.js', 'weekly-exam.css', 'qbank.js', 'qbank.css', 'galti-pakdo.js', 'timer-fix.js', 'fixes.css', 'app.js', 'login.js', 'supabase-push.js', 'bg3d.js', 'home.js', 'intro.js', 'alarm.js', 'focus.js', 'mascots.js', 'widgets.js', 'backlog-fix.js',
    'style.css','arjuna-theme.css','ui2.css','ui2-dhanush.css','ui2-aurora.css','ui2.js','saathi.css','saathi.js','sync.js','leaderboard.js','saathi-voice.js','perf.js','voice-assistant.js','leaderboard.js','formula-intro.js','ai-phy.svg','ai-chem.svg','ai-math.svg','arjuna-ai.svg','arjuna-ai-fab.svg','logo.svg','arjuna-ai.png', 'anime.css', 'backlog-fix.css', 'manifest.json', 'icon-192.png', 'icon-512.png'
];

/* Web Push (Supabase Edge Function se) */
function nIdb() { return new Promise(function (ok, no) { var r = indexedDB.open('arjuna_notif', 1); r.onupgradeneeded = function () { r.result.createObjectStore('n', { keyPath: 'id' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
function nSave(title, body) {
    const now = Date.now(), it = { id: now + '-' + Math.random().toString(36).slice(2, 7), ts: now, title: title, body: body, type: 'push', read: false };
    return nIdb().then((db) => new Promise((ok) => { const t = db.transaction('n', 'readwrite'); t.objectStore('n').put(it); t.oncomplete = ok; t.onerror = ok; })).catch(() => {});
}
self.addEventListener('push', (event) => {
    let data = {};
    try { data = event.data ? event.data.json() : {}; } catch (e) { data = { body: event.data ? event.data.text() : '' }; }
    const title = data.title || 'Arjuna JEE';
    event.waitUntil(Promise.all([
        nSave(title, data.body || ''),
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => cs.forEach((c) => c.postMessage({ arjunaNotif: { title: title, body: data.body || '' } }))),
        self.registration.showNotification(title, {
            body: data.body || '',
            icon: './icon-192.png',
            badge: './icon-192.png',
            tag: data.tag || undefined,
            renotify: true,
            data: { url: data.url || './?go=todo' }
        })
    ]));
});

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE)
            .then((c) => Promise.all(
                ASSETS.map((asset) => c.add(asset).catch(() => null))
            ))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// Network first (updates show immediately), cache when offline. Cross-origin (CDN, Firebase) passes through.
self.addEventListener('fetch', (e) => {
    const r = e.request;
    if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
    e.respondWith(
        fetch(r)
            .then((res) => {
                const copy = res.clone();
                caches.open(CACHE).then((c) => c.put(r, copy));
                return res;
            })
            .catch(() => caches.match(r).then((m) => m || caches.match('index.html')))
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    if (event.action === 'attend') { return; }
    const kind = (event.notification && event.notification.data && event.notification.data.kind) || '';
    const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || './?go=todo';
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
            for (let i = 0; i < list.length; i++) {
                const client = list[i];
                if ('focus' in client) {
                    return client.focus().then((c) => { (c || client).postMessage({ type: 'arjuna-go', url: targetUrl, kind: kind }); return c; });
                }
            }
            return clients.openWindow(targetUrl);
        })
    );
});
