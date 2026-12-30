/* After sign-up: Yousaf's longer video, which ends with the student stories, and one clear next step (WhatsApp). Used in the diagnostic report, the roadmap and the free book thank-you. */
(function () {
  var dir = (document.currentScript && document.currentScript.src || '').replace(/stories\.js.*$/, '') + 'video/', base = dir + 'after-sign-up.';
  var css = '.sst{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:28px;align-items:center;margin-top:22px;padding:24px;border-radius:24px;background:var(--card,#fff);border:1px solid var(--line,#dfe6f3);text-align:left}' +
    '.sst .sv{position:relative;border-radius:16px;overflow:hidden;aspect-ratio:16/9;background:#eef3fb}.sst video{width:100%;height:100%;display:block}' +
    '.sst .sgo{font-family:inherit;position:absolute;inset:0;width:100%;border:0;background:none;cursor:pointer;display:flex;align-items:flex-end;padding:16px}.sst .sgo span{display:inline-flex;align-items:center;gap:10px;background:#2457f5;color:#fff;border-radius:999px;padding:11px 20px 11px 16px;font-weight:700;font-size:1rem;box-shadow:0 8px 24px -8px #0b1d3a99}.sst .sgo:hover span{background:#1743cf}.sst .sgo:focus-visible{outline:3px solid #2457f5;outline-offset:-5px;border-radius:16px}.sst .sgo svg{width:18px;height:18px;fill:#fff}' +
    '.sst h2{margin:0 0 8px;font-size:1.45rem}.sst p{margin:0 0 16px}.sst .src{font-size:.86rem;margin:14px 0 0;opacity:.75}' +
    '.sst.nov{grid-template-columns:1fr;max-width:none}.yr{border:0;padding:0;margin:0 0 16px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.yr legend{float:left;width:100%;font-weight:700;margin-bottom:8px}.yr label{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid var(--line,#cfd9ee);border-radius:999px;cursor:pointer;gap:8px}.yr input{accent-color:#2457f5;width:18px;height:18px;margin:0}.yr label:has(:checked){border-color:#2457f5;font-weight:700}' +
    '.vst{max-width:860px;margin:0 auto;text-align:center}.vst h2{text-wrap:balance;margin:0 0 8px;font-size:clamp(1.45rem,3.2vw,2rem)}.vst>p{margin:0 auto 18px;max-width:56ch;text-wrap:balance}.vst .sv{position:relative;width:min(100%,max(520px,calc((100svh - 440px)*1.777)));margin:0 auto;border-radius:20px;overflow:hidden;aspect-ratio:16/9;background:#0b1d3a;box-shadow:0 24px 60px -30px #0b1d3a}.vst video{width:100%;height:100%;display:block}.vst .sgo{position:absolute;inset:0;width:100%;border:0;background:linear-gradient(#0b1d3a00 45%,#0b1d3a99);cursor:pointer;display:flex;align-items:flex-end;justify-content:center;padding:0 12px 7%;font-family:inherit}.vst .sgo span{display:inline-flex;align-items:center;gap:12px;background:#2457f5;color:#fff;border-radius:999px;padding:16px 28px 16px 22px;font-weight:700;font-size:1.12rem;box-shadow:0 12px 34px -8px #0b1d3a}.vst .sgo:hover span{background:#1743cf}.vst .sgo svg{width:24px;height:24px;fill:#fff}.vst .sgo:focus-visible{outline:4px solid #e9b949;outline-offset:-6px;border-radius:20px}.vst .go{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:20px 0 0;min-height:52px;align-items:center}.vst .src{font-size:.86rem;opacity:.75;margin:16px auto 0}.vst .later{background:none;border:0;color:var(--mute,#53617d);font:inherit;font-weight:400;text-decoration:underline;cursor:pointer;min-height:44px;padding:0 12px;opacity:.85}.vst fieldset{justify-content:center;margin:18px 0 0}' +
    '@media (max-width:819px){.sst{grid-template-columns:1fr;padding:16px;gap:18px}}.sst.one{grid-template-columns:1fr}@media print{.sst{display:none}}';
  function html(o) {
    var yr = o.year ? '<fieldset class="yr"><legend>I plan to sit the IMAT in</legend><label><input type="radio" name="yr' + (o.novid ? 'n' : 'v') + '" value="2027" checked>2027</label><label><input type="radio" name="yr' + (o.novid ? 'n' : 'v') + '" value="2028">2028</label></fieldset>' : '';
    if (o.novid) return '<section class="sst nov"><div><h2>' + o.title + '</h2><p>' + o.text + '</p>' + yr + '<a class="btn" data-wa href="' + o.href + '" target="_blank" rel="noopener">' + o.cta + '</a></div></section>';
    return '<section class="sst' + (o.one ? ' one' : '') + '"><div class="sv"><video preload="none" playsinline poster="' + base + 'webp"><source src="' + base + 'mp4" type="video/mp4"><track kind="captions" src="' + base + 'en.vtt" srclang="en" label="English"></video>' +
      '<button type="button" class="sgo" aria-label="Play the video from Yousaf, 5 minutes"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>Watch, 5 minutes</span></button></div>' +
      '<div><h2>' + o.title + '</h2><p>' + o.text + '</p>' + yr + '<a class="btn" data-wa href="' + o.href + '" target="_blank" rel="noopener">' + o.cta + '</a><p class="src">Yousaf explains the four steps, then four students talk about their preparation. Bilal studied one-to-one. Results differ from student to student.</p></div></section>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.sst .sgo'); if (!b) return;
    var v = b.parentNode.querySelector('video'); b.remove(); v.controls = true; v.focus(); var p = v.play(); if (p) p.catch(function () {}); window.ISStep && ISStep('v2');
  });
  /* The exam year the student picks goes into the ready WhatsApp message. */
  document.addEventListener('change', function (e) {
    if (!/^yr[nv]$/.test(e.target.name || '')) return; var a = e.target.closest('.sst').querySelector('[data-wa]');
    a.href = a.href.replace(/(sit%20the%20IMAT%20in%20)\d{4}/, '$1' + e.target.value);
  });
  /* One step of the path: the video comes first, the next step sits under it. Nobody is locked out: "skip" always works.
     o = {video, secs, play, title, text, note, go, skip, wa:{href,cta}, key, onGo} */
  function step(el, o) {
    style(); var f = dir + o.video + '.';
    el.innerHTML = '<div class="vst"><h2 tabindex="-1">' + o.title + '</h2><p>' + o.text + '</p><div class="sv"><video preload="none" playsinline poster="' + f + 'webp"><source src="' + f + 'mp4" type="video/mp4"><track kind="captions" src="' + f + 'en.vtt" srclang="en" label="English"></video>' +
      '<button type="button" class="sgo" aria-label="' + o.play + '"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>' + o.play + '</span></button></div>' +
      '<div class="go"><button type="button" class="later" data-next>' + o.skip + '</button></div><p class="src">' + o.note + '</p></div>';
    var v = el.querySelector('video'), go = el.querySelector('.go');
    function ready() {
      if (go.querySelector('.btn')) return; try { sessionStorage.setItem(o.key, '1'); } catch (e) {}
      go.innerHTML = '<button type="button" class="btn" data-next>' + o.go + '</button>' + (o.wa ? '<a class="btn ghost" href="' + o.wa.href + '" target="_blank" rel="noopener">' + o.wa.cta + '</a>' : '');
    }
    el.querySelector('.sgo').onclick = function () { this.remove(); v.controls = true; v.focus(); var p = v.play(); if (p) p.catch(function () {}); };
    v.addEventListener('play', function () { ready(); window.ISStep && ISStep(o.key === 'isV1' ? 'v1' : 'v2'); }); v.addEventListener('ended', function () { window.ISStep && ISStep(o.key === 'isV1' ? 'v1_end' : 'v2_end'); if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); var b = go.querySelector('.btn'); if (b) b.focus(); });
    go.onclick = function (e) { if (e.target.closest('[data-next]')) { v.pause(); o.onGo(); } };
  }
  function seen(k) { try { return sessionStorage.getItem(k) === '1'; } catch (e) { return false; } }
  function style() { if (document.getElementById('sst-css')) return; var s = document.createElement('style'); s.id = 'sst-css'; s.textContent = css; document.head.appendChild(s); }
  window.ISStories = { step: step, seen: seen, html: function (o) { style(); return html(o); }, wa: function (t) { return 'https://wa.me/923710790790?text=' + encodeURIComponent(t); } };
})();
