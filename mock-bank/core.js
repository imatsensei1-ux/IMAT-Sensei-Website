// Shared by the student app and the admin page: login, requests and small helpers.
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const URL_ = LOCAL ? location.origin : 'https://qslsmkwjtwvjjaeclahy.supabase.co';
const KEY = 'sb_publishable_OVo46Bfj1_WYxkGcQz0ALA_-WpL5PIC';
const mem = {};
export const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('mb-' + k)); } catch { return mem[k] ?? null; } },
  set(k, v) { mem[k] = v; try { v == null ? localStorage.removeItem('mb-' + k) : localStorage.setItem('mb-' + k, JSON.stringify(v)); } catch {} }
};
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
export const num = n => Number(n ?? 0).toLocaleString('en-GB');
export const plural = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`;
export const day = (d, o = { day: 'numeric', month: 'short' }) => new Date(d).toLocaleDateString('en-GB', o);
const utc = () => Date.parse(new Date().toISOString().slice(0, 10));
export const inDays = d => Math.round((Date.parse(String(d).slice(0, 10)) - utc()) / 864e5);
export const ago = d => { if (String(d).length === 10) { const n = -inDays(d); return n < 1 ? 'today' : n < 2 ? 'yesterday' : n < 30 ? n + ' days ago' : day(d); } const x = (Date.now() - new Date(d)) / 864e5; return x < 1 / 24 ? 'just now' : x < 1 ? Math.floor(x * 24) + ' h ago' : x < 2 ? 'yesterday' : x < 30 ? Math.floor(x) + ' days ago' : day(d); };
export const clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
export const mins = ms => { const m = Math.round(ms / 6e4); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };

let S = store.get('session'), refreshing = null;
const keep = r => { S = { at: r.access_token, rt: r.refresh_token, exp: Date.now() + (r.expires_in - 60) * 1e3, user: r.user }; store.set('session', S); return S; };
async function call(path, body, method = 'POST', token = S?.at) {
  let r;
  try {
    r = await fetch(URL_ + path, { method, keepalive: path.endsWith('mb_sales'), headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch { throw Object.assign(new Error('offline'), { code: 'offline' }); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.message || j.msg || j.error_description || 'error'), { code: j.error_code || j.message || j.msg || 'error', status: r.status });
  return j;
}
async function fresh() {
  if (!S) throw Object.assign(new Error('signed_out'), { code: 'signed_out' });
  if (Date.now() < S.exp) return;
  refreshing ||= call('/auth/v1/token?grant_type=refresh_token', { refresh_token: S.rt }, 'POST', null).then(keep).catch(e => { if (e.code !== 'offline') { S = null; store.set('session', null); e.code = 'signed_out'; } throw e; }).finally(() => refreshing = null);
  await refreshing;
}
export const auth = {
  get user() { return S?.user; },
  async signIn(email, password) { return keep(await call('/auth/v1/token?grant_type=password', { email, password }, 'POST', null)); },
  async signOut() { try { await call('/auth/v1/logout', {}); } catch {} S = null; store.set('session', null); },
  forgot: (email, page, name) => call('/functions/v1/password-link', { email, page, name, at: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) }, 'POST', null),
  // the emailed link ends in #reset=… or, for a new account, #start=…; it is used only when the password is saved
  resetToken() { const t = /^#(reset|start)=([\w-]{20,200})$/.exec(location.hash); if (!t) return; history.replaceState(null, '', location.pathname); return { token: t[2], first: t[1] === 'start' }; },
  async useReset(t) { return keep(await call('/auth/v1/verify', { type: 'recovery', token_hash: t }, 'POST', null)); },
  async password(password) { await fresh(); return call('/auth/v1/user', { password }, 'PUT'); },
  level() { try { return JSON.parse(atob(S.at.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).aal; } catch { return S?.aal; } },
  async factors() { await fresh(); return (await call('/auth/v1/user', undefined, 'GET')).factors || []; },
  async enrol() { await fresh(); return call('/auth/v1/factors', { friendly_name: 'IMAT Sensei admin ' + Date.now().toString(36), factor_type: 'totp', issuer: 'IMAT Sensei' }); },
  async verify(id, code) { await fresh(); const c = await call(`/auth/v1/factors/${id}/challenge`, {}); keep(await call(`/auth/v1/factors/${id}/verify`, { challenge_id: c.id, code })); S.aal = 'aal2'; store.set('session', S); }
};
export const device = () => { let d = store.get('device'); if (!d) { d = (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)); store.set('device', d); } return d; };
export const label = () => { const u = navigator.userAgent, o = /iPhone|iPad/.exec(u)?.[0] || (/Android/.test(u) ? 'Android phone' : /Windows/.test(u) ? 'Windows computer' : /Mac/.test(u) ? 'Mac' : 'Computer'); return `${o}, ${/Edg/.test(u) ? 'Edge' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Firefox/.test(u) ? 'Firefox' : 'Safari'}`; };
export const mb = async (a, p = {}) => { await fresh(); return call('/rest/v1/rpc/mb', { a, d: device(), p }); };
export const lectureVideo = async l => { await fresh(); return call('/functions/v1/lecture-video', { d: device(), l }); };
export const lectures = async (p = {}) => { await fresh(); return call('/rest/v1/rpc/mb_lectures', { d: device(), ...p }); };
export const planApi = async p => { await fresh(); return call('/rest/v1/rpc/mb_plan', { d: device(), p }); };
export const admin = async (a, p = {}) => { await fresh(); return call('/rest/v1/rpc/mb_admin', { a, p }); };
export const sales = async (a, p = {}) => { await fresh(); return call('/rest/v1/rpc/mb_sales', { a, p }); };

export const figure = q => q.f ? `<img class="fig" alt="${esc(q.fa || 'Diagram for this question')}" src="data:image/svg+xml,${encodeURIComponent(q.f)}">` : '';
export const say = (t, bad) => { let e = $('#say'); if (!e) { document.body.insertAdjacentHTML('beforeend', '<div id="say" role="status"></div>'); e = $('#say'); } e.textContent = t; e.className = bad ? 'on bad' : 'on'; clearTimeout(say.t); say.t = setTimeout(() => e.className = '', 3600); };
export function sheet(html, cls = '') {
  const d = document.createElement('dialog'); d.className = cls; d.innerHTML = html; document.body.append(d);
  d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.showModal(); return d;
}
export const theme = v => { if (v !== undefined) store.set('theme', v); const t = store.get('theme'); t ? document.documentElement.dataset.theme = t : delete document.documentElement.dataset.theme; return t; };
theme();
// small line/bar charts drawn as SVG
export function line(pts, { max, min = 0, h = 190, marks = [], unit = '' }) {
  const w = Math.max(300, Math.min(640, innerWidth - 76)), l = 34, b = 26, t = 12, x = i => l + (w - l - 14) * (pts.length > 1 ? i / (pts.length - 1) : .5), y = v => t + (h - t - b) * (1 - (v - min) / (max - min));
  const g = [min, min + (max - min) / 2, max].map(v => `<line x1="${l}" x2="${w - 8}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${l - 7}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const m = marks.map(([v, n, c]) => `<line x1="${l}" x2="${w - 8}" y1="${y(v)}" y2="${y(v)}" class="mark ${c || ''}"/>`).join('');
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(pts.map(p => p.n + ' ' + p.v + unit).join(', '))}">${g}${m}<polyline points="${pts.map((p, i) => x(i) + ',' + y(p.v)).join(' ')}"/>${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="5"/><text x="${x(i)}" y="${y(p.v) - 11}" text-anchor="middle" class="val">${p.v}</text><text x="${x(i)}" y="${h - 6}" text-anchor="middle">${esc(p.n)}</text>`).join('')}</svg>${marks.length ? `<div class="lvk">${marks.map(([, n, c]) => `<span><i class="mkk ${c || ''}"></i>${esc(n)}</span>`).join('')}</div>` : ''}`;
}
/* days without practice still get a place on the chart */
export const fill = (rows, n) => { const m = Object.fromEntries((rows || []).map(r => [r.d, r])); return Array.from({ length: n }, (_, i) => { const d = new Date(utc() - (n - 1 - i) * 864e5).toISOString().slice(0, 10); return m[d] || { d, n: 0, ok: 0 }; }); };
export const bars = (rows, k = 'n') => { const m = Math.max(1, ...rows.map(r => r[k])); return `<div class="bars" role="img" aria-label="${esc(rows.map(r => day(r.d) + ': ' + r[k]).join(', '))}">${rows.map(r => `<i title="${esc(day(r.d))}: ${num(r[k])}" style="height:${r[k] ? Math.max(6, 100 * r[k] / m) : 2}%"${r[k] ? '' : ' class="z"'}></i>`).join('')}</div>`; };

