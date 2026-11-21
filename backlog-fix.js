/* Backlog summary ke 2 rows (6 boxes) ko barabar size dene ke liye tag karta hai. Polling nahi: sirf jab summary badalti hai. */
(function () {
    function tag() {
        var box = document.getElementById('backlogSummaryContainer'); if (!box) return;
        box.querySelectorAll('div').forEach(function (el) {
            if (el.children.length !== 3) return;
            var t = (el.textContent || '').toUpperCase();
            if ((t.indexOf('PHYSICS') > -1 && t.indexOf('CHEMISTRY') > -1 && t.indexOf('MATHS') > -1) || (t.indexOf('LEC PENDING') > -1 && t.indexOf('NOTES PENDING') > -1)) el.classList.add('backlog-6-grid');
        });
    }
    function start() {
        tag();
        var box = document.getElementById('backlogSummaryContainer');
        if (box) new MutationObserver(tag).observe(box, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
