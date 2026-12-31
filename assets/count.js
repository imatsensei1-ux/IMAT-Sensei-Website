/* IMAT Sensei: counts how many visitors take each step (video, test, report, WhatsApp).
   No names, no emails: only a random number that changes every day. Only the owner sees the totals. */
(function () {
  var H = 'https://qslsmkwjtwvjjaeclahy.supabase.co/rest/v1/rpc/site_step', KEY = 'sb_publishable_OVo46Bfj1_WYxkGcQz0ALA_-WpL5PIC';
  var real = /^(www\.)?imatsensei\.com$/.test(location.hostname), off = !real && !window.__countTest, done = {};
  try { if (localStorage.getItem('isOwner') === '1') off = true; } catch (e) {}
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) off = true;
  function id() {
    var d = new Date().toDateString(), v = null; try { v = JSON.parse(localStorage.getItem('isDay') || 'null'); } catch (e) {}
    if (!v || v.d !== d) { v = { d: d, i: window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); }) }; try { localStorage.setItem('isDay', JSON.stringify(v)); } catch (e) {} }
    return v.i;
  }
  window.ISStep = function (s) {
    if (off || done[s]) return; done[s] = 1;
    try { fetch(H, { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ s: s, v: id() }) }).catch(function () {}); } catch (e) {}
  };
  var p = location.pathname.replace(/index\.html$/, '');
  if (p === '/') ISStep('home'); else if (/^\/diagnostic\/$/.test(p)) { if (location.hash.length < 3) ISStep('dx'); } else if (/^\/watch\/$/.test(p)) ISStep('watch');
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return; var h = a.href;
    if (/wa\.me|whatsapp\.com/.test(h)) ISStep('wa'); else if (/whop\.com|gumroad\.com/.test(h)) ISStep('buy');
    if (a.hasAttribute('data-next-dx')) ISStep('next');
  }, true);
  document.addEventListener('submit', function (e) { if (/whop\.com/.test(e.target.action || '')) ISStep('buy'); }, true);
})();
