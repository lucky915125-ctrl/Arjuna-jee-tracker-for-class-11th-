/* Arjuna service worker: offline shell + Firebase push + notification click handling */
try {
    importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
    importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
} catch (err) {
    // Offline or CDN blocked: app shell caching will still run
}

const CACHE = 'arjuna-v26-planner';
const ASSETS = [
    './', 'index.html', 'app.js', 'login.js', 'fcm-sender.js', 'push-register.js', 'bg3d.js', 'home.js', 'intro.js', 'alarm.js', 'focus.js', 'mascots.js', 'widgets.js', 'backlog-fix.js',
    'style.css','arjuna-theme.css','ui2.css','ui2-dhanush.css','ui2-aurora.css','ui2.js','saathi.css','saathi.js','sync.js','leaderboard.js','saathi-voice.js','perf.js','voice-assistant.js','leaderboard.js','formula-intro.js','ai-phy.svg','ai-chem.svg','ai-math.svg','arjuna-ai.svg','arjuna-ai-fab.svg','logo.svg','arjuna-ai.png', 'anime.css', 'backlog-fix.css', 'manifest.json', 'icon-192.png', 'icon-512.png'
];

let messaging = null;
if (typeof firebase !== 'undefined' && firebase.apps) {
    try {
        if (!firebase.apps.length) {
            firebase.initializeApp({
                apiKey: 'AIzaSyBuNF4hTPo43vMpT6NdQiH_-Zq4LsPZbeg',
                authDomain: 'arjuna-jee-tracker.firebaseapp.com',
                projectId: 'arjuna-jee-tracker',
                storageBucket: 'arjuna-jee-tracker.firebasestorage.app',
                messagingSenderId: '712514404112',
                appId: '1:712514404112:web:da303495d2bfc9164faf95'
            });
        }
        if (typeof firebase.messaging === 'function') {
            messaging = firebase.messaging();
            messaging.onBackgroundMessage((payload) => {
                const data = payload && payload.data ? payload.data : {};
                const notif = payload && payload.notification ? payload.notification : {};
                const rawTitle = notif.title || data.title || 'Arjuna JEE Reminder';
                const rawBody = notif.body || data.body || 'Apna study target aur backlog check karein.';
                const txt = (data.type || '') + ' ' + rawTitle + ' ' + rawBody;
                const kind = /backlog/i.test(txt) ? 'backlog' : (/lecture|class|\blec\b/i.test(txt) ? 'lecture' : '');
                const title = kind ? (kind === 'backlog' ? 'Backlog ka time!' : 'Class ka time!') : rawTitle;
                const body = kind ? (kind === 'backlog' ? 'Jaldi karo! Backlog clear karo. JEE ki padhai me mehnat karni padti hai.' : 'Jaldi karo! Aaj class hai. JEE aspirant ko mehnat karni padti hai.') : rawBody;
                const options = {
                    body: body,
                    icon: notif.icon || data.icon || './icon-192.png',
                    badge: './icon-192.png',
                    tag: data.tag || title,
                    renotify: true,
                    data: Object.assign({}, data, { url: data.url || './?go=todo', kind: kind })
                };
                if (kind) {
                    options.requireInteraction = true;
                    options.vibrate = [600, 300, 600, 300, 600, 300, 600];
                    options.actions = [{ action: 'attend', title: 'I am attending' }];
                    options.data.url = './?go=todo&alarm=' + kind;
                }
                return self.registration.showNotification(title, options);
            });
        }
    } catch (e) {
        // Ignore Firebase SW init error in restricted environments
    }
}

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
