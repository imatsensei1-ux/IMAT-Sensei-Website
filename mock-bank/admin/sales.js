/* Sales list: who to message today. Pressing the green button opens WhatsApp and saves the step by itself. */
import openGuide, { PRACTICE, numbers, FOLLOW_JOB, followUp } from './playbook.js?v=p31dec';
import { $, $$, esc, num, plural, day, ago, sales as send, say, sheet } from '../core.js?v=d982641f65';
const STAGE = { new: 'New', messaged: 'Waiting for a reply', replied: 'Replied', call: 'Call booked', offer: 'Deciding', paid: 'Paid', not_now: 'Not now', stop: 'Do not message' };
const TOOL = { free_book: 'Free book', roadmap: 'Roadmap', diagnostic: 'Diagnostic' };
const PROGRAMS = [['private', 'Private', 799], ['elite', 'Elite', 599], ['complete', 'Complete', 299], ['mock', 'Mock bank', 129], ['books', 'Books', 69]];
const NEW_A_DAY = 20, ORDER = ['call', 'replied', 'offer', 'paid', 'new', 'messaged', 'not_now'], SEATS = 5, STEP = 10;
const first = p => String(p.name || '').trim().split(/\s+/)[0] || 'there';
const when = d => day(d + 'T12:00:00', { weekday: 'short', day: 'numeric', month: 'short' });
const add = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

/* the words come from the sales playbook; they can be changed in WhatsApp before sending */
function words(p) {
  const n = first(p), t = p.tools || [];
  if (p.stage === 'new') {
    const now = new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10), ny = now >= '2027-01-01' && now <= '2027-01-07' ? 'Happy New Year! ' : '', weak = { 'Reading skills': 'reading', 'Problem solving': 'problem solving', 'Physics and maths': 'physics and maths' }[p.weak] || String(p.weak || '').toLowerCase(), sub = { bio: 'biology', chem: 'chemistry', phys: 'physics and maths', logic: 'logic' }[p.subject];
    return `Hi ${n}, this is Yousaf from IMAT Sensei. ${ny}` + (p.estimate && +p.estimate < 30 ? `You finished the diagnostic, so now we know where to start${weak ? ': ' + weak : ''}. Have you already begun studying for the IMAT, or are you just starting?`
      : p.estimate ? `I saw your diagnostic: about ${+p.estimate} out of 90.${weak ? ` You lost the most in ${weak}.` : ' Well done for finishing it.'} Which university are you aiming for?`
      : t.includes('roadmap') ? `You made your IMAT roadmap${sub ? ` and chose ${sub} as your weakest subject. What do you find difficult about it?` : ', that is a good start. What is the hardest part for you right now?'}`
      : p.book ? 'Did the free Biology book arrive in your email?' : 'Thank you for asking for the free Biology book. When are you planning to sit the IMAT?');
  }
  if (p.stage === 'messaged' || p.stage === 'offer') return followUp(p, n);
  if (p.stage === 'call' && p.missed) return `Hi ${n}, looks like we got our wires crossed, it happens. Would today or tomorrow be better for our call?`;
  if (p.stage === 'paid') return p.step ? `Hi ${n}, you’re exactly the kind of student I like teaching. Who else do you know preparing for the IMAT? If you like, make a small group with the three of us and I’ll take it from there.` : `Hi ${n}, how are the first days going? What did you finish, and what confused you?`;
  if (p.stage === 'not_now') return `Hi ${n}, how is your IMAT preparation going? Is there anything I can help you with?`;
  return '';
}
const JOB = p => p.stage === 'new' ? 'Say hello' : p.stage === 'messaged' || p.stage === 'offer' ? FOLLOW_JOB[Math.min(3, Math.max(0, p.step - 1))] : p.stage === 'replied' ? 'Continue the chat' : p.stage === 'call' ? (p.missed ? 'Offer a new time' : 'Call today') : p.stage === 'paid' ? (p.step ? 'Ask who else is preparing' : 'Ask how the first days went') : 'Check in again';
const link = p => { const t = words(p), w = String(p.whatsapp || '').replace(/\D/g, '').replace(/^0(3\d{9})$/, '92$1'); return w ? `https://wa.me/${w}${t ? '?text=' + encodeURIComponent(t) : ''}` : p.email ? `mailto:${encodeURIComponent(p.email).replace('%40', '@')}?subject=${encodeURIComponent('Your IMAT preparation')}&body=${encodeURIComponent(t)}` : ''; };