/* a "Show" button inside every password field, so a typing slip can be seen */
export const peek = () => $$('input[type=password]').forEach(i => { const b = document.createElement('button'); b.type = 'button'; b.className = 'peek'; b.textContent = 'Show'; i.parentElement.append(b); b.onclick = () => { const on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? 'Hide' : 'Show'; i.focus(); }; });
/* the most common slips after the @ */
const SLIP = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.cm': 'gmail.com', 'gnail.com': 'gmail.com', 'gmaill.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'iclod.com': 'icloud.com', 'icloud.con': 'icloud.com' };
const typo = m => { const [a, d = ''] = m.split('@'); return SLIP[d.toLowerCase()] ? a + '@' + SLIP[d.toLowerCase()] : m; };
/* forgot and reset password, shared by both login pages */
export function resetPages({ gate, login, boot, page, min }) {
  const err = t => { $('#er').textContent = t; $('#er').hidden = !t; $('.btn').disabled = false; };
  return {
    ask(email = '') {
      gate(`<form id="f"><h1>Reset your password</h1><p class="mute">We’ll email you a link to choose a new one.</p><label class="field">Email<input id="em" type="email" autocomplete="username" required value="${esc(email)}"></label><p class="err" id="er" role="alert" hidden></p><button class="btn">Send the link</button><button type="button" class="link" id="bk">Back to log in</button></form>`);
      $('#bk').onclick = () => login();
      $('#f').onsubmit = async e => { e.preventDefault(); $('.btn').disabled = true; const m = $('#em').value.trim(); try { await auth.forgot(m, page); store.set('email', m); login('If this email has an account, the link is on its way. It works once, for one hour. If you asked more than once, use the newest email. Check your spam folder too.'); } catch (x) { err(x.code === 'offline' ? 'No internet connection. Check it and try again.' : 'That didn’t work. Try again in a minute.'); } };
    },
    join(email = '') {
      gate(`<form id="f"><h1>Create your account</h1><p class="mute">We’ll email you a link to choose your password.</p><p class="tip"><b>Use your main email,</b> the one you check every day. Use the same one everywhere with IMAT Sensei, so your access, results and updates stay together.</p><label class="field">Your name<input id="nm" autocomplete="name" minlength="2" maxlength="60" required></label><label class="field">Your main email<input id="em" type="email" autocomplete="email" required value="${esc(email)}"></label><p class="err" id="er" role="alert" hidden></p><button class="btn">Send the link</button><button type="button" class="link" id="bk">Back to log in</button><p class="small mute">Already paid with a different email? That is fine. Create the account with your main one and <a href="https://wa.me/923710790790?text=${encodeURIComponent('Hello, I paid with one email and made my account with another. I paid with:  My account email is: ')}" target="_blank" rel="noopener">tell us both</a>.</p><p class="small mute">An account is free. Practice opens when you join a program or buy the mock bank.</p></form>`);
      $('#bk').onclick = () => login();
      let told = ''; $('#f').onsubmit = async e => { e.preventDefault(); const m = $('#em').value.trim(), fix = typo(m); if (fix !== m && told !== m) { told = m; $('#em').value = fix; return err('Did you mean ' + fix + '? We changed it for you. Check it and press the button again.'); } $('.btn').disabled = true; try { await auth.forgot(m, 'join', $('#nm').value.trim()); store.set('email', m); login('Check your email. Open the link to choose your password, then you’re in. It works once, for one hour. If you don’t see it, look in your spam folder.'); } catch (x) { err({ offline: 'No internet connection. Check it and try again.', bad_email: 'That email doesn’t look right. Check the spelling.', bad_name: 'Type your name, at least two letters.', limit: 'You asked several times. Use the newest email, or try again in an hour.', busy: 'We can’t send more emails today. Message us on WhatsApp and we’ll help you.' }[x.code] || 'That didn’t work. Try again in a minute.'); } };
    },
    choose({ token, first }) {
      let used = false, factor = null;
      gate(`<form id="f"><h1>${first ? 'Choose your password' : 'Choose a new password'}</h1>${store.get('email') ? `<p class="mute">For ${esc(store.get('email'))}</p><input type="email" autocomplete="username" value="${esc(store.get('email'))}" hidden>` : ''}<label class="field">${first ? 'Password' : 'New password'}<input id="pw" type="password" autocomplete="new-password" minlength="${min}" required></label><p class="small mute">At least ${min} characters. Use one you don’t use anywhere else.</p><label class="field" id="cf" hidden>6-digit code from your authenticator app<input id="c" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,7}"></label><p class="err" id="er" role="alert" hidden></p><button class="btn">Save the password</button></form>`); peek();
      $('#f').onsubmit = async e => {
        e.preventDefault(); $('.btn').disabled = true; $('#er').hidden = true;
        try {
          if (!used) { await auth.useReset(token); used = true; factor = (await auth.factors()).find(f => f.status === 'verified'); if (factor) { $('#cf').hidden = false; $('#c').required = true; $('#c').focus(); return err('This account has a second step. Type the code from your app too.'); } }
          if (factor) { try { await auth.verify(factor.id, $('#c').value.replace(/\s/g, '')); factor = null; $('#cf').hidden = true; $('#c').required = false; } catch { return err('That code wasn’t right. Wait for the next one and try again.'); } }
          await auth.password($('#pw').value); if (auth.user?.email) store.set('email', auth.user.email);
        } catch (x) {
          if (!used && x.code !== 'offline') { login('This link was already used or is more than an hour old, so nothing was changed. If you saved a password with it before, log in with that one. If not, press “Forgot your password?” for a new link.'); return; }
          err({ offline: 'No internet connection. Check it and try again.', same_password: 'That is your old password. Choose a different one.', weak_password: 'That password is too easy to guess. Choose a longer one.' }[x.code] || 'The password wasn’t saved. Try again.'); return;
        }
        boot(first ? 'Your account is ready.' : 'Your new password is saved.');
      };
    }
  };
}
