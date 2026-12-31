import { $, $$, esc, num, plural, day, ago, clock, mins, store, auth, mb, lectures, lectureVideo, label, figure, say, sheet, theme, line, bars, fill, inDays, resetPages, peek } from './core.js?v=n31dec';
const root = $('#root'), IMG = '../assets/img/', L = 'ABCDE';
const I = { home: 'M3 11.5 12 4l9 7.5M5.5 10v10h13V10', practice: 'M4 5h11v14H4zM15 8h5v11h-5M7 9h5M7 13h5', mocks: 'M12 21a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 8v5l3 2M9.5 2h5', mistakes: 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 9l6 6M15 9l-6 6', progress: 'M4 20V4M4 20h16M8 16l4-5 3 3 5-7', lectures: 'M3 5h18v14H3zM10 9l5 3-5 3z' };
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const ALL = [['home', 'Home'], ['lectures', 'Lectures'], ['practice', 'Practice'], ['mocks', 'Mocks'], ['mistakes', 'Mistakes'], ['progress', 'Progress']];
let PAGES = ALL; /* set after login: Lectures only for Complete, Elite, Private and staff */
const ORDER = ['Biology', 'Chemistry', 'Physics', 'Mathematics', 'Logical Reasoning', 'Reading Skills', 'General Knowledge'];
const WEIGHT = { Biology: 23, Chemistry: 15, Physics: 7, Mathematics: 6, 'Logical Reasoning': 5, 'Reading Skills': 3, 'General Knowledge': 1 };
const CHAPTERS = ['Chemistry of Life', 'Cell Structure & Organelles', 'Cell Membrane & Transport', 'Enzymes & Biological Reactions', 'Cellular Respiration', 'Photosynthesis', 'Cell Division', 'DNA Replication', 'DNA, RNA & Protein Synthesis', 'Genetics & Inheritance', 'Biotechnology', 'Evolution', 'Viruses & Bacteria', 'Tissues', 'Musculoskeletal System', 'Nervous System', 'Endocrine System', 'Circulation & Gas Exchange', 'Immune System', 'Digestive System', 'Excretory System & Homeostasis', 'Reproductive System',
  'Atomic Structure', 'Periodic Table', 'Chemical Bonds', 'Inorganic Chemistry', 'Reactions & Stoichiometry', 'Ideal Gas Laws', 'Solutions & Concentration', 'Equilibria & Kinetics', 'Acids & Bases', 'Redox Reactions', 'Organic Chemistry', 'Kinematics', "Forces & Newton's Laws", 'Work, Energy & Momentum', 'Fluid Mechanics', 'Thermodynamics', 'Oscillations & Waves', 'Electricity & Magnetism',
  'Sets & Sequences', 'Algebra & Equations', 'Functions & Graphs', 'Exponents & Logarithms', 'Geometry & Trigonometry', 'Probability & Statistics', 'Verbal Reasoning', 'Problem Solving', 'Numerical Patterns', 'Data Interpretation', 'Spatial Reasoning', 'General texts', 'Science texts', 'Arguments'];
const place = c => { const i = CHAPTERS.indexOf(c); return i < 0 ? 999 : i; }, inOrder = c => (c.chapters.sort((a, b) => place(a.c) - place(b.c)), c); /* syllabus order */
const LEVEL = { easy: 'Easy', exam: 'Exam level', hard: 'Hard' };
const MEDIAN = 51.2;
let me = null, home = null, cat = null, P = { subject: 'Biology' };

const ERR = { offline: 'No internet connection. Check it and try again.', invalid_credentials: 'That email and password don’t match. Check them and try again.', email_not_confirmed: 'Confirm your email first. The link is in your inbox.', exam_running: 'You have another exam open. Finish it first.', empty: 'There are no questions for this choice yet.', over_request_rate_limit: 'Too many tries. Wait a minute and try again.', lecture_soon: 'This lecture is not ready yet. Please try again later.', lecture_limit: 'You opened many lectures in a short time. Take a break and try again in an hour.', not_in_program: 'The video lectures are part of Complete, Elite and Private.', too_many: 'You have sent many reports today. Thank you! Try again tomorrow.' };
const oops = e => { if (/^(signed_out|access_|not_open|device)/.test(e.code)) return boot(); say(ERR[e.code] || 'Something went wrong. Try again.', true); };
const busy = async (b, f) => { b.disabled = true; try { return await f(); } catch (e) { oops(e); } finally { b.disabled = false; } };

/* ---------- login and access ---------- */
const gate = inner => { root.innerHTML = `<div class="gate"><div class="l"><a class="brand" href="../"><img src="${IMG}logo.png" alt="">IMAT Sensei</a><div><h1>Train for the IMAT the way it is written now</h1><p>Full mocks, chapter practice and a mistake book, built on the papers since 2023.</p></div><img class="p" src="${IMG}panda-wave.webp" alt=""></div><div class="r">${inner}</div></div>`; };
function login(note = '') {
  gate(`<form id="f"><h1>Log in</h1>${note ? `<p class="mute">${esc(note)}</p>` : ''}<label class="field">Email<input id="em" type="email" autocomplete="username" required value="${esc(store.get('email') || '')}"></label><label class="field">Password<input id="pw" type="password" autocomplete="current-password" required></label><p class="err" id="er" role="alert" hidden></p><button class="btn">Log in</button><button type="button" class="link" id="fg">Forgot your password?</button><p class="small mute new">Used the old mock bank? Your account is the same.</p><button type="button" class="btn o" id="jn">Create an account</button></form>`);
  $('#f').onsubmit = async e => { e.preventDefault(); const b = $('.btn', e.target); b.disabled = true; $('#er').hidden = true; try { store.set('email', $('#em').value.trim()); await auth.signIn($('#em').value.trim(), $('#pw').value); await boot(); } catch (x) { $('#er').textContent = ERR[x.code] || (/credentials/i.test(x.message) ? ERR.invalid_credentials : 'Login didn’t work. Try again in a minute.'); $('#er').hidden = false; b.disabled = false; } };
  $('#fg').onclick = () => pass.ask($('#em').value.trim()); $('#jn').onclick = () => pass.join($('#em').value.trim()); peek();
}
const pass = resetPages({ gate, login: n => login(n), boot: n => { if (n) say(n); boot(); }, page: 'student', min: 8 });
const WALL = {
  none: ['Your account has no access yet', 'Your account is ready. <b>Already paid?</b> We are checking your payment. Your access opens within a few hours, and we email you as soon as it is ready. <b>Paid with a different email?</b> Message us with both, so we can find your payment. Not joined yet? <a href="../#programs">See the programs</a>.'],
  not_open: ['The new mock bank opens soon', 'We’re testing it with a few students first. Your account and your access stay the same.'],
  paused: ['Your access is paused', 'Message us if you think this is a mistake.'], ended: ['Your access has ended', 'Your results are saved. Message us to continue.'],
  locked: ['Your account is locked for a check', 'It loaded a very large number of questions in a short time. Message us and we’ll sort it out.'],
  device: ['This account is already on two devices', 'Each account works on two devices. If you changed your phone or computer, message us and we’ll reset it.']
};
function wall(s) { const [h, t] = WALL[s] || WALL.none, who = auth.user?.email || ''; gate(`<div class="msg"><h1>${h}</h1><p class="mute">${t}</p>${who ? `<p class="small mute">You are logged in as <b>${esc(who)}</b></p>` : ''}<a class="btn" href="https://wa.me/923710790790?text=${encodeURIComponent('Hello, I need help with my mock bank account. My account email is ' + who + (s === 'none' || !WALL[s] ? '. I paid with this email: ' : '. '))}" target="_blank" rel="noopener">Message us on WhatsApp</a><button class="link" id="ag">Check again</button><button class="link" id="so">Log out</button></div>`); $('#ag').onclick = boot; $('#so').onclick = out; }
const out = async () => { await auth.signOut(); login(); };
/* the email they already gave us for the diagnostic or roadmap, so they keep using the same one */
const leadMail = () => { try { return JSON.parse(localStorage.getItem('isLead') || '{}').email || ''; } catch { return ''; } };
async function boot() {
  const reset = auth.resetToken(); if (reset) return pass.choose(reset);
  if (!auth.user) { if (location.hash !== '#join') return login(); history.replaceState(null, '', location.pathname); return pass.join(leadMail()); } /* #join: the thank-you page opens the sign-up form */
  try { me = await mb('me', { label: label() }); } catch (e) { if (e.code === 'signed_out') return login(); root.innerHTML = `<div class="load"><div class="empty"><p>${ERR.offline}</p><p><button class="btn" id="rt">Try again</button></p></div></div>`; $('#rt').onclick = boot; return; }
  if (me.state !== 'active') return wall(me.state);
  PAGES = ALL.filter(p => p[0] !== 'lectures' || me.staff || ['complete', 'elite', 'private'].includes(me.program));
  root.innerHTML = `<div id="app"><div class="topm"><a class="brand" href="#home"><img src="${IMG}logo.png" alt="">IMAT Sensei</a><button data-me>Account</button></div><nav class="side" aria-label="Main"><a class="brand" href="#home"><img src="${IMG}logo.png" alt="">IMAT Sensei</a>${PAGES.map(([k, n]) => `<a class="nav" href="#${k}">${icon(k)}${n}${k === 'mistakes' ? '<span class="badge" id="due" hidden></span>' : ''}</a>`).join('')}<button class="me" data-me><span>${esc(me.name)}</span></button></nav><main id="m"></main></div>`;
  $$('[data-me]').forEach(b => b.onclick = account); route();
}
function account() {
  const d = sheet(`<h2>${esc(me.name)}</h2><p class="mute">${esc(me.email)}</p>${me.ends_on ? `<p class="mute">Access until ${day(me.ends_on, { day: 'numeric', month: 'long', year: 'numeric' })}</p>` : ''}<div class="stack"><div><b>Appearance</b><div class="seg" style="margin-top:8px">${[['', 'Same as device'], ['light', 'Light'], ['dark', 'Dark']].map(([v, n]) => `<button data-t="${v}" aria-pressed="${(theme() || '') === v}">${n}</button>`).join('')}</div></div><form id="np" class="row"><input class="in" style="flex:1 1 200px;width:auto" type="password" minlength="8" autocomplete="new-password" placeholder="New password" aria-label="New password" required><button class="btn o">Change</button></form><div class="row sp">${me.staff ? '<a class="btn o" href="admin/">Admin page</a>' : ''}<button class="btn o" id="so">Log out</button><button class="btn" data-close>Close</button></div></div>`);
  $$('[data-t]', d).forEach(b => b.onclick = () => { theme(b.dataset.t || null); $$('[data-t]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#np', d).onsubmit = async e => { e.preventDefault(); try { await auth.password($('input', e.target).value); say('Password changed'); d.close(); } catch (x) { say(x.message === 'offline' ? ERR.offline : 'That password wasn’t accepted. Try a longer one.', true); } };
  $('#so', d).onclick = () => { d.close(); out(); };
}
let seq = 0;
const get = async (...a) => { const s = seq, r = await mb(...a); if (s !== seq) throw { stale: true }; return r; }; /* a page left behind never draws over the new one */
const setDue = n => { const b = $('#due'); if (b) { b.hidden = !n; b.textContent = n; } };
async function route() {
  if (!me || me.state !== 'active') return; const k = PAGES.some(p => p[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  document.body.classList.remove('noscroll');
  $$('.side a.nav').forEach(a => a.getAttribute('href') === '#' + k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const m = $('#m'); if (!m) return; seq++; m.innerHTML = '<div class="load">Loading…</div>'; try { await ({ home: Home, lectures: Lectures, practice: Practice, mocks: Mocks, mistakes: Mistakes, progress: Progress })[k](m); scrollTo(0, 0); } catch (e) { if (e.stale) return; m.innerHTML = `<div class="empty"><p>${esc(ERR[e.code] || 'This page didn’t load.')}</p><p style="margin-top:14px"><button class="btn" id="rt">Try again</button></p></div>`; $('#rt').onclick = route; if (!ERR[e.code]) oops(e); }
}
addEventListener('hashchange', route);

/* ---------- lectures ---------- */
let subj = null;
async function Lectures(m) {
  const s = seq, r = await lectures(); if (s !== seq) throw { stale: true };
  if (!r.allowed) { m.innerHTML = '<div class="empty"><h1>Lectures</h1><p>The video lectures are part of Complete, Elite and Private.</p></div>'; return; }
  const all = r.items || [], names = ORDER.filter(x => all.some(l => l.s === x)); subj = names.includes(subj) ? subj : names[0];
  const draw = () => {
    const list = all.filter(l => l.s === subj), live = list.filter(l => l.live).length;
    m.innerHTML = `<h1>Lectures</h1><p class="mute">${all.some(l => l.live) ? 'Choose a subject and watch in order.' : 'We are adding the lectures now. They appear here by themselves.'}</p>
      <div class="seg lseg" role="group" aria-label="Subject">${names.map(n => `<button data-s="${n}" aria-pressed="${n === subj}">${n === 'Logical Reasoning' ? 'Logic' : n}</button>`).join('')}</div>
      <p class="mute lcount">${live ? `${live} of ${plural(list.length, 'lecture')} ready` : plural(list.length, 'lecture')}</p>
      <ol class="lec">${list.map((l, i) => `<li class="card${l.live ? '' : ' soon'}"><span class="ln">${l.done ? '✓' : i + 1}</span><span class="lt"><b>${esc(l.t)}</b>${l.m ? `<small>${l.m} min</small>` : ''}</span>${l.live ? `<button class="btn" data-l="${l.id}">Watch</button>` : '<span class="pill">Coming soon</span>'}</li>`).join('')}</ol>`;
    $$('[data-s]', m).forEach(b => b.onclick = () => { subj = b.dataset.s; draw(); });
    $$('[data-l]', m).forEach(b => b.onclick = () => watch(list.find(l => l.id === +b.dataset.l)));
  };
  async function watch(l) {
    const s = seq, live = all.filter(x => x.s === l.s && x.live), next = live[live.indexOf(l) + 1];
    m.innerHTML = `<button class="link lback" id="lb">← All lectures</button><h1 class="vh">${esc(l.t)}</h1>
      <div class="vid" id="vd"><div class="load">Loading the video…</div></div>
      <div class="row vrow"><button class="btn o" id="vf">Full screen</button><button class="btn${l.done ? ' o' : ''}" id="vk"></button>${next ? '<button class="btn o" id="vn">Next lecture</button>' : ''}</div>
      <p class="small mute">This video is for your account only, so your email address is shown on it.</p>`;
    scrollTo(0, 0);
    const box = $('#vd'), k = $('#vk'), mark = () => { k.textContent = l.done ? '✓ Watched' : 'Mark as watched'; k.classList.toggle('o', !!l.done); k.setAttribute('aria-pressed', !!l.done); }; mark();
    const wide = on => { box.classList.toggle('wide', on); document.body.classList.toggle('noscroll', on); };
    $('#lb').onclick = () => { wide(false); draw(); scrollTo(0, 0); };
    if (next) $('#vn').onclick = () => watch(next);
    k.onclick = async () => { k.disabled = true; try { await lectures({ done: l.id, undo: !!l.done }); l.done = !l.done; mark(); } catch (e) { oops(e); } k.disabled = false; };
    /* full screen keeps the email on the video, so it is our own button; iPhones can't do it for a page part, so the box fills the page there */
    $('#vf').onclick = () => { if (box.requestFullscreen) box.requestFullscreen().catch(() => wide(true)); else wide(true); };
    try {
      const r = await lectureVideo(l.id); if (s !== seq || !box.isConnected) return;
      box.innerHTML = `<iframe src="${esc(r.url)}&autoplay=false&disableIosPlayer=true" title="${esc(l.t)}" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"></iframe><span class="vm" aria-hidden="true">${esc(me.email)}</span><button class="vx" aria-label="Close full screen">✕</button>`;
      $('.vx', box).onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); wide(false); };
      const wm = $('.vm', box), move = () => { if (!wm.isConnected) return clearInterval(t); wm.style.left = 4 + Math.random() * 52 + '%'; wm.style.top = 8 + Math.random() * 70 + '%'; }, t = setInterval(move, 15000); move();
    } catch (e) { if (!box.isConnected) return; if (/^(signed_out|access_|device)/.test(e.code)) return boot(); box.innerHTML = `<div class="empty"><p>${esc(ERR[e.code] || 'The video didn’t load.')}</p><p style="margin-top:14px"><button class="btn" id="vr">Try again</button></p></div>`; $('#vr').onclick = () => watch(l); }
  }
  draw();
}

/* ---------- home ---------- */
const subjects = () => ORDER.filter(s => cat.chapters.some(c => c.s === s)).map(s => { const x = cat.chapters.filter(c => c.s === s), t = k => x.reduce((a, c) => a + c[k], 0); return { s, n: t('n'), seen: t('seen'), ok: t('ok') }; });
function plan() {
  const o = (home.open || [])[0]; if (o) return { h: `Continue ${o.title}`, t: o.left ? `${clock(o.left)} left. The clock is still running.` : `${o.done} of ${o.n} done.`, b: 'Continue', go: () => resume(o.id), img: 'panda-point' };
  if (home.due >= 5) return { h: `${plural(home.due, 'mistake')} to win back today`, t: 'Answer each one right on two different days and it leaves your mistake book.', b: 'Start the review', go: () => begin({ kind: 'mistakes', n: 20 }), img: 'panda-think' };
  const played = cat.mocks?.some(m => m.tries), next = cat.mocks?.find(m => !m.tries);
  if (home.total.n >= 150 && next && !played) return { h: `You’re ready for ${next.title}`, t: 'It takes 100 minutes. After it, you’ll see your predicted IMAT score.', b: 'See the mock', go: () => location.hash = 'mocks', img: 'panda-cheer' };
  const weak = cat.chapters.filter(c => c.seen >= 8).map(c => ({ ...c, a: c.ok / c.seen })).filter(c => c.a < .7).sort((a, b) => a.a - b.a)[0];
  if (weak) return { h: `Work on ${weak.c}`, t: `You get ${Math.round(weak.a * 100)}% right here, your lowest chapter. Ten questions will move it.`, b: 'Start 10 questions', go: () => begin({ kind: 'practice', subject: weak.s, chapters: [weak.c], n: 10 }), img: 'panda-book' };
  const f = cat.chapters.filter(c => c.seen < 8).sort((a, b) => WEIGHT[b.s] - WEIGHT[a.s])[0] || cat.chapters[0];
  return { h: home.total.n ? `Next: ${f.c}` : 'Start with ten questions', t: home.total.n ? `A new ${f.s.toLowerCase()} chapter for you.` : `We’ll begin with ${f.c}. You’ll see why each answer is right.`, b: 'Start 10 questions', go: () => begin({ kind: 'practice', subject: f.s, chapters: [f.c], n: 10 }), img: 'panda-wave' };
}
const scale = p => { const lo = Math.max(0, p.mid - p.pm), hi = Math.min(90, p.mid + p.pm); return `<div class="scale"><i class="rng" style="left:${lo / .9}%;width:${(hi - lo) / .9}%"></i><i class="med" style="left:${MEDIAN / .9}%"></i><span class="up" style="left:${MEDIAN / .9}%">Median 2026: ${MEDIAN}</span><span class="dn" style="left:3%">0</span><span class="dn" style="left:97%">90</span></div>`; };
async function Home(m) {
  [home, cat] = await Promise.all([get('home'), get('catalog')]); inOrder(cat); setDue(home.due); const t = plan(), p = home.predict, td = home.today, sb = subjects(), h = new Date().getHours();
  m.innerHTML = `<h1>Good ${h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'}, ${esc(me.name.split(' ')[0])}</h1><p class="lead">${home.streak > 1 ? `${home.streak} days in a row. ` : ''}${td ? `${plural(td.n, 'question')} today, ${Math.round(100 * td.ok / td.n)}% right.` : 'Nothing done yet today.'}</p>
  ${(home.news || []).map(n => `<div class="card" style="margin-bottom:16px;border-color:var(--gold)"><h3>${esc(n.title)}</h3><p class="mute" style="white-space:pre-line">${esc(n.body)}</p></div>`).join('')}
  <section class="hero"><div><h2>${esc(t.h)}</h2><p>${esc(t.t)}</p><button class="btn w" id="go">${t.b}</button></div><img src="${IMG}${t.img}.webp" alt=""></section>
  <div class="two"><section class="card"><h2>Predicted score</h2>${p.need ? `<p class="mute" style="margin-top:8px">Answer ${plural(p.need, 'more question')}, or finish a mock, to see your prediction.</p><div class="bar" style="margin-top:16px"><i style="width:${100 - p.need}%"></i></div>` : `<p class="big" style="margin-top:10px">${Math.max(0, Math.round(p.mid - p.pm))} to ${Math.min(90, Math.round(p.mid + p.pm))}</p>${scale(p)}<p class="small mute">${p.from === 'mocks' ? `From your last ${p.k > 1 ? p.k + ' mocks' : 'mock'}. Each new mock makes the range narrower.` : 'From practice only. Finish a full mock for a better prediction.'}</p>`}</section>
  <section class="card"><h2>Last 14 days</h2>${bars(home.week)}<p class="small mute" style="margin-top:12px">${plural(home.total.n, 'question')} so far, ${mins(home.total.ms)} of practice.</p></section></div>
  <section class="card" style="margin-top:18px"><h2 style="margin-bottom:10px">Your subjects</h2>${sb.map(s => `<div class="subj"><span>${esc(s.s)}</span><div class="bar" role="img" aria-label="${s.seen ? Math.round(100 * s.ok / s.seen) + '% right' : 'not started'}"><i style="width:${s.seen ? 100 * s.ok / s.seen : 0}%"></i></div><b>${s.seen ? Math.round(100 * s.ok / s.seen) + '%' : '–'}</b></div>`).join('')}<p class="small mute" style="margin-top:8px">Share of questions you answered right the last time you saw them.</p></section>`;
  $('#go').onclick = e => busy(e.target, async () => t.go());
}

/* ---------- practice ---------- */
async function Practice(m) {
  cat = inOrder(await get('catalog')); const sb = subjects(); if (!sb.some(s => s.s === P.subject)) P.subject = sb[0].s;
  const draw = () => {
    const s = sb.find(x => x.s === P.subject), list = cat.chapters.filter(c => c.s === P.subject);
    m.innerHTML = `<h1>Practice</h1><p class="lead">${num(cat.chapters.reduce((a, c) => a + c.n, 0))} questions. New ones always come first.</p><div class="tabs">${sb.map(x => `<button data-s="${esc(x.s)}" aria-pressed="${x.s === P.subject}">${esc(x.s)}</button>`).join('')}</div>
    <section class="card"><div class="row sp" style="margin-bottom:12px"><div><h2>${esc(s.s)}</h2><p class="mute small">${num(s.seen)} of ${num(s.n)} questions seen</p></div><button class="btn" id="mix">Mix all chapters</button></div>${list.map((c, i) => `<button class="ch" data-i="${i}"><b>${esc(c.c)}</b><div class="bar"><i style="width:${100 * c.seen / c.n}%"></i></div><span class="mute small nw">${c.seen ? `${Math.round(100 * c.ok / c.seen)}% right` : plural(c.n, 'question')}</span><span class="go">Start</span></button>`).join('')}</section>`;
    $$('[data-s]', m).forEach(b => b.onclick = () => { P.subject = b.dataset.s; draw(); $('[data-s][aria-pressed=true]', m).scrollIntoView({ inline: 'center', block: 'nearest' }); });
    $$('.ch', m).forEach(b => b.onclick = () => setup(P.subject, [list[b.dataset.i]])); $('#mix').onclick = () => setup(P.subject, list);
  }; draw();
}
function setup(subject, list) {
  const one = list.length === 1, o = { level: store.get('level') || '', n: store.get('n') || 10 }, has = k => list.reduce((a, c) => a + (k ? c[k] : c.n), 0);
  const d = sheet(`<h2>${esc(one ? list[0].c : 'All of ' + subject)}</h2><div class="stack"><div><b>Level</b><div class="seg" style="margin-top:8px" id="lv">${[['', 'All'], ...Object.entries(LEVEL)].map(([k, n]) => `<button data-v="${k}" ${has(k) ? '' : 'disabled'}>${n} <span class="mute small">${num(has(k))}</span></button>`).join('')}</div></div><div><b>Questions</b><div class="seg" style="margin-top:8px" id="nn">${[10, 20, 40].map(n => `<button data-v="${n}">${n}</button>`).join('')}</div></div><div class="row" style="justify-content:flex-end"><button class="btn o" data-close>Cancel</button><button class="btn" id="st">Start</button></div></div>`);
  if (!has(o.level)) o.level = ''; const mark = () => { $$('#lv button', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === o.level)); $$('#nn button', d).forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === o.n)); }; mark();
  $('#lv', d).onclick = e => { const b = e.target.closest('button'); if (b) { o.level = b.dataset.v; mark(); } }; $('#nn', d).onclick = e => { const b = e.target.closest('button'); if (b) { o.n = +b.dataset.v; mark(); } };
  $('#st', d).onclick = e => busy(e.target, async () => { store.set('level', o.level); store.set('n', o.n); await begin({ kind: 'practice', subject, n: o.n, ...(o.level ? { level: o.level } : {}), ...(one ? { chapters: [list[0].c] } : {}) }); d.close(); });
}
async function begin(p) { try { const s = await mb('start', p); if (s.locked) return boot(); s.kind === 'mock' || s.kind === 'marathon' ? Exam(s) : Drill(s); } catch (e) { oops(e); } }
async function resume(id) { try { const s = await mb('load', { id }); if (s.status === 'done') return Report(s); s.kind === 'mock' || s.kind === 'marathon' ? Exam(s) : Drill(s); } catch (e) { oops(e); } }
// a full-screen view gets its own step in the browser's history, so the phone's Back button leaves the round instead of the site
const overlay = html => {
  const old = $('.run'), r = document.createElement('div'); if (old) Element.prototype.remove.call(old); if (!history.state?.run) history.pushState({ run: 1 }, '');
  r.className = 'run'; r.innerHTML = html; r.at = location.hash; r.remove = () => { Element.prototype.remove.call(r); if (history.state?.run) history.replaceState(null, ''); }; document.body.append(r); return r;
};
addEventListener('popstate', () => {
  const r = $('.run'); if (!r || history.state?.run) return; history.pushState({ run: 1 }, '', r.at || '#home');
  const d = $$('dialog[open]').pop(); if (d) return d.close(); const b = $('#c', r) || $('#x', r); b ? b.click() : say('Your answers are saved. Press Finish to end, or close the page and come back later.');
});
const wm = () => `<div class="wm" aria-hidden="true">${esc(me.email)}</div>`;
const head = q => `${q.t ? `<div class="passage">${esc(q.t)}</div>` : ''}<p class="stem">${esc(q.q)}</p>${figure(q)}`;
const note = (q, i) => i !== q.k && q.w?.[i] ? `<em class="nt">${esc(q.w[i])}</em>` : ''; /* why this option is wrong */
const optAfter = q => q.o.map((o, i) => `<div class="opt ${i === q.k ? 'right' : i === q.a ? 'wrong' : ''}"><b>${L[i]}</b><span>${esc(o)}${note(q, i)}</span><small>${i === q.k ? 'Right answer' : i === q.a ? 'Your answer' : ''}</small></div>`).join('');

/* one question at a time, with the answer explained straight away */
function Drill(s) {
  let i = s.items.findIndex(q => !q.done), t0 = Date.now(); if (i < 0) i = s.items.length - 1;
  const r = overlay('<header></header><div class="body"></div><footer></footer>'), H = $('header', r), B = $('.body', r), F = $('footer', r);
  const close = () => { removeEventListener('keydown', key); r.remove(); route(); };
  const dots = () => `<button class="btn o sm" id="x">Stop</button><div class="dots" role="img" aria-label="Question ${i + 1} of ${s.items.length}">${s.items.map((q, j) => `<i class="${q.done ? q.a == null ? 'b' : q.a === q.k ? 'g' : 'r' : j === i ? 'c' : ''}"></i>`).join('')}</div><span class="small mute nw">${i + 1} of ${s.items.length}</span>`;
  function draw() {
    const q = s.items[i]; H.innerHTML = dots(); $('#x', H).onclick = stop;
    B.innerHTML = `<div class="q">${wm()}<p class="small mute">${esc(q.s)} · ${esc(q.c)} · ${LEVEL[q.l]}</p>${head(q)}<div id="os">${q.done ? optAfter(q) : q.o.map((o, j) => `<button class="opt" data-o="${j}"><b>${L[j]}</b><span>${esc(o)}</span></button>`).join('')}</div>${q.done ? `<div class="why ${q.a === q.k ? 'g' : 'r'}"><b class="h">${q.a == null ? 'Skipped. The answer is ' + L[q.k] : q.a === q.k ? 'Right' : 'Not this one. The answer is ' + L[q.k]}</b><p>${esc(q.x)}</p>${q.st ? `<p class="small mute" style="margin-top:8px">${Math.round(100 * q.st.ok / q.st.n)}% of students got this right.</p>` : ''}</div>` : ''}<p style="margin-top:16px"><button class="link small" id="rp">Report a problem with this question</button></p></div>`;
    F.innerHTML = q.done ? `<span class="mute small">${q.a !== q.k && q.a != null ? 'Added to your mistake book' : ''}</span><button class="btn" id="nx">${i === s.items.length - 1 ? 'See the result' : 'Next question'}</button>` : '<button class="btn o" id="sk">Skip</button><span class="mute small">Choose an answer</span>';
    $$('[data-o]', B).forEach(b => b.onclick = () => pick(+b.dataset.o)); if ($('#sk', F)) $('#sk', F).onclick = () => pick(null); if ($('#nx', F)) { $('#nx', F).onclick = next; $('#nx', F).focus({ preventScroll: true }); } $('#rp', B).onclick = () => reportQ(q);
  }
  let wait = false;
  async function pick(a) { const q = s.items[i]; if (wait || q.done) return; wait = true; $$('.opt', B).forEach(b => b.disabled = true); if (a != null) $$('.opt', B)[a].classList.add('sel'); try { const x = await mb('answer', { id: s.id, p: q.p, a, ms: Date.now() - t0 }); Object.assign(q, { a, k: x.k, x: x.x, w: x.w, st: x.st, done: true }); draw(); const w = $('.why', B); if (w && w.getBoundingClientRect().bottom > B.getBoundingClientRect().bottom) w.scrollIntoView({ block: 'end', behavior: 'smooth' }); } catch (e) { $$('.opt', B).forEach(b => { b.disabled = false; b.classList.remove('sel'); }); e.code === 'closed' ? close() : oops(e); } wait = false; }
  function next() { if (i === s.items.length - 1) return end(); i++; t0 = Date.now(); draw(); B.scrollTop = 0; }
  function stop() { if (!s.items.some(q => q.done)) return close(); const d = sheet('<h2>Stop here?</h2><p class="mute">Your answers so far are saved.</p><div class="row" style="margin-top:18px;justify-content:flex-end"><button class="btn o" data-close>Keep going</button><button class="btn" id="y">See the result</button></div>'); $('#y', d).onclick = () => { d.close(); end(); }; }
  async function end() {
    try { const f = await mb('finish', { id: s.id }); const n = f.correct + f.wrong + f.blank, p = Math.round(100 * f.correct / (n || 1)); H.innerHTML = `<span class="t">${esc(f.title)}</span>`; F.innerHTML = '<button class="btn o" id="c">Done</button><button class="btn" id="ag">10 more</button>';
      const bad = f.items.filter(q => q.done && q.a !== q.k);
      B.innerHTML = `<div class="q"><div class="row sp" style="align-items:flex-end;flex-wrap:nowrap"><div><h1>${p >= 80 ? 'Strong round' : p >= 50 ? 'Good work' : 'Now you know what to fix'}</h1><p class="big" style="margin-top:10px">${f.correct} of ${n}</p><p class="mute">${f.wrong} wrong, ${f.blank} skipped. At exam scoring that is ${String(f.score).replace('-', '−')} points.</p></div><img src="${IMG}panda-${p >= 50 ? 'cheer' : 'think'}.webp" alt="" width="120"></div>${bad.length ? `<h2 style="margin:26px 0 6px">Look at these again</h2>${bad.map(q => reviewItem(q)).join('')}` : ''}</div>`;
      wire(B, f.items); $('#c', F).onclick = close; $('#ag', F).onclick = e => busy(e.target, async () => { removeEventListener('keydown', key); const q = s.items[0]; await begin(s.kind === 'mistakes' ? { kind: 'mistakes', n: 20 } : { kind: 'practice', subject: q.s, n: 10, ...(new Set(s.items.map(x => x.c)).size === 1 ? { chapters: [q.c] } : {}) }); });
    } catch (e) { oops(e); }
  }
  const key = e => { if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; const q = s.items[i], j = L.indexOf(e.key.toUpperCase()); if (!q.done && j >= 0 && e.key.length === 1) pick(j); else if (!q.done && /^[1-5]$/.test(e.key)) pick(+e.key - 1); };
  addEventListener('keydown', key); draw();
}
function reportQ(q) {
  const K = { answer: 'The marked answer is wrong', unclear: 'The question is unclear', typo: 'Spelling or symbols', picture: 'The picture has a problem', other: 'Something else' };
  const d = sheet(`<h2>Report a problem</h2><p class="mute">We check every report and fix the question if you’re right.</p><form class="stack"><div class="seg">${Object.entries(K).map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="false">${n}</button>`).join('')}</div><label class="field">What did you notice? (optional)<textarea maxlength="600"></textarea></label><div class="row" style="justify-content:flex-end"><button type="button" class="btn o" data-close>Cancel</button><button class="btn" disabled>Send</button></div></form>`); let k;
  $$('[data-k]', d).forEach(b => b.onclick = () => { k = b.dataset.k; $$('[data-k]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); $('form .btn:not(.o)', d).disabled = false; });
  $('form', d).onsubmit = e => { e.preventDefault(); busy($('form .btn:not(.o)', d), async () => { await mb('report', { q: q.id, kind: k, note: $('textarea', d).value.trim() }); d.close(); say('Thank you. We’ll check it.'); }); };
}

/* ---------- mocks and marathons ---------- */
async function Mocks(m) {
  cat = inOrder(await get('catalog')); home ||= await get('home'); const last = t => (t || []).filter(x => x.status === 'done'), open = t => (t || []).find(x => x.status === 'open');
  const row = (x, kind) => { const d = last(x.tries), o = open(x.tries), b = d.length ? Math.max(...d.map(t => +t.score)) : null; return `<div class="row sp" style="padding:14px 0;border-top:1px solid var(--line);flex-wrap:nowrap"><div><b>${esc(x.title)}</b><p class="mute small">${kind === 'mock' ? '' : esc(x.about) + ' '}${x.n} questions, ${x.minutes} minutes</p>${d.length ? `<button class="link small" data-r="${d.at(-1).id}">Last result: ${d.at(-1).score} of ${kind === 'mock' ? 90 : d.at(-1).max}</button>` : ''}</div><div class="row" style="flex-wrap:nowrap;flex:none">${b != null && d.length > 1 ? `<span class="mute small nw">Best ${b}</span>` : ''}<button class="btn ${o || !d.length ? '' : 'o'} sm" data-g="${kind}:${x.id}">${o ? 'Continue' : d.length ? 'Retake' : 'Start'}</button></div></div>`; };
  const G = {}; (cat.mocks || []).forEach(x => (G[x.level] ||= []).push(x)); const about = { 'Easy but broad': 'Like 2024 and 2026: speed and accuracy decide the score.', Standard: 'Like 2025: more application, balanced topics.', Hard: 'Worst-case papers. A score 10 points lower is normal here.' };
  m.innerHTML = `<h1>Mocks</h1><p class="lead">Full papers in the real exam order. No mock question ever appears in practice, so the score is honest.</p>${Object.entries(G).map(([k, v]) => `<section class="card" style="margin-bottom:18px"><h2>${esc(k)}</h2><p class="mute" style="margin:4px 0 12px">${about[k] || ''}</p>${v.map(x => row(x, 'mock')).join('')}</section>`).join('') || '<div class="card" style="margin-bottom:18px">The first mocks are on their way.</div>'}<section class="card"><h2>Marathons</h2><p class="mute" style="margin:4px 0 12px">Long sets at exam speed, drawn from the practice bank. Questions you haven’t seen come first, so every run is different.</p>${(cat.marathons || []).map(x => row(x, 'marathon')).join('')}</section>`;
  $$('[data-r]', m).forEach(b => b.onclick = () => busy(b, () => resume(b.dataset.r)));
  $$('[data-g]', m).forEach(b => b.onclick = () => { const [kind, id] = b.dataset.g.split(':'), x = (kind === 'mock' ? cat.mocks : cat.marathons).find(z => z.id == id), o = open(x.tries); if (o) return busy(b, () => resume(o.id));
    const d = sheet(`<h2>${esc(x.title)}</h2><div class="stack"><p>${x.n} questions in ${x.minutes} minutes, with no breaks.</p><table class="tbl"><tr><td>Right answer</td><td>+1.5</td></tr><tr><td>Wrong answer</td><td>−0.4</td></tr><tr><td>Blank</td><td>0</td></tr></table><p class="mute">The clock keeps running if you close the page, like in the real exam. Your answers are saved as you go.</p>${last(x.tries).length ? '<p class="mute">You have taken this before. Only your first try counts for the prediction.</p>' : ''}<div class="row" style="justify-content:flex-end"><button class="btn o" data-close>Not now</button><button class="btn" id="st">Start the clock</button></div></div>`);
    $('#st', d).onclick = e => busy(e.target, async () => { await begin({ kind, ref: String(id) }); d.close(); }); });
}
function Exam(s) {
  const N = s.items.length, K = 'exam-' + s.id, bk = store.get(K), end = Date.now() + s.left * 1e3, dirty = new Set(); let i = Math.min(N - 1, s.state?.i ?? bk?.i ?? 0), t0 = Date.now(), over = false, saveT;
  const A = s.items.map(q => q.a ?? null), T = s.items.map(q => q.ms || 0), Fl = new Set(s.state?.f || bk?.f || []);
  bk?.d?.forEach(([p, a, ms]) => { A[p - 1] = a; T[p - 1] = Math.max(T[p - 1], ms); dirty.add(p - 1); });
  const r = overlay(`<header><span class="t">${esc(s.title)}</span><span class="small mute" id="sv" role="status"></span><span class="time" id="tm" role="timer"></span><button class="btn sm" id="fin">Finish</button></header><div class="exam"><div class="body"></div><aside></aside></div><footer><button class="btn o" id="pv">Back</button><button class="btn o grid-btn" id="gr">All questions</button><button class="btn" id="nx">Next</button></footer>`), B = $('.body', r), S = $('aside', r);
  const tick = () => { const l = (end - Date.now()) / 1e3, e = $('#tm', r); if (e) { e.textContent = clock(l); e.classList.toggle('low', l < 300); } if (l <= 0) finish(true); }, iv = setInterval(tick, 500);
  const spend = () => { T[i] += Date.now() - t0; t0 = Date.now(); dirty.add(i); }, local = () => store.set(K, { i, f: [...Fl], d: [...dirty].map(j => [j + 1, A[j], T[j]]) });
  async function save() { clearTimeout(saveT); if (over || !dirty.size) return true; const d = [...dirty]; try { const x = await mb('save', { id: s.id, answers: d.map(j => [j + 1, A[j], T[j]]), state: { i, f: [...Fl] } }); if (x.closed) { finish(true); return true; } d.forEach(j => dirty.delete(j)); local(); $('#sv', r) && ($('#sv', r).textContent = 'Saved'); return true; } catch (e) { $('#sv', r) && ($('#sv', r).textContent = 'Saved on this device'); saveT = setTimeout(save, 6000); return false; } }
  const later = () => { local(); clearTimeout(saveT); saveT = setTimeout(save, 1500); };
  const grid = () => { let h = '', sec; s.items.forEach((q, j) => { if (q.sec !== sec) { if (sec) h += '</div>'; sec = q.sec; h += `<b class="small">${esc(sec)}</b><div class="navg">`; } h += `<button data-j="${j}" class="${A[j] != null ? 'a ' : ''}${j === i ? 'now ' : ''}${Fl.has(j) ? 'f' : ''}" aria-label="Question ${j + 1}${A[j] != null ? ', answered' : ''}${Fl.has(j) ? ', flagged' : ''}">${j + 1}</button>`; }); return h + '</div>'; };
  const wireGrid = e => $$('[data-j]', e).forEach(b => b.onclick = () => { go(+b.dataset.j); e.close?.(); });
  function go(j) { spend(); i = j; draw(); B.scrollTop = 0; later(); }
  function set(a) { A[i] = A[i] === a ? null : a; dirty.add(i); draw(); later(); }
  function flag() { Fl.has(i) ? Fl.delete(i) : Fl.add(i); dirty.add(i); draw(); later(); }
  function draw() {
    const q = s.items[i], first = q.g && s.items.findIndex(z => z.g === q.g), lastG = q.g && s.items.findLastIndex(z => z.g === q.g);
    B.innerHTML = `<div class="q">${wm()}<div class="row sp"><p class="small mute">${esc(q.sec)} · Question ${i + 1} of ${N}</p><button class="link small" id="fl" aria-pressed="${Fl.has(i)}">${Fl.has(i) ? 'Flagged. Remove flag' : 'Flag for later'}</button></div>${q.g && lastG > first ? `<p class="small mute">Text for questions ${first + 1} to ${lastG + 1}</p>` : ''}${head(q)}${q.o.map((o, j) => `<button class="opt ${A[i] === j ? 'sel' : ''}" data-o="${j}" aria-pressed="${A[i] === j}"><b>${L[j]}</b><span>${esc(o)}</span></button>`).join('')}${A[i] != null ? '<button class="link small" id="cl">Clear my answer</button>' : ''}</div>`;
    $$('[data-o]', B).forEach(b => b.onclick = () => set(+b.dataset.o)); $('#fl', B).onclick = flag; if ($('#cl', B)) $('#cl', B).onclick = () => set(A[i]);
    S.innerHTML = grid(); wireGrid(S); $('#pv', r).disabled = i === 0; $('#nx', r).textContent = i === N - 1 ? 'Finish' : 'Next';
  }
  const ask = () => { spend(); local(); const b = A.filter(a => a == null).length, d = sheet(`<h2>Finish the exam?</h2><p class="mute">${b ? `${plural(b, 'question')} blank` : 'Every question is answered'}${Fl.size ? `, ${Fl.size} flagged` : ''}. You can’t change your answers after this.</p><div class="row" style="margin-top:18px;justify-content:flex-end"><button class="btn o" data-close>Keep working</button><button class="btn" id="y">Finish and see my score</button></div>`); $('#y', d).onclick = e => busy(e.target, async () => { await finish(); d.close(); }); };
  let ending = false;
  async function finish(auto) {
    if (over || ending) return; ending = true; if (!auto) { spend(); if (!await save()) { ending = false; return say('No connection. Your answers are safe on this device. Try again in a moment.', true); } } else { spend(); if (dirty.size) try { await mb('save', { id: s.id, answers: [...dirty].map(j => [j + 1, A[j], T[j]]) }); } catch {} }
    try { const f = await mb('finish', { id: s.id }); over = true; clearInterval(iv); clearTimeout(saveT); removeEventListener('keydown', key); removeEventListener('online', save); store.set(K, null); if (auto) say('Time is up. Your answers were handed in.'); Report(f); } catch (e) { ending = false; if (auto) setTimeout(() => finish(true), 5000); if (!auto) oops(e); }
  }
  const key = e => { if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || over) return; const j = e.key.length === 1 ? L.indexOf(e.key.toUpperCase()) : -1; if (j >= 0) set(j); else if (/^[1-5]$/.test(e.key)) set(+e.key - 1); else if (e.key === 'ArrowRight' && i < N - 1) go(i + 1); else if (e.key === 'ArrowLeft' && i) go(i - 1); else if (e.key.toLowerCase() === 'f') flag(); };
  addEventListener('keydown', key); addEventListener('online', save); $('#fin', r).onclick = ask; $('#pv', r).onclick = () => go(i - 1); $('#nx', r).onclick = () => i === N - 1 ? ask() : go(i + 1); $('#gr', r).onclick = () => { const d = sheet(`<h2>All questions</h2><p class="small mute" style="margin-bottom:12px">${A.filter(a => a != null).length} answered, ${Fl.size} flagged</p>${grid()}<button class="btn o" data-close>Close</button>`); wireGrid(d); };
  document.addEventListener('visibilitychange', () => { if (!over && document.hidden) { spend(); local(); save(); } }); draw(); tick();
}
const reviewItem = q => `<details class="item" data-p="${q.p}"><summary><span class="n ${q.a == null ? '' : q.a === q.k ? 'g' : 'r'}">${q.p}</span><span>${esc(q.q.length > 150 ? q.q.slice(0, 147) + '…' : q.q)}<br><span class="small mute">${esc(q.c)}${q.ms ? ', ' + Math.round(q.ms / 1e3) + ' s' : ''}</span></span><span class="small mute nw">${q.a == null ? 'Blank' : q.a === q.k ? 'Right' : 'Wrong'}</span></summary><div></div></details>`;
const wire = (box, items) => $$('.item', box).forEach(d => d.addEventListener('toggle', () => { const q = items.find(z => z.p == d.dataset.p), b = $('div', d); if (!d.open || b.innerHTML) return; b.innerHTML = `<div class="q" style="margin:0">${wm()}${head(q)}${optAfter(q)}<div class="why"><p>${esc(q.x)}</p></div><p style="margin-top:12px"><button class="link small">Report a problem with this question</button></p></div>`; $('.link', b).onclick = () => reportQ(q); }));

/* ---------- result of a mock or marathon ---------- */
function Report(f) {
  home = null; const N = f.items.length, max = N * 1.5, mock = f.kind === 'mock', lostW = f.wrong * 1.9, lostB = f.blank * 1.5, fl = new Set((f.state?.f || []).map(j => j + 1)), ch = {};
  f.items.forEach(q => { const c = ch[q.c] ||= { s: q.s, c: q.c, n: 0, lost: 0 }; c.n++; if (q.a !== q.k) c.lost += q.a == null ? 1.5 : 1.9; }); const next = Object.values(ch).sort((a, b) => b.lost - a.lost || WEIGHT[b.s] - WEIGHT[a.s]).filter(c => c.lost).slice(0, 3), used = f.items.reduce((a, q) => a + (q.ms || 0), 0);
  const r = overlay(`<header><span class="t">${esc(f.title)}${f.attempt > 1 ? ', try ' + f.attempt : ''}</span><button class="btn sm" id="c">Close</button></header><div class="body"></div><span></span>`), B = $('.body', r); let filt = f.wrong ? 'wrong' : 'all';
  B.innerHTML = `<div style="max-width:980px;margin:auto"><section class="hero"><div><h2>${mock ? f.score >= 70 ? 'A top score' : f.score >= MEDIAN ? 'Above the 2026 median' : 'Your starting point is clear' : 'Marathon finished'}</h2><p class="big" style="color:#fff;margin:12px 0 6px">${f.score} <span style="font-size:.5em;color:#cbd8f3">of ${max}</span></p><p style="margin-bottom:0">${f.correct} right, ${f.wrong} wrong, ${f.blank} blank in ${mins(used)}.${mock ? f.score >= 70 ? ' In 2026, 9.1% of candidates scored 70 or more.' : ` The 2026 median was ${MEDIAN}.` : ''}</p></div><img src="${IMG}panda-${!mock || f.score >= MEDIAN ? 'jump' : 'point'}.webp" alt=""></section>
  <div class="two"><section class="card"><h2>By section</h2><table class="tbl" style="margin-top:8px"><tr><th>Section</th><th>Right</th><th>Wrong</th><th>Blank</th><th>Points</th></tr>${f.breakdown.map(b => `<tr><td>${esc(b.s)}</td><td>${b.c}</td><td>${b.w}</td><td>${b.b}</td><td>${b.score}</td></tr>`).join('')}</table></section>
  <section class="card"><h2>Where the points went</h2><div class="stack" style="margin-top:14px">${[['Wrong answers', lostW, `${f.wrong} × 1.9: the 1.5 you missed and the 0.4 taken away`], ['Blanks', lostB, `${f.blank} × 1.5`]].map(([n, v, t]) => `<div><div class="row sp"><b>${n}</b><b>−${v.toFixed(1)}</b></div><div class="bar" style="margin:6px 0"><i style="width:${100 * v / max}%;background:${n[0] === 'W' ? 'var(--bad)' : 'var(--mute)'}"></i></div><p class="small mute">${t}</p></div>`).join('')}<p class="small mute">Average time per question: ${Math.round(used / N / 1e3)} s. The exam gives you 100 s.</p></div></section></div>
  ${next.length ? `<section class="card" style="margin-top:18px"><h2>Study these next</h2>${next.map((c, j) => `<div class="row sp" style="padding:12px 0;${j ? 'border-top:1px solid var(--line)' : ''}"><div><b>${esc(c.c)}</b><p class="small mute">${esc(c.s)}, ${c.lost.toFixed(1)} points lost</p></div><button class="btn o sm" data-c="${j}">Practise 10</button></div>`).join('')}</section>` : ''}
  <section class="card" style="margin-top:18px"><h2>Review your answers</h2><div class="tabs" style="margin-top:12px" id="ft">${[['wrong', 'Wrong', f.wrong], ['blank', 'Blank', f.blank], ['flag', 'Flagged', fl.size], ['right', 'Right', f.correct], ['all', 'All', N]].map(([k, n, c]) => `<button data-k="${k}">${n} ${c}</button>`).join('')}</div><div id="rv"></div></section></div>`;
  const show = () => { $$('#ft button', B).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === filt)); const v = f.items.filter(q => filt === 'all' || (filt === 'flag' ? fl.has(q.p) : filt === 'blank' ? q.a == null : filt === 'right' ? q.a === q.k : q.a != null && q.a !== q.k)); $('#rv', B).innerHTML = v.map(reviewItem).join('') || '<p class="mute">Nothing here.</p>'; wire($('#rv', B), f.items); }; show();
  $('#ft', B).onclick = e => { const b = e.target.closest('button'); if (b) { filt = b.dataset.k; show(); } }; $$('[data-c]', B).forEach(b => b.onclick = () => busy(b, () => begin({ kind: 'practice', subject: next[b.dataset.c].s, chapters: [next[b.dataset.c].c], n: 10 }))); $('#c', r).onclick = () => { r.remove(); route(); };
}

/* ---------- mistake book ---------- */
const TAGS = { knowledge: 'Didn’t know it', careless: 'Careless', calculation: 'Calculation', reading: 'Misread it', guess: 'Guessed' };
async function Mistakes(m) {
  const x = await get('mistakes'); let it = x.items || [], off = it.length; setDue(x.due);
  m.innerHTML = `<h1>Mistake book</h1><p class="lead">Every wrong or blank answer lands here. Get it right on two different days and it leaves.</p><section class="hero"><div><h2>${x.due ? `${plural(x.due, 'mistake')} to review today` : it.length ? 'Nothing due today' : 'Your mistake book is empty'}</h2><p>${x.cleared ? `${plural(x.cleared, 'mistake')} already won back.` : 'Wrong answers are useful. They show you exactly what to study.'}</p>${x.due ? '<button class="btn w" id="go">Start the review</button>' : it.length ? '<button class="btn w" id="ga">Review anyway</button>' : '<a class="btn w" href="#practice">Go to practice</a>'}</div><img src="${IMG}panda-${x.due ? 'think' : 'cheer'}.webp" alt=""></section>${it.length ? '<section class="card" style="margin-top:18px"><h2>In your book</h2><div id="ls"></div><p style="margin-top:14px"><button class="btn o" id="mo">Show more</button></p></section>' : ''}`;
  if ($('#go')) $('#go').onclick = e => busy(e.target, () => begin({ kind: 'mistakes', n: 20 })); if ($('#ga')) $('#ga').onclick = e => busy(e.target, () => begin({ kind: 'mistakes', n: 20, all: 'true' })); if (!it.length) return;
  const add = v => { v.forEach(q => { const d = document.createElement('details'); d.className = 'item'; d.innerHTML = `<summary><span class="n r">${q.wrong}×</span><span>${esc(q.q.length > 150 ? q.q.slice(0, 147) + '…' : q.q)}<br><span class="small mute">${esc(q.s)}, ${esc(q.c)}${q.right ? '. One right, one to go' : ''}</span></span><span class="small mute nw">${inDays(q.due) <= 0 ? 'Due' : inDays(q.due) === 1 ? 'Tomorrow' : day(q.due)}</span></summary><div></div>`; d.addEventListener('toggle', () => { const b = $('div', d); if (!d.open || b.innerHTML) return; b.innerHTML = `<div class="q" style="margin:0">${wm()}${head(q)}${q.o.map((o, i) => `<div class="opt ${i === q.k ? 'right' : ''}"><b>${L[i]}</b><span>${esc(o)}${note(q, i)}</span></div>`).join('')}<div class="why"><p>${esc(q.x)}</p></div><p style="margin:14px 0 8px"><b>Why did you miss it?</b></p><div class="seg">${Object.entries(TAGS).map(([k, n]) => `<button data-t="${k}" aria-pressed="${q.tag === k}">${n}</button>`).join('')}</div><p style="margin-top:12px"><button class="link small">Report a problem with this question</button></p></div>`; $('.link', b).onclick = () => reportQ(q); $$('[data-t]', b).forEach(t => t.onclick = async () => { q.tag = q.tag === t.dataset.t ? '' : t.dataset.t; $$('[data-t]', b).forEach(z => z.setAttribute('aria-pressed', z.dataset.t === q.tag)); try { await mb('tag', { q: q.id, tag: q.tag }); } catch (e) { oops(e); } }); }); $('#ls').append(d); }); $('#mo').hidden = v.length < 30; }; add(it);
  $('#mo').onclick = e => busy(e.target, async () => { const y = (await mb('mistakes', { off })).items || []; off += y.length; add(y); $('#mo').hidden = y.length < 30; });
}

/* ---------- progress ---------- */
async function Progress(m) {
  const [x, c] = await Promise.all([get('progress'), get('catalog')]); cat = inOrder(c); const mk = x.mocks || [], hs = x.history || [], wk = cat.chapters.filter(z => z.seen >= 5).map(z => ({ ...z, a: z.ok / z.seen })).sort((a, b) => a.a - b.a).slice(0, 5), seen = cat.chapters.reduce((a, z) => a + z.seen, 0), all = cat.chapters.reduce((a, z) => a + z.n, 0);
  m.innerHTML = `<h1>Progress</h1><p class="lead">${num(seen)} of ${num(all)} practice questions seen.</p><section class="card"><h2>Mock scores</h2>${mk.length ? line(mk.slice(-10).map(z => ({ v: +z.score, n: z.title.replace('Mock ', 'M') + (z.attempt > 1 ? '*' : '') })), { max: 90, marks: [[MEDIAN, 'Median 2026']] }) : '<p class="mute" style="margin-top:8px">Your scores appear here after your first full mock.</p>'}</section>
  <div class="two"><section class="card"><h2>Questions per day</h2>${x.days ? bars(fill(x.days, 30)) : '<p class="mute" style="margin-top:8px">No practice yet.</p>'}</section><section class="card"><h2>Weakest chapters</h2>${wk.length ? wk.map(z => `<div class="subj"><span>${esc(z.c)}</span><div class="bar"><i style="width:${100 * z.a}%"></i></div><b>${Math.round(100 * z.a)}%</b></div>`).join('') : '<p class="mute" style="margin-top:8px">Answer at least 5 questions in a chapter to see it here.</p>'}</section></div>
  <section class="card" style="margin-top:18px"><h2>History</h2>${hs.length ? hs.slice(0, 25).map(z => `<button class="ch" style="grid-template-columns:minmax(0,1fr) auto auto" data-h="${z.id}"><span><b>${esc(z.title)}</b><br><span class="small mute">${ago(z.at)}</span></span><span class="nw">${z.kind === 'mock' || z.kind === 'marathon' ? `${z.score} points` : `${z.correct} of ${z.correct + z.wrong + z.blank}`}</span><span class="go">Open</span></button>`).join('') : '<p class="mute" style="margin-top:8px">Nothing finished yet.</p>'}</section>
  ${x.reports ? `<section class="card" style="margin-top:18px"><h2>Your reports</h2>${x.reports.map(z => `<div style="padding:12px 0;border-top:1px solid var(--line)"><div class="row sp"><b>Question ${esc(z.q)}</b><span class="small mute">${z.status === 'open' ? 'Being checked' : z.status === 'fixed' ? 'Fixed, thank you' : 'Checked, no change'}</span></div>${z.reply ? `<p class="mute">${esc(z.reply)}</p>` : ''}</div>`).join('')}</section>` : ''}
  ${x.old ? `<section class="card" style="margin-top:18px"><h2>Mocks from the old mock bank</h2><p class="mute" style="margin:6px 0 10px">Easier papers, so they don’t count for your prediction.</p><p>${x.old.map(z => `${day(z.at)}: <b>${z.score}</b>`).join(' · ')}</p></section>` : ''}`;
  $$('[data-h]', m).forEach(b => b.onclick = () => busy(b, async () => { const s = await mb('load', { id: b.dataset.h }); if (s.kind === 'mock' || s.kind === 'marathon') return Report(s); const d = s.items.filter(q => q.done), r = overlay(`<header><span class="t">${esc(s.title)}</span><button class="btn sm" id="c">Close</button></header><div class="body"><div class="q"><p class="big">${s.correct} of ${d.length}</p>${d.map(reviewItem).join('')}</div></div><span></span>`); wire(r, s.items); $('#c', r).onclick = () => r.remove(); }));
}
boot();
