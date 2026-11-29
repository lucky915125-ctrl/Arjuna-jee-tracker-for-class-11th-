/* Har 1 minute me 'reminders' check karta hai aur jo time aa gaya uska push bhejta hai (app band ho tab bhi). */
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();
exports.sendReminders = functions.runWith({ timeoutSeconds: 60 }).pubsub.schedule('every 1 minutes').onRun(async () => {
    const db = admin.firestore(), now = Date.now(), snap = await db.collection('reminders').get();
    for (const doc of snap.docs) {
        const r = doc.data(), items = r.items || []; let changed = false, dead = false;
        for (const it of items) {
            if (it.sent || it.at > now || it.at < now - 10 * 60000) continue;
            try {
                await admin.messaging().send({
                    token: r.token,
                    data: { title: String(it.title || 'Arjuna JEE'), body: String(it.body || ''), type: String(it.type || ''), url: String(it.url || './?go=todo'), tag: String(it.id) },
                    webpush: { headers: { Urgency: 'high', TTL: '600' } },
                    android: { priority: 'high' }
                });
            } catch (e) { if (/not-registered|invalid-argument|invalid-registration/.test(String(e.code || ''))) dead = true; }
            it.sent = true; changed = true;
        }
        if (dead) { await doc.ref.delete(); continue; }
        const keep = items.filter(i => i.at > now - 3600000);
        if (changed || keep.length !== items.length) await doc.ref.update({ items: keep });
    }
    return null;
});
