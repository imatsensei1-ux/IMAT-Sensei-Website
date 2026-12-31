import { $, $$, esc, store, say, plural, planApi } from './core.js?v=r01jang';
/* The week-by-week plan. Only students with access get the chapter notes (N) from the server, and without them there are no weeks. */
export function fillWeeks(RM, p, N) {
  const { ORDER, CH, SUB, sum, join, add } = RM, NOTE = N.n, DRILL = N.d, PAPER = N.p, { a, wk, W, L, P, avail, ch, days, per, mins, slots } = p, fin = W - avail;
  let i, w;
  /* Share n sessions between the subjects, at least one each */
  function split(n, w) {
    var out = {}, keys = Object.keys(w), s = sum(keys, function (k) { return w[k]; });
    keys.forEach(function (k) { out[k] = 1; });
    for (var left = n - keys.length; left > 0; left--) {
      var best = keys.reduce(function (a, k) { return w[k] / s * n - out[k] > w[a] / s * n - out[a] ? k : a; }, keys[0]);
      out[best]++;
    }
    return out;
  }
  /* Lay sessions out over the days so that a subject does not come twice on one day if that can be avoided */
  function lay(sess, days, per) {
    var left = {}, grid = days.map(function (d) { return { d: d, s: [] }; });
    ORDER.forEach(function (k) { if (sess[k]) left[k] = sess[k].slice(); });
    for (var r = 0; r < per; r++) grid.forEach(function (g) {
      var ks = Object.keys(left).filter(function (k) { return left[k].length; }); if (!ks.length) return;
      var used = g.s.map(function (x) { return x.k; }), free = ks.filter(function (k) { return used.indexOf(k) < 0; });
      var pick = (free.length ? free : ks).reduce(function (a, k) { return left[k].length > left[a].length ? k : a; });
      left[pick].pop(); g.s.push({ k: pick });
    });
    /* fill in the sessions of each subject in the order of the days */
    var at = {}; grid.forEach(function (g) { g.s = g.s.map(function (x) { at[x.k] = at[x.k] || 0; return sess[x.k][at[x.k]++]; }); });
    return grid;
  }

    /* Stage weeks: learning */
    var acc = 0, capL = sum(wk.slice(0, L), function (w) { return w.h; }), w8 = {}, seen = {};
    ORDER.forEach(function (k) { w8[k] = sum(ch[k], function (c) { return c.h; }); var s = 0; ch[k].forEach(function (c) { c.a = s / w8[k]; s += c.h; c.b = s / w8[k]; }); });
    for (i = 0; i < L; i++) {
      w = wk[i]; var A = acc / capL, B = (acc + w.h) / capL; acc += w.h; w.type = 'learn'; w.ch = {};
      ORDER.forEach(function (k) {
        var m = ch[k].filter(function (c) { var x = (c.a + c.b) / 2; return x >= A && x < B; });
        if (!m.length) m = ch[k].filter(function (c) { return c.a <= (A + B) / 2 && c.b > (A + B) / 2; });
        w.ch[k] = m.map(function (c) { var id = k + c.j, again = !!seen[id]; seen[id] = 1; return { c: c, again: again }; });
      });
      var rep = []; [1, 4].forEach(function (b) { var o = wk[i - b]; if (o && o.ch) ['bio', 'chem'].forEach(function (k) { o.ch[k].forEach(function (x) { if (rep.indexOf(x.c.n) < 0 && !w.ch[k].some(function (y) { return y.c === x.c; })) rep.push(x.c.n); }); }); });
      w.rep = rep.slice(0, 5); w.sets = Math.max(20, Math.round(w.h * 4 / 10) * 10);
      w.check = i && (i + 1) % 4 === 0 && i < L - 1;
      if (!w.light) w.days = learnDays(w);
    }
    function learnDays(w) {
      var n = split(days.length * per - 1, w8), s = {};
      ORDER.forEach(function (k, ki) {
        var list = w.ch[k], c = n[k]; s[k] = [];
        for (var x = 0; x < c; x++) {
          var f = Math.floor(x * list.length / c), t = Math.max(f + 1, Math.floor((x + 1) * list.length / c)), part = list.slice(f, t), same = 0, pos = 0;
          for (var y = 0; y < c; y++) if (Math.floor(y * list.length / c) === f) { if (y < x) pos++; same++; }
          s[k].push({ k: k, t: join(part.map(function (p) { return p.c.n; })), a: part.length > 1 ? (part.length > 2 ? 'Read them one after the other' : 'Read both') + ', then five questions from each.' : say(part[0], pos, same, w.i * 2 + ki, mins) });
        }
      });
      var g = lay(s, days, per); g[g.length - 1].s.push({ k: 'mix', t: w.check ? 'Checkpoint' : 'End of the week', a: w.check ? '30 questions in 50 minutes, from everything you have done so far.' : ['Twenty questions from this week, all subjects mixed.', 'Twenty mixed questions. Then open your mistake notebook.', 'Close the books. Twenty questions, and a look at last week\'s mistakes.'][w.i % 3] });
      return g;
    }
    /* What to do with a chapter in one session: pos-th of same sessions this week */
    function say(o, pos, same, v, mins) {
      var c = o.c, m = NOTE[c.k][c.j], min = sum(c.v, function (x) { return x[2]; }), pick = function (a) { return a[v % a.length]; };
      if (c.brief) return 'Only the summary this time, then ten questions.';
      var long = min > mins * 1.2, watch = long && same > 2 ? 'Start the lecture' + (c.v.length > 1 ? 's' : '') + ' (' + min + ' minutes in all). You finish next time.' : c.v.length > 1 ? 'Watch the lectures, ' + min + ' minutes in all. Take a break between them.' : c.v.length ? 'Watch the lecture with a pen in your hand (' + min + ' minutes).' : pick(['Read the chapter once. Then close it and write down what stayed.', 'Read it slowly and write one question for every page.', 'Read it, then tell it to someone in three minutes.', 'Read it with a pencil and mark the three hardest sentences.']);
      var ask = pick(['Twenty questions. Every mistake goes into the notebook.', 'Fifteen questions against the clock, then correct them slowly.', 'Twenty questions. You are done when you know why each wrong one was wrong.']);
      if (o.again) return same === 1 ? 'Say it once from memory. Then ten new questions.' : pos === 0 ? 'Start without the book. What do you still know from last week?' : pos === same - 1 ? ask : m[0];
      if (same === 1) return (c.v.length ? 'Watch the lecture' + (c.v.length > 1 ? 's' : '') + ' (' + min + ' minutes). ' : c.k === 'logic' ? '' : 'Read the chapter. ') + m[0];
      return pos === 0 ? watch : pos === same - 1 ? ask : pos === 1 ? (long && same > 2 ? 'Finish the lecture. Then: ' + m[0].charAt(0).toLowerCase() + m[0].slice(1) : m[0]) : 'Go back to the part you could not do last time, and only to that.';
    }
    /* Practice weeks */
    var rank = {}, at = {}, per2 = a.hr >= 20 ? { bio: 4, chem: 3, phys: 2, math: 2, logic: 2 } : { bio: 3, chem: 2, phys: 1, math: 1, logic: 1 };
    ORDER.forEach(function (k) { at[k] = 0; rank[k] = ch[k].slice().sort(function (x, y) { return (y.tot + y.pri) - (x.tot + x.pri); }); });
    for (i = L; i < L + P; i++) {
      w = wk[i]; w.type = 'drill'; w.ch = {}; w.sets = Math.round(w.h * 7 / 10) * 10;
      ORDER.forEach(function (k) { w.ch[k] = []; for (var x = 0; x < per2[k]; x++) w.ch[k].push({ c: rank[k][at[k]++ % rank[k].length] }); });
      var lastP = i === L + P - 1; w.note = DRILL[(i - L) % DRILL.length]; w.paper = lastP ? 'Ministry paper 2023' : (i - L) % 2 ? 'Half a paper: 30 questions in 50 minutes' : null;
      if (!w.light) w.days = drillDays(w);
    }
    function drillDays(w) {
      var n = split(days.length * per - (w.paper ? 1 : 0), w8), s = {};
      ORDER.forEach(function (k, ki) { s[k] = []; for (var x = 0; x < n[k]; x++) { var c = w.ch[k][x % w.ch[k].length].c; s[k].push({ k: k, t: c.n, a: x < w.ch[k].length ? ['Twenty questions in thirty minutes, then correct them.', 'A set of twenty. Circle the ones you only guessed.', 'Twenty questions, a few of them from last week\'s chapters.', 'Fifteen questions, and write one line about every mistake.', 'Two sets of ten with a break. Was the second one better?'][(w.i + x + ki * 2) % 5] : ['Only the ones you got wrong. Cover your old answer.', 'No questions today. ' + NOTE[k][c.j][0], 'Ten new ones. If two or more are wrong, read the summary again.'][(w.i + x + ki) % 3] }); } });
      var g = lay(s, days, per); if (w.paper) g[g.length - 1].s.push({ k: 'mix', t: w.paper, a: /^Min/.test(w.paper) ? 'The whole paper: 100 minutes, phone in another room.' : 'All subjects mixed. Correct them the same day.' });
      return g;
    }
    for (i = L + P; i < avail; i++) {
      w = wk[i]; w.type = 'paper'; w.note = PAPER[(i - L - P) % PAPER.length]; w.papers = slots.filter(function (s) { return s[0] === i; }); w.sets = 60 * w.papers.length + Math.round(w.h * 2 / 10) * 10;
      if (!w.light) w.days = paperDays(w);
    }
    function paperDays(w) {
      var weak = ORDER.slice(0, 4).sort(function (x, y) { return a.st[x] - a.st[y] || SUB[y].q - SUB[x].q; }), g = days.map(function (d) { return { d: d, s: [] }; }), n = 0;
      g[0].s.push({ k: 'mix', t: 'Your last paper', a: 'Go through every wrong and every blank answer, and write down why.' });
      w.papers.forEach(function (p) { var t = g.filter(function (x) { return x.d === p[1]; })[0] || g[g.length - 1]; t.full = 1; t.s = [{ k: 'mix', t: p.name, a: '100 minutes, at the hour of the real exam. No pause.' }]; });
      var seq = [weak[0], 'bio', 'chem', weak[1], 'logic', 'bio', 'chem', 'phys', 'math'], cnt = {};
      g.forEach(function (x, y) {
        if (x.full) return; while (x.s.length < Math.min(per, 3)) {
          if (y === g.length - 2 && x.s.length === 0) { x.s.push({ k: 'mix', t: 'Mistake list', a: 'The questions you got wrong in the last two weeks, once more.' }); continue; }
          var k = seq[n++ % seq.length]; if (x.s.some(function (z) { return z.k === k; })) k = seq[n++ % seq.length];
          cnt[k] = (cnt[k] || 0) + 1; x.s.push({ k: k, t: SUB[k].n, a: cnt[k] === 1 ? 'The chapter that cost you most marks. Summary first, then fifteen questions.' : 'The next weakest chapter. Twenty questions against the clock.' });
        }
      });
      return g;
    }
    /* Last weeks */
    for (i = avail; i < W; i++) {
      w = wk[i]; w.type = 'last'; w.light = false; w.final = i === W - 1; w.sets = i === W - 1 ? 40 : 60;
      w.note = w.final ? 'Nothing new this week. When the Ministry publishes the date, move this week so that it ends on the exam day. If that gives you extra weeks, fill them with full papers.' : 'Short days are right now, not lazy. You repeat what you know, and you sit the newest real paper as a dress rehearsal.';
      w.days = i < W - 1 ? [
        { d: 0, s: [{ k: 'bio', t: 'Biology', a: 'Cells, energy, genes. Summaries and your mistake notebook.' }, { k: 'chem', t: 'Chemistry', a: 'Acids and bases, redox, gases. Ten short questions each.' }] },
        { d: 1, s: [{ k: 'phys', t: 'Physics', a: 'Write the formula sheet from memory, then check it.' }, { k: 'math', t: 'Maths', a: 'Inequalities, logs, coordinates. Three problems each.' }] },
        { d: 2, s: [{ k: 'mix', t: 'Ministry paper 2026', a: 'Same hour as the exam, same breakfast, no pause.' }] },
        { d: 3, s: [{ k: 'mix', t: 'The same paper again', a: 'Correct it slowly and note the five topics that still cost you marks.' }] },
        { d: 4, s: [{ k: 'mix', t: 'Your five topics', a: 'The first three: summary, then a few questions.' }] },
        { d: 5, s: [{ k: 'mix', t: 'Your five topics', a: 'The last two.' }, { k: 'logic', t: 'Reading', a: 'Two short texts, two minutes each.' }] }] : [
        { d: 0, s: [{ k: 'bio', t: 'Biology', a: 'Draw respiration, replication, translation and meiosis from memory.' }] },
        { d: 1, s: [{ k: 'chem', t: 'Chemistry', a: 'Names, functional groups, redox. Only the cards.' }, { k: 'phys', t: 'Physics', a: 'The formula sheet, once.' }] },
        { d: 2, s: [{ k: 'mix', t: 'Mistake notebook', a: 'Read it one last time. After today, nothing new.' }] },
        { d: 3, s: [{ k: 'mix', t: 'Papers and route', a: 'Registration receipt, ID, and how long the way to the test centre takes.' }] },
        { d: 4, s: [{ k: 'mix', t: 'One easy hour', a: 'The summaries you like best. Then sleep.' }] },
        { d: 5, s: [{ k: 'mix', t: 'Rest', a: 'A walk, normal food, early to bed.' }] }];
    }

  return p;
}

