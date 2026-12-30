/* After sign-up: Yousaf's longer video, which ends with the student stories, and one clear next step (WhatsApp). Used in the diagnostic report, the roadmap and the free book thank-you. */
(function () {
  var base = (document.currentScript && document.currentScript.src || '').replace(/stories\.js.*$/, '') + 'video/after-sign-up.';
  var css = '.sst{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:28px;align-items:center;margin-top:22px;padding:24px;border-radius:24px;background:var(--card,#fff);border:1px solid var(--line,#dfe6f3);text-align:left}' +
    '.sst .sv{position:relative;border-radius:16px;overflow:hidden;aspect-ratio:16/9;background:#eef3fb}.sst video{width:100%;height:100%;display:block}' +
    '.sst .sgo{position:absolute;inset:0;width:100%;border:0;background:none;cursor:pointer;display:flex;align-items:flex-end;padding:16px}.sst .sgo span{display:inline-flex;align-items:center;gap:10px;background:#2457f5;color:#fff;border-radius:999px;padding:11px 20px 11px 16px;font-weight:700;font-size:1rem;box-shadow:0 8px 24px -8px #0b1d3a99}.sst .sgo:hover span{background:#1743cf}.sst .sgo:focus-visible{outline:3px solid #2457f5;outline-offset:-5px;border-radius:16px}.sst .sgo svg{width:18px;height:18px;fill:#fff}' +
    '.sst h2{margin:0 0 8px;font-size:1.45rem}.sst p{margin:0 0 16px}.sst .src{font-size:.86rem;margin:14px 0 0;opacity:.75}' +
    '@media (max-width:819px){.sst{grid-template-columns:1fr;padding:16px;gap:18px}}.sst.one{grid-template-columns:1fr}@media print{.sst{display:none}}';
  function html(o) {
    return '<section class="sst' + (o.one ? ' one' : '') + '"><div class="sv"><video preload="none" playsinline poster="' + base + 'webp"><source src="' + base + 'mp4" type="video/mp4"><track kind="captions" src="' + base + 'en.vtt" srclang="en" label="English"></video>' +
      '<button type="button" class="sgo" aria-label="Play the video from Yousaf, 5 minutes"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>Watch, 5 minutes</span></button></div>' +
      '<div><h2>' + o.title + '</h2><p>' + o.text + '</p><a class="btn" href="' + o.href + '" target="_blank" rel="noopener">' + o.cta + '</a><p class="src">Yousaf explains the four steps, then four students talk about their preparation. Bilal studied one-to-one. Results differ from student to student.</p></div></section>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.sst .sgo'); if (!b) return;
    var v = b.parentNode.querySelector('video'); b.remove(); v.controls = true; v.focus(); var p = v.play(); if (p) p.catch(function () {});
  });
  function style() { if (document.getElementById('sst-css')) return; var s = document.createElement('style'); s.id = 'sst-css'; s.textContent = css; document.head.appendChild(s); }
  window.ISStories = { html: function (o) { style(); return html(o); }, wa: function (t) { return 'https://wa.me/923710790790?text=' + encodeURIComponent(t); } };
})();