export default async function (m, { busy, oops, badge }) {
  let all = [], today = '', firsts = 0, tab = 'today', q = '', shown = STEP;
  m.innerHTML = `<div class="row sp"><h1>Sales</h1><button class="btn o" id="ad">Add a person</button></div><p class="lead">Press the green button and send the message. The list remembers it and tells you when to write again.</p><p class="card prac small"><b>Practise today:</b> ${PRACTICE[new Date().getDay()]}</p><div id="undo" role="status"></div><div class="kpi" id="kp"></div><div class="tabs" id="tb"></div><div class="find" id="fd" hidden><input class="in" id="q" type="search" placeholder="Search name, email or number" aria-label="Search name, email or number"></div><div id="ls"></div>`;
  const load = async () => { const x = await send('list'); all = x.items; today = x.today; firsts = +x.first_today || 0; for (const y of all) y.missed = y.stage === 'call' && y.step >= 9; draw(); };
  const heat = p => (p.whatsapp ? 1000 : 0) + (p.tools || []).length * 100 + (+p.estimate || 0);
  /* at most 20 first messages a day: WhatsApp can block a number that writes to many new people at once */
  const cap = a => { const left = Math.max(0, NEW_A_DAY - firsts); let i = 0; return a.filter(p => p.stage !== 'new' || i++ < left); };
  const pick = () => tab === 'today' ? cap(list()) : list();
  const list = () => all.filter(p => tab === 'today' ? p.due : tab === 'all' ? !q || [p.name, p.email, p.whatsapp].some(v => String(v || '').toLowerCase().includes(q)) : p.stage === tab && !(p.stage === 'new' && (p.student || p.stopped)))
    .sort((a, b) => tab === 'today' ? ORDER.indexOf(a.stage) - ORDER.indexOf(b.stage) || (a.stage === 'new' ? heat(b) - heat(a) : 0) || String(a.next_on).localeCompare(b.next_on) : tab === 'paid' ? String(b.paid_on).localeCompare(a.paid_on) : tab === 'all' || tab === 'new' ? 0 : String(a.next_on).localeCompare(b.next_on));
  function draw() {
    const n = s => all.filter(p => p.stage === s && !(s === 'new' && (p.student || p.stopped))).length, nw = all.filter(p => p.due && p.stage === 'new').length, due = all.filter(p => p.due && p.stage !== 'new').length + Math.min(nw, Math.max(0, NEW_A_DAY - firsts)), paid = all.filter(p => p.stage === 'paid'), seats = paid.filter(p => p.program === 'private').length; badge(due);
    const asked = all.filter(p => p.last_at || p.stage !== 'new').length, back = n('replied') + n('call') + n('offer') + paid.length;
    $('#kp').innerHTML = [[num(due), 'to do today'], [asked ? `${back} of ${asked}` : '–', 'people you wrote to who answered'], [`€${num(paid.reduce((s, p) => s + +(p.amount || 0), 0))}`, plural(paid.length, 'sale')], [`${seats} of ${SEATS}`, seats >= SEATS ? 'Private seats sold: raise the price' : 'Private seats sold at €799']].map(([v, l]) => `<div class="card"><b>${v}</b><span class="mute small">${l}</span></div>`).join('');
    $('#tb').innerHTML = [['today', 'Today', due], ['replied', 'Replied', n('replied')], ...(n('call') ? [['call', 'Calls', n('call')]] : []), ['offer', 'Deciding', n('offer')], ['messaged', 'Waiting', n('messaged')], ['new', 'New', n('new')], ['paid', 'Paid', paid.length], ['not_now', 'Not now', n('not_now')], ['all', 'Everyone', all.length], ['numbers', 'Numbers', '']].map(([k, t, c]) => `<button data-k="${k}" aria-pressed="${k === tab}">${t} ${c}</button>`).join('');
    $('#fd').hidden = tab !== 'all'; rows();
  }
  function rows() {
    if (tab === 'numbers') { $('#ls').innerHTML = '<p class="mute">Loading</p>'; send('numbers').then(x => { if (tab === 'numbers') $('#ls').innerHTML = numbers(x); }).catch(oops); return; }
    const a = pick(), left = a.length - shown;
    $('#ls').innerHTML = a.length ? a.slice(0, shown).map(card).join('') + (left > 0 ? `<p style="text-align:center"><button class="btn o" id="mo">Show more (${left} left)</button></p>` : '') : `<div class="card empty2"><h2>${tab === 'today' ? 'All done for today' : 'Nobody here yet'}</h2><p class="mute">${tab === 'today' ? (all.some(p => p.due && p.stage === 'new') ? 'You sent 20 first messages today. The next 20 students appear tomorrow.' : 'Nobody needs a message right now. New sign-ups appear here by themselves.') : 'People move here when you press the buttons on their card.'}</p></div>`;
    const mo = $('#mo'); if (mo) mo.onclick = () => { shown += STEP; rows(); };
  }
  const about = p => [p.country, { eu: 'EU', non_eu: 'Non-EU' }[p.eu], ...(p.tools || []).map(t => (TOOL[t] || t) + (t === 'diagnostic' && p.estimate ? ` ${+p.estimate}/90` : '')), p.added ? 'added by you' : 'signed up ' + ago(p.seen_at)].filter(Boolean).map(esc).join(' · ');
  function card(p) {
    const h = link(p), wa = !!p.whatsapp, can = h && !p.stopped, b = (s, t) => p.stage === s ? '' : `<button class="btn o sm" data-s="${s}">${t}</button>`;
    return `<section class="card sale" data-w="${esc(p.who)}"><div class="row sp top"><div><b class="nm">${esc(p.name || 'No name')}</b><p class="small mute">${about(p)}</p></div><span class="pill s-${p.stage}">${p.student && p.stage === 'new' ? 'Student' : STAGE[p.stopped ? 'stop' : p.stage]}</span></div>
    ${p.note ? `<p class="nt">${esc(p.note)}</p>` : ''}${p.stage === 'paid' ? `<p class="small buy">${esc((PROGRAMS.find(x => x[0] === p.program) || [, 'Program'])[1])}, €${num(p.amount)}, on ${when(p.paid_on)}</p>` : ''}
    ${p.stopped ? '<p class="small mute">Asked to stop. Please do not message.</p>' : `<div class="go">${can ? `<a class="btn wa" href="${esc(h)}" target="_blank" rel="noopener" data-go>${p.due ? JOB(p) + (wa ? ' on WhatsApp' : ' by email') : wa ? 'Open WhatsApp' : 'Write an email'}</a>` : ''}${p.due ? '' : p.next_on ? `<span class="small mute">Next: ${when(p.next_on)}</span>` : ''}</div>`}
    ${p.stage === 'call' && p.due && !p.missed && !p.stopped ? '<div class="row acts"><button class="btn sm" data-c="yes">They came</button><button class="btn o sm" data-c="no">Didn’t come</button></div>' : ''}<div class="row acts">${p.stopped ? '' : '<button class="btn o sm" data-g>What do I say?</button>'}${p.stopped || p.stage === 'paid' ? '' : b('replied', 'Replied') + (p.missed ? '<button class="btn o sm" data-s="call">New call day</button>' : '') + b('offer', 'Deciding') + b('paid', 'Paid') + b('not_now', 'Not now')}<button class="link" data-m>Notes and more</button></div></section>`;
  }
  const find = el => all.find(p => p.who === el.closest('.sale')?.dataset.w);
  const saved = (p, t) => { $('#undo').innerHTML = `<div class="card und"><span>${t}</span><button class="btn o sm">Undo</button></div>`; $('#undo button').onclick = e => busy(e.target, async () => { await send('undo', { who: p.who }); $('#undo').innerHTML = ''; await load(); }); clearTimeout(saved.t); saved.t = setTimeout(() => { const u = $('#undo'); if (u) u.innerHTML = ''; }, 20000); };
  const change = async (p, s, x = {}) => { const r = await send('stage', { who: p.who, stage: s, ...x }); await load(); saved(p, `${esc(p.name)}: ${STAGE[s].toLowerCase()}.${r.next_on ? ` Next: ${when(r.next_on)}.` : ''}`); };
  $('#tb').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.k; shown = STEP; q = ''; $('#q').value = ''; draw(); } };
  $('#q').oninput = e => { q = e.target.value.trim().toLowerCase(); shown = STEP; rows(); };
  $('#ls').onclick = e => {
    const p = find(e.target); if (!p) return; const g = e.target.closest('[data-go]'), s = e.target.closest('[data-s]')?.dataset.s;
    if (g) { if (!p.due && p.stage !== 'new') return; /* the link opens by itself; this only saves the step */ send('sent', { who: p.who }).then(async r => { await load(); saved(p, `Saved for ${esc(p.name)}.${r.next_on ? ` Next message: ${when(r.next_on)}.` : ''} Didn’t send it?`); }).catch(oops); return; }
    const cm = e.target.closest('[data-c]')?.dataset.c; if (cm) return busy(e.target, async () => { await send('call_done', { who: p.who, came: cm }); await load(); saved(p, cm === 'yes' ? `${esc(p.name)} came to the call. How did it end?` : `Missed call saved. Offer ${esc(p.name)} a new time.`); if (cm === 'yes') guide(all.find(x => x.who === p.who), 'end'); });
    if (e.target.closest('[data-g]')) return guide(p);
    if (s === 'call') return ask(p); if (s === 'paid') return pay(p); if (s) return busy(e.target, () => change(p, s)); if (e.target.closest('[data-m]')) more(p);
  };
  const guide = (p, at) => openGuide(p, at, { send, sheet, say, oops, busy, change, ask, pay });
  function ask(p) { const d = sheet(`<h2>When is the call with ${esc(first(p))}?</h2><p class="mute">Today or tomorrow is best. If a parent helps decide, ask them to join.</p><form class="stack"><label class="field">Day<input type="date" min="${today}" value="${add(today, 1)}" required></label><div class="row" style="justify-content:flex-end"><button type="button" class="btn o" data-close>Cancel</button><button class="btn">Save the call</button></div></form>`); $('form', d).onsubmit = e => { e.preventDefault(); busy($('form .btn:not(.o)', d), async () => { await change(p, 'call', { next_on: $('input', d).value }); d.close(); }); }; }
  function pay(p) {
    const d = sheet(`<h2>What did ${esc(first(p))} buy?</h2><form class="stack"><div class="seg" id="pg">${PROGRAMS.map(([k, n, v], i) => `<button type="button" data-p="${k}" data-v="${v}" aria-pressed="${i === 2}">${n} €${v}</button>`).join('')}</div><label class="field">Amount paid (€)<input type="number" min="0" max="5000" step="0.01" value="299" inputmode="decimal" required></label><div class="row" style="justify-content:flex-end"><button type="button" class="btn o" data-close>Cancel</button><button class="btn">Save the sale</button></div></form>`); let k = 'complete';
    $('#pg', d).onclick = e => { const b = e.target.closest('button'); if (!b) return; k = b.dataset.p; $$('#pg button', d).forEach(x => x.setAttribute('aria-pressed', x === b)); $('input', d).value = b.dataset.v; };
    $('form', d).onsubmit = e => { e.preventDefault(); busy($('form > .row .btn:not(.o)', d), async () => { await change(p, 'paid', { program: k, amount: $('input', d).value }); d.close(); }); };
  }
  function more(p) {
    const d = sheet(`<h2>${esc(p.name)}</h2><p class="small mute">${[p.whatsapp, p.email].filter(Boolean).map(esc).join('<br>')}</p><form class="stack"><label class="field">Notes<textarea maxlength="1000" placeholder="Score, goal, what is in the way, who decides">${esc(p.note || '')}</textarea></label>${p.stage === 'new' || p.stopped ? '' : `<label class="field">Next message on<input type="date" value="${p.next_on || ''}"></label>`}<div class="row sp">${p.added && p.stage !== 'paid' ? '<button type="button" class="link" data-x="remove">Remove</button>' : p.stopped ? (p.stage === 'stop' ? '<button type="button" class="link" data-x="new">Allow messages again</button>' : '<span></span>') : p.stage === 'paid' ? '<button type="button" class="link" data-x="replied">Not a sale</button>' : '<button type="button" class="link" data-x="stop">Asked me to stop</button>'}<span class="row"><button type="button" class="btn o" data-close>Cancel</button><button class="btn">Save</button></span></div></form>`);
    $('form', d).onsubmit = e => { e.preventDefault(); const t = $('input[type=date]', d); busy($('form .btn:not(.o)', d), async () => { await send('edit', { who: p.who, note: $('textarea', d).value, ...(t ? { next_on: t.value } : {}) }); d.close(); await load(); say('Saved.'); }); };
    const x = $('[data-x]', d); if (x) x.onclick = () => busy(x, async () => { if (x.dataset.x === 'remove') { await send('remove', { who: p.who }); await load(); say('Removed.'); } else await change(p, x.dataset.x); d.close(); });
  }
  $('#ad').onclick = () => {
    const d = sheet('<h2>Add a person</h2><p class="mute">For students who wrote to you first on WhatsApp or Instagram.</p><form class="stack"><label class="field">Name<input id="an" maxlength="80" required></label><label class="field">WhatsApp number, with country code<input id="aw" type="tel" placeholder="+92 300 1234567" maxlength="24" required></label><label class="field">Note (optional)<input id="at" maxlength="300"></label><label class="sw"><input id="af" type="checkbox"> A friend sent them</label><p class="err" role="alert" hidden>Check the number. It needs the country code.</p><div class="row" style="justify-content:flex-end"><button type="button" class="btn o" data-close>Cancel</button><button class="btn">Add</button></div></form>');
    $('form', d).onsubmit = async e => { e.preventDefault(); const b = $('form .btn:not(.o)', d), w = $('#aw', d).value.trim(); $('.err', d).hidden = true; if (!/^(\+|00)/.test(w)) { $('.err', d).hidden = false; return; } b.disabled = true; try { const r = await send('add', { name: $('#an', d).value.trim(), whatsapp: w, note: $('#at', d).value.trim(), friend: $('#af', d).checked ? 'yes' : '' }); d.close(); await load(); say(r.known ? 'Already on your list.' : 'Added.'); } catch (x) { if (x.code === 'bad_person') $('.err', d).hidden = false; else oops(x); b.disabled = false; } };
  };
  await load();
}