/* ---------- the "Plan" page in the student login ---------- */
const SHORT = { 'Shapes and forces between molecules': 'shapes of molecules', 'Names and families of compounds': 'naming compounds', 'The mole and chemical equations': 'the mole', 'Energy and speed of reactions': 'speed of reactions', 'Oxidation and reduction': 'redox', 'Carbon and hydrocarbons': 'hydrocarbons', 'Units and vectors': 'units', 'Motion in a straight line': 'motion', "Forces and Newton's laws": "Newton's laws", 'Curved motion and gravity': 'gravity', 'Work, energy and power': 'energy', 'Momentum and collisions': 'momentum', 'Moments and balance': 'levers', 'Oscillations and waves': 'waves', 'Temperature and heat': 'heat', 'Gases and thermodynamics': 'thermodynamics', 'Electric charge and field': 'electric charge', 'Current and circuits': 'circuits', 'Magnetism and induction': 'magnetism', 'Numbers and sets': 'numbers', 'Percentages and ratios': 'percentages', 'Powers and roots': 'powers', 'Polynomials and algebraic fractions': 'polynomials', 'Equations and systems': 'equations', 'Functions and graphs': 'functions', 'Triangles and polygons': 'triangles', 'Coordinates and conics': 'coordinates', 'Counting and probability': 'probability', 'Sentences with "all" and "some"': 'logic circles', 'Sentences with "if"': 'if-sentences', 'Tables and graphs': 'tables', 'Institutions and economy': 'institutions', 'History and literature': 'history', 'Grammar and shapes': 'grammar', 'Acids and bases': 'acids', 'Reading a text': 'reading', 'Step-by-step puzzles': 'puzzles', 'Chemical equilibrium': 'equilibrium' };
const low = t => t.replace(/^([A-Z])(?=[a-z])/, x => x.toLowerCase()), sh = n => SHORT[n] || low(n);
/* which mock bank chapters practise a roadmap chapter: [subject, chapters] */
const LR = 'Logical Reasoning', GK = 'General Knowledge', RS = 'Reading Skills', gm = ['Geometry & Trigonometry'], em = ['Electricity & Magnetism'], we = ['Work, Energy & Momentum'];
const BANK = {
  bio: ['Chemistry of Life', 'Cell Structure & Organelles', 'Viruses & Bacteria', 'Cell Membrane & Transport', 'Enzymes & Biological Reactions', 'Cellular Respiration', 'Photosynthesis', 'DNA Replication', 'DNA, RNA & Protein Synthesis', 'Cell Division', 'Genetics & Inheritance', ['Evolution', 'Biotechnology'], 'Tissues', 'Musculoskeletal System', 'Circulation & Gas Exchange', 'Nervous System', 'Endocrine System', 'Digestive System', 'Excretory System & Homeostasis', 'Immune System', 'Reproductive System'].map(c => ['Biology', [].concat(c)]),
  chem: ['Matter & Mixtures', 'Atomic Structure', 'Periodic Table', 'Chemical Bonds', 'Chemical Bonds', 'Inorganic Chemistry', 'Reactions & Stoichiometry', 'Ideal Gas Laws', 'Solutions & Concentration', 'Equilibria & Kinetics', 'Equilibria & Kinetics', 'Acids & Bases', 'Redox Reactions', 'Organic Chemistry', 'Organic Chemistry'].map(c => c && ['Chemistry', [c]]).concat([['Biology', ['Chemistry of Life']]]),
  phys: [['Units & Vectors'], ['Kinematics'], ["Forces & Newton's Laws"], ['Kinematics', "Forces & Newton's Laws"], we, we, ["Forces & Newton's Laws"], ['Oscillations & Waves'], ['Fluid Mechanics'], ['Thermodynamics'], ['Thermodynamics'], em, em, em].map(c => c && ['Physics', c]),
  math: [['Sets & Sequences'], null, ['Exponents & Logarithms'], ['Exponents & Logarithms'], ['Algebra & Equations'], ['Algebra & Equations'], ['Algebra & Equations'], ['Functions & Graphs'], gm, gm, gm, gm, gm, ['Probability & Statistics'], ['Probability & Statistics']].map(c => c && ['Mathematics', c]),
  logic: [[RS, ['General texts', 'Science texts']], [LR, ['Verbal Reasoning']], [LR, ['Problem Solving']], [LR, ['Problem Solving']], [LR, ['Verbal Reasoning']], [LR, ['Data Interpretation']], [GK, ['Politics & Institutions']], [GK, ['History & Culture']], [RS, ['Arguments']], [LR, ['Spatial Reasoning']], [GK, ['Science & Technology', 'Geography']]]
};
BANK.math[1] = [LR, ['Data Interpretation']];
const LANDS = ['Pakistan', 'India', 'Egypt', 'Algeria', 'Morocco', 'Tunisia', 'Nigeria', 'Bangladesh', 'Iran', 'Turkey', 'Saudi Arabia', 'United Arab Emirates', 'Sri Lanka', 'Nepal', 'Italy', 'Other EU country', 'Other'];
let RM = null, D = null, p = null, at = null, loading = null;
export const forgetPlan = () => { D = p = at = loading = null; };
const script = () => window.RM ? Promise.resolve(window.RM) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../assets/roadmap.js?v=6'; s.onload = () => ok(window.RM); s.onerror = () => { s.remove(); no(Object.assign(new Error('offline'), { code: 'offline' })); }; document.head.append(s); });
const take = r => { D = { notes: D?.notes || r.notes, code: r.code, done: r.done || {} }; const a = D.code && RM.decode('#' + D.code, today()); p = a ? fillWeeks(RM, RM.build(a), D.notes) : null; };
const load = () => D ? Promise.resolve() : loading ||= Promise.all([script(), planApi({ notes: 1 })]).then(([m, r]) => { RM = m; take(r); }).finally(() => loading = null);
const today = () => { const n = new Date(); return RM.day(n.getFullYear(), n.getMonth(), n.getDate()); };
const long = (d, y) => d.getDate() + ' ' + RM.MONTH[d.getMonth()] + (y ? ' ' + d.getFullYear() : '');
const range = (a, b) => (a.getMonth() === b.getMonth() ? a.getDate() : RM.fmt(a)) + ' to ' + RM.fmt(b);
const asked = c => c.tot ? 'asked ' + (c.tot === 1 ? 'once' : c.tot === 2 ? 'twice' : c.tot + ' times') : 'not asked yet';
const nowWeek = () => { const t = today(); return p.wk.find(w => t <= w.to) || p.wk[p.W - 1]; };
function title(w) {
  const O = RM.ORDER, bio = w.ch?.bio.map(x => x.c), two = v => v.map((c, i) => i ? low(c.n) : c.n), again = w.type === 'learn' && w.ch.bio[0].again;
  if (w.type === 'learn') return [two(bio).join(bio.length > 2 ? ', ' : ', then ') + (again ? ', second part' : ''), 'With ' + RM.join(O.slice(1).flatMap(k => w.ch[k].map(x => sh(x.c.n))))];
  if (w.type === 'drill') return [two(bio.slice(0, 2)).join(', then '), 'With ' + RM.join(O.slice(1).map(k => sh(w.ch[k][0].c.n))) + (w.paper ? '. ' + w.paper : '')];
  if (w.type === 'paper') return [RM.join(w.papers.map(s => s.name)) || 'Your weak topics', 'And the chapters that the last paper showed you'];
  return [w.final ? 'Summaries, papers, sleep' : p.W >= 8 ? 'Ministry paper 2026, then your weak topics' : 'Summaries and your weak topics', w.final ? 'The last week' : 'The dress rehearsal'];
}
const task = s => `<p><em class="k-${s.k}">${s.t}</em>${s.a}</p>`;

/* the small card on Home. It comes after the page is drawn, and Home works without it */
export async function planCard(box) {
  try { await load(); } catch { return; }
  if (!box.isConnected) return;
  if (!p) { box.innerHTML = `<section class="card pw-card"><div><h2>Get your week-by-week plan</h2><p class="mute">Answer six short questions. You get every week and every day until the exam, with the chapters in the right order.</p></div><a class="btn" href="#plan">Make my plan</a></section>`; return; }
  const w = nowWeek(), early = today() < w.from, d = !early && w.days?.find(x => x.d === (new Date().getDay() + 6) % 7);
  box.innerHTML = `<section class="card pw-card"><div><p class="mute small">${early ? `Your plan starts on Monday ${long(w.from)}` : `Week ${w.i + 1} of ${p.W} in your plan`}</p><h2>${title(w)[0]}</h2>${d ? `<div class="pw-day"><b>Today</b>${d.s.map(task).join('')}</div>` : `<p class="mute">${title(w)[1]}.</p>`}</div><a class="btn o" href="#plan">Open my plan</a></section>`;
}

export async function PlanPage(m, c) {
  await load(); if (!c.here()) throw { stale: true };
  if (!p) return Form(m, c);
  const O = RM.ORDER, S = RM.SUB, IMG = c.IMG, T = c.goal.target || p.goal.T, cur = nowWeek(), started = today() >= p.start, np = p.papers.length;
  const isOn = w => !!D.done['w' + w.i];
  /* buttons under a chapter: ten questions, and the lecture */
  const links = (k, x) => {
    const b = BANK[k][x.c.j], own = b ? c.lecs(b[1][0]).filter(l => l.live) : [];
    return `<div class="pw-go">${b ? `<button class="btn o sm" data-k="${k}" data-j="${x.c.j}">10 questions</button>` : '<span class="mute small">Our question bank has no questions for this chapter yet. Take them from your own book.</span>'}${own.length ? own.map(l => `<button class="lk" data-lec="${l.id}"><span class="pl">▶</span><span>${esc(l.t)}</span></button>`).join('') : x.c.v.map(v => `<a class="lk" href="https://youtu.be/${v[0]}" target="_blank" rel="noopener"><span class="pl">▶</span><span>${v[1]}, ${v[2]} min</span></a>`).join('')}</div>`;
  };
  function inside(w) {
    let h = '';
    if (w.type === 'learn') {
      const b0 = w.ch.bio[0], n0 = D.notes.n.bio[b0.c.j];
      h += `<p class="pw-why">${b0.again ? 'You started this chapter last week. Begin without the book and see how much is still there.' : n0[2]}</p><div class="pw-cols"><div>${O.map(k => `<div class="pw-sub k-${k}"><h4>${S[k].n}</h4>${w.ch[k].map(x => `<div class="pw-ch"><p class="pw-t"><b>${x.c.n}</b><span>${asked(x.c)}</span></p><p>${x.c.brief ? 'Only the summary, because your time is short. ' : ''}${x.c.what}.</p><p class="mute"><b>Often missed:</b> ${D.notes.n[k][x.c.j][1]}</p>${links(k, x)}</div>`).join('')}</div>`).join('')}</div><aside><figure><img src="${IMG}bio/${n0[3]}.webp" alt="Diagram for ${esc(b0.c.n.toLowerCase())}" loading="lazy" decoding="async"><figcaption>From the Biology book, chapter ${b0.c.j + 1}. <a href="../books/#free-biology" target="_blank" rel="noopener">The book is free</a></figcaption></figure>${w.rep.length ? `<div class="pw-rep"><h4>Do not lose these</h4><p>${RM.join(w.rep.slice(0, 3).map((x, i) => i ? low(x) : x))}. Five questions each, without your notes.</p></div>` : ''}</aside></div>`;
    } else {
      h += `<p class="pw-why">${w.note}</p>`;
      if (w.type === 'drill') h += `<div class="pw-cols"><div>${O.map(k => `<div class="pw-sub k-${k}"><h4>${S[k].n}</h4>${w.ch[k].map(x => `<div class="pw-ch"><p class="pw-t"><b>${x.c.n}</b><span>${asked(x.c)}</span></p>${links(k, { c: { ...x.c, v: [] } })}</div>`).join('')}</div>`).join('')}</div><aside><div class="pw-rep"><h4>Traps in these chapters</h4><ul>${O.flatMap(k => w.ch[k].slice(0, k === 'bio' ? 3 : 2).map(x => `<li class="k-${k}">${D.notes.n[k][x.c.j][1]}</li>`)).join('')}</ul></div></aside></div>`;
      if (w.papers?.some(s => /mock/i.test(s.name))) h += '<p><a class="btn o sm" href="#mocks">Open the mocks</a></p>';
    }
    h += w.days ? `<h4 class="pw-dh">Day by day</h4><ol class="pw-days">${w.days.map(d => `<li><b>${RM.DAY[d.d]}</b><div>${d.s.map(task).join('')}</div></li>`).join('')}</ol>${w.type === 'last' ? '' : `<p class="mute small">Each part is about ${p.mins} minutes. You can swap days, but keep the order inside a subject.</p>`}` : '<p>You told us that this month is busy. One short part a day is enough: Biology first, then Chemistry, the rest only if there is time.</p>';
    return h + `<label class="pw-tick"><input type="checkbox" data-w="${w.i}"${isOn(w) ? ' checked' : ''}> Week ${w.i + 1} is done</label>`;
  }
  const row = w => { const t = title(w), here = w === cur && started; return `<details class="pw-w${isOn(w) ? ' done' : ''}" data-i="${w.i}"><summary><span class="pw-n"><b>${w.i + 1}</b><span>${range(w.from, w.to)}</span></span><span class="pw-h">${here ? '<em>This week</em>' : ''}<strong>${t[0]}</strong><span>${t[1]}${w.light ? `. A light week, about ${Math.round(w.h)} hours` : ''}</span></span></summary><div class="pw-in"></div></details>`; };
  const pace = { tight: '<b>Your time is tight.</b> You read the chapters that have not come up yet only as a summary, and the hours go to the ones that come every year.', short: '<b>Your time is very short for this level.</b> The plan goes for the chapters with the most questions and gives the others a summary. Be honest with yourself about the target score.' }[p.pace];
  const link = () => '#plan', eu = p.a.ap === 'eu', first = !cur.i, c1 = p.wk[0].type === 'learn' ? RM.CH.bio[0][0].toLowerCase() : '';
  /* the five things of the first week: only until week 1 is over. The ticks stay on this device */
  const TK = 'pwTodo:' + D.code; let td = {}; try { td = JSON.parse(localStorage.getItem(TK) || '{}'); } catch {}
  const todo = [['Take the diagnostic', '30 questions in 50 minutes, before you study anything. It is your starting point, so a low score is useful. <a href="../diagnostic/" target="_blank" rel="noopener">Open the diagnostic</a>'],
    ['Get a notebook and call it “Mistakes”', 'Write down every wrong answer: the question in short, the right answer, and why you missed it. You open it every Saturday until the exam.'],
    [c1 ? `Start with ${c1}` : 'Open week 1', 'The chapters, the lecture and the questions are waiting in week 1. <a href="#plan" data-go="w0">Open week 1</a>'],
    eu ? ['Write your list of universities', 'You can rank several, so start with the ones you really want. <a href="../universities/" target="_blank" rel="noopener">See all universities</a>'] : ['Check your passport and your 12 school years', 'If one of them is a problem, you want to know it now and not in July.'],
    ['Put your study hours in your calendar', `${p.days.length} days a week, ${plural(p.per, 'part')} of about ${p.mins} minutes a day.`]];
  m.innerHTML = `<section class="pw-map" id="pwmap"><img class="pnd" src="${IMG}panda-point.webp" alt="" width="130" height="153"><h1>${RM.heading(p)}</h1><p class="say">${started ? 'You started' : 'You start'} ${RM.road(p)}</p>
  <div class="pw-top"><div class="row"><button class="btn" id="pwn">${started ? 'Go to this week' : 'See the first week'}</button><button class="btn o" id="pwc">Change my answers</button></div><div class="pw-bar"><div class="bar"><i></i></div><p class="small" id="pwt"></p></div></div>
  ${RM.map(p, link, 980)}${RM.mapList(p, link)}<p class="key"><span>What you study</span><span class="g">What you send and sign</span></p></section>
  ${pace ? `<p class="card pw-pace">${pace}${p.better ? ` With ${p.better} hours a week you could study every chapter calmly.` : ''}</p>` : ''}
  ${first ? `<section class="card pw-first"><h2>Your first week</h2><p class="mute">Do not read the whole plan today. Do these five things, then come back.</p><ul>${todo.map((x, i) => `<li><input type="checkbox" id="td${i}" data-t="${i}"${td[i] ? ' checked' : ''}><div><label for="td${i}">${x[0]}</label><p class="mute">${x[1]}</p></div></li>`).join('')}</ul></section>` : ''}
  <h2 class="pw-hd">Week by week</h2><p class="mute">Open a stage, then a week. Inside you find the chapters, the lecture, and something to do for every day.</p>
  ${p.stages.map((s, i) => { const ws = p.wk.slice(s.f, s.f + s.n); return `<details class="card pw-st" id="st${i + 1}"${ws.includes(cur) ? ' open' : ''}><summary><span class="pw-no">${i + 1}</span><span><strong>${s.t}</strong><small>${range(ws[0].from, ws[ws.length - 1].to)}, ${plural(s.n, 'week')}</small></span></summary><p>${s.goal}</p>${s.key === 'last' ? '' : `<p class="mute"><b>Move on when</b> ${s.done.replace('every chapter is ticked', 'every week here is ticked')}</p>`}${ws.map(row).join('')}</details>`; }).join('')}
  <section class="card pw-ad" id="papers"><h2>Your application, step by step</h2><p class="mute">${eu ? 'Less paper than for students from abroad, but the scholarship and the registration do not wait.' : 'Good students lose their place here every year, not in the exam. The full gold dots are the steps with a hard deadline.'} Where a date says 2026, it is last year’s, so you know when to look.</p><ol>${RM.admin(p).map(s => `<li class="${s.exam ? 'ex' : s.key ? 'key1' : ''}"><i></i><span class="wh">${s.m}</span><div><b>${s.t}</b><p>${s.x}${s.g ? ` <a href="../blog/${s.g[0]}/" target="_blank" rel="noopener">${s.g[1]}</a>` : ''}</p></div></li>`).join('')}</ol></section>
  <section class="card pw-pp"><h2>Your ${np} full papers</h2><p class="mute">The steps between first and last paper are a guide. What counts is the direction over three papers, not one bad day.</p><table class="pw-tb"><thead><tr><th>Week</th><th>Paper</th><th>Aim</th><th>My score</th></tr></thead><tbody>${p.papers.map((x, i) => `<tr><td>${x.w + 1}<small>${RM.fmt(p.wk[x.w].from)}</small></td><td>${x.real ? `<b>${x.n}</b>` : x.n}</td><td>${i ? Math.round(T * (np > 1 ? .72 + .28 * i / (np - 1) : 1)) : 'just finish it'}</td><td><input class="in" inputmode="decimal" maxlength="5" aria-label="My score in ${x.n}" data-s="${i}" value="${esc(D.done['s' + i] ?? '')}"></td></tr>`).join('')}</tbody></table><p class="mute small">Keep the Ministry papers for the weeks in this table. They are the only real ones in today’s format, and you can see them for the first time only once.</p></section>
  <section class="card pw-if"><h2>If you fall behind</h2><p class="mute">Almost everyone does at some point. A plan is good when you can come back to it.</p><dl>${[['You lost one week', 'Do not push everything back. Go on with the current week, and give the lost chapters the first part of each day until they are done.'], ['You lost three weeks or more', 'Press “Change my answers”, choose a new start and your real hours, and take the new plan. That is better than carrying a list you no longer believe in.'], ['A chapter stays under 60%', 'Stop reading it. Watch or read a different explanation once, then explain it aloud to someone. Then 20 new questions. If it is still low, leave it for a week and come back.'], ['Your paper scores stand still', 'Look at your lost marks, not at your score. If most are things you did not know, go back to those chapters. If most are careless mistakes, slow down in Biology. If you run out of time, practise sets of 20 in 25 minutes.'], ['You have more time than planned', 'Do not start new books. Do more questions in Biology and Chemistry, where most of the exam comes from.']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`;
  const prog = () => { const n = p.wk.filter(isOn).length; $('.pw-bar i', m).style.width = n / p.W * 100 + '%'; $('#pwt').textContent = n ? `${n} of ${p.W} weeks finished` : 'Tick each week when you finish it. We save it in your account.'; };
  const save = async (q, back) => { try { D.done = (await planApi(q)).done || {}; } catch (e) { back(); c.oops(e); } prog(); };
  const draw = d => { const box = $('.pw-in', d), w = p.wk[+d.dataset.i]; if (d.open && !box.firstChild) box.innerHTML = inside(w); };
  const show = (i, y) => { const d = $(`.pw-w[data-i="${i}"]`, m); d.closest('.pw-st').open = true; d.open = true; draw(d); requestAnimationFrame(() => y != null ? scrollTo(0, y) : d.scrollIntoView({ block: 'start', behavior: calm() })); };
  $$('.pw-w', m).forEach(d => d.addEventListener('toggle', () => draw(d)));
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
  m.onclick = e => {
    const go = e.target.closest('[data-go]'); if (go) { e.preventDefault(); if (go.dataset.go === 'w0') return show(0); const x = $('#' + go.dataset.go, m); if (x.tagName === 'DETAILS') x.open = true; return x.scrollIntoView({ block: 'start', behavior: calm() }); }
    const b = e.target.closest('[data-k],[data-lec]'); if (!b || !m.contains(b) || !b.closest('.pw-in')) return; at = { i: b.closest('.pw-w').dataset.i, y: scrollY };
    if (b.dataset.lec) return c.openLec(+b.dataset.lec);
    const [subject, chapters] = BANK[b.dataset.k][b.dataset.j]; c.busy(b, () => c.begin({ kind: 'practice', subject, chapters, n: 10 }));
  };
  m.onchange = e => {
    const t = e.target, d = t.dataset;
    if (d.t) { td[d.t] = t.checked; try { localStorage.setItem(TK, JSON.stringify(td)); } catch {} }
    else if (d.w) { const on = t.checked, r = t.closest('.pw-w'); D.done = { ...D.done }; on ? D.done['w' + d.w] = 1 : delete D.done['w' + d.w]; r.classList.toggle('done', on); prog(); save({ week: d.w, on }, () => { on ? delete D.done['w' + d.w] : D.done['w' + d.w] = 1; t.checked = !on; r.classList.toggle('done', !on); }); }
    else if (d.s) { const v = t.value.trim().replace(',', '.'), was = D.done['s' + d.s] ?? ''; if (v && !(/^-?\d{1,2}(\.\d)?$/.test(v) && +v <= 90 && +v >= -24)) { t.value = was; return say('Write your score as a number up to 90, for example 47.3', true); } t.value = v; save({ paper: d.s, score: v }, () => t.value = was); }
  };
  $('#pwn').onclick = () => show(cur.i); $('#pwc').onclick = () => { Form(m, c); scrollTo(0, 0); };
  prog(); if (at) { const a = at; at = null; setTimeout(() => c.here() && show(a.i, a.y), 30); }
}

function Form(m, c) {
  m.onclick = m.onchange = null;
  const O = RM.ORDER, S = RM.SUB, t0 = today(), mon = RM.monday(t0), g = c.goal; let from = '', a = D.code && RM.decode('#' + D.code, t0);
  if (!a) { try { from = localStorage.getItem('isRmLast') || ''; } catch {} a = from && RM.decode('#' + from, t0); }
  const had = !!a, keep = D.code && a ? a.start : null; a ||= { start: mon, hr: 15, lv: 0, st: { bio: 1, chem: 1, phys: 1, math: 1, logic: 1 }, busy: [], country: '' };
  const starts = [0, 1, 3, 5, 9].map(n => RM.add(mon, 7 * n)); [a.start, keep].forEach(x => { if (x && !starts.some(d => +d === +x) && (keep || x > mon)) starts.push(x); }); starts.sort((x, y) => x - y); if (!starts.some(d => +d === +a.start)) a.start = mon;
  const ds = d => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(), seg = (k, v, on) => `<div class="seg" role="group" data-g="${k}">${v.map(([x, n, s]) => `<button type="button" data-v="${x}" aria-pressed="${String(x) === String(on)}">${n}${s ? `<span class="mute small"> ${s}</span>` : ''}</button>`).join('')}</div>`;
  const ticks = Object.keys(D.done).length;
  m.innerHTML = `<h1>${D.code ? 'Change your plan' : 'Make your plan'}</h1><p class="lead">${D.code ? 'Change what is different now and take the new plan.' : from && had ? 'We filled this in from your free roadmap. Check it and press the button.' : 'Six short questions. Then you get every week and every day until the exam.'}</p>
  <section class="card pw-f"><div class="stack">
  <div><label for="pwx0"><b>Where do you live now?</b></label><p class="mute small">It is the start of your map.</p><select class="in" id="pwx0"><option value="">Choose your country</option>${LANDS.map(x => `<option${x === a.country ? ' selected' : ''}>${x}</option>`).join('')}</select></div>
  <div><b>When do you start?</b>${seg('start', starts.map(d => [ds(d), (+d === +mon && mon <= t0 ? 'This week, ' : '') + 'Monday ' + long(d)]), ds(a.start))}</div>
  <div><b>How many hours a week can you study?</b><p class="mute small">Choose what you can keep up on a normal week, not on your best one.</p>${seg('hr', [[6, '6 hours'], [10, '10'], [15, '15'], [20, '20'], [25, '25'], [35, '35', 'full time']], a.hr)}</div>
  <div><b>Any months with little time?</b><p class="mute small">For example school exams. We halve the hours in those weeks. Leave it empty if there are none.</p><div class="seg" id="pwb"></div></div>
  <div><b>How much of the syllabus have you done?</b>${seg('lv', [[0, 'I start from zero'], [1, 'About half of it'], [2, 'All of it once']], a.lv)}</div>
  <div><b>How strong are you in each subject?</b>${O.map(k => `<div class="pw-l"><span>${S[k].n}</span>${seg('s_' + k, [[0, 'Weak'], [1, 'OK'], [2, 'Strong']], a.st[k])}</div>`).join('')}</div>
  </div>${ticks ? '<p class="tip" style="margin:20px 0 0">If you change something here, your week ticks and paper scores in the plan start again. Your practice results stay.</p>' : ''}<div class="row" style="margin-top:24px"><button class="btn" id="pws">${D.code ? 'Take the new plan' : 'Show my plan'}</button>${D.code ? '<button class="btn o" id="pwx">Cancel</button>' : ''}</div></section>`;
  const val = k => $(`[data-g="${k}"] [aria-pressed=true]`, m).dataset.v, start = () => { const [y, n, d] = val('start').split('-').map(Number); return RM.day(y, n, d); }; let off = new Set(a.busy);
  const months = () => { const s = start(), e = RM.readyFor(RM.examYear(s)), v = []; let d = RM.day(s.getFullYear(), s.getMonth() + (s.getDate() > 20 ? 1 : 0), 1); while (RM.diff(d, e) > 20 && v.length < 11) { v.push(d.getMonth()); d = RM.day(d.getFullYear(), d.getMonth() + 1, 1); } off = new Set([...off].filter(x => v.includes(x))); $('#pwb').innerHTML = v.map(x => `<button type="button" data-b="${x}" aria-pressed="${off.has(x)}">${RM.MONTH[x]}</button>`).join(''); }; months();
  $('.pw-f', m).onclick = e => { const b = e.target.closest('.seg button'); if (!b) return; if (b.dataset.b) { const x = +b.dataset.b; off.has(x) ? off.delete(x) : off.add(x); b.setAttribute('aria-pressed', off.has(x)); return; } $$('button', b.parentElement).forEach(x => x.setAttribute('aria-pressed', x === b)); if (b.parentElement.dataset.g === 'start') months(); };
  if ($('#pwx')) $('#pwx').onclick = () => PlanPage(m, c);
  $('#pws').onclick = e => c.busy(e.target, async () => {
    const st = {}; O.forEach(k => st[k] = +val('s_' + k));
    const code = RM.code({ ap: g.eu ? 'eu' : 'non_eu', start: start(), hr: +val('hr'), lv: +val('lv'), st, busy: [...off].sort((x, y) => x - y), uni: RM.UNI[g.uni] ? g.uni : '', country: $('#pwx0').value });
    take(await planApi({ code })); if (!c.here()) return; await PlanPage(m, c); scrollTo(0, 0);
  });
}
