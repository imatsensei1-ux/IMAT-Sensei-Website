/* IMAT Sensei: saves contact details from the free tools into Supabase (table "leads").
   Visitors can only add a row; nobody can read the list except the owner in the Supabase dashboard. */
(function () {
  var URL = 'https://qslsmkwjtwvjjaeclahy.supabase.co/rest/v1/leads';
  var KEY = 'sb_publishable_OVo46Bfj1_WYxkGcQz0ALA_-WpL5PIC';
  var COUNTRIES = ['Pakistan', 'India', 'Egypt', 'Algeria', 'Morocco', 'Tunisia', 'Nigeria', 'Bangladesh', 'Iran', 'Turkey', 'Saudi Arabia', 'United Arab Emirates', 'Sri Lanka', 'Nepal', 'Italy', 'Other EU country', 'Other'];
  var DIAL = { Pakistan: '92', India: '91', Egypt: '20', Algeria: '213', Morocco: '212', Tunisia: '216', Nigeria: '234', Bangladesh: '880', Iran: '98', Turkey: '90', 'Saudi Arabia': '966', 'United Arab Emirates': '971', 'Sri Lanka': '94', Nepal: '977', Italy: '39' };
  /* Turns what people type into +<country code><number>. Returns '' when it cannot be a real number. */
  function phone(t, country) {
    var n = t.replace(/[^\d+]/g, ''), c = DIAL[country]; n = n.replace(/^00/, '+');
    if (n[0] !== '+') { if (!c || (c === '39' && n[0] === '0')) return ''; n = n.indexOf(c) === 0 && n.length >= c.length + 8 ? '+' + n : '+' + c + n.replace(/^0+/, ''); }
    n = '+' + n.slice(1).replace(/\+/g, '').replace(/^(92|91|20|213|212|216|234|880|98|90|966|971|94|977)0+/, '$1');
    if (!/^\+[1-9]\d{8,14}$/.test(n) || /(\d)\1{6}|12345678|1234567$|7654321/.test(n)) return '';
    if (/^\+92/.test(n) && !/^\+923\d{9}$/.test(n)) return ''; if (/^\+91/.test(n) && !/^\+91[6-9]\d{9}$/.test(n)) return '';
    return n;
  }
  var BIG = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com'], REAL = ['mail.com', 'ymail.com', 'email.com', 'live.com', 'proton.me', 'protonmail.com', 'hotmail.it', 'libero.it'];
  function near(a, b) {            /* one wrong, missing, extra or swapped letter */
    if (a === b || Math.abs(a.length - b.length) > 1) return false; var i = 0, j = 0;
    while (i < a.length && a[i] === b[i]) i++; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    var x = a.length - i - j, y = b.length - i - j; return (x < 2 && y < 2) || (x === 2 && y === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]);
  }
  function suggest(em) { var p = em.split('@'), d = p[1].toLowerCase(); if (REAL.indexOf(d) >= 0) return em; for (var k = 0; k < BIG.length; k++) if (near(d, BIG[k])) return p[0] + '@' + BIG[k]; return em.replace(/\.con$/i, '.com'); }
  /* Asks the internet's address book whether the part after the @ exists. If that cannot be checked, the address is accepted. */
  function exists(em) {
    var d = em.split('@')[1].toLowerCase(); if (BIG.concat(REAL).indexOf(d) >= 0 || !window.fetch) return Promise.resolve(true);
    return Promise.race([fetch('https://dns.google/resolve?type=MX&name=' + encodeURIComponent(d)).then(function (r) { return r.json(); }).then(function (j) { return j.Status !== 3 && !(j.Answer || []).some(function (x) { return /^0 \.$/.test(x.data); }); }).catch(function () { return true; }), new Promise(function (ok) { setTimeout(function () { ok(true); }, 2500); })]);
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function remember(v) { try { localStorage.setItem('isLead', JSON.stringify(v)); } catch (e) {} }
  function recall() { try { return JSON.parse(localStorage.getItem('isLead') || 'null'); } catch (e) { return null; } }

  function send(row) {
    return fetch(URL, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) })
      .then(function (r) { if (!r.ok) throw new Error('save ' + r.status); });
  }

  /* mount(el, {source, title, intro, cta, askType, emailHint, details(), onDone(contact)}) */
  function mount(el, o) {
    var p = recall() || {}, id = 'lf' + Math.random().toString(36).slice(2, 7);
    var W = '<label for="' + id + 'w">WhatsApp number <small>(with country code)</small></label><input id="' + id + 'w" name="whatsapp" type="tel" autocomplete="tel" placeholder="+92 300 0000000" maxlength="24" value="' + esc(p.whatsapp || '') + '" required>';
    var E = '<label for="' + id + 'e">Email <small>(' + (o.emailHint || 'your main one, we send it here') + ')</small></label><input id="' + id + 'e" name="email" type="email" autocomplete="email" maxlength="120" value="' + esc(p.email || '') + '" required>';
    el.innerHTML = '<form class="lf" novalidate>' +
      (o.title ? '<h3>' + o.title + '</h3>' : '') + (o.intro ? '<p class="lf-intro">' + o.intro + '</p>' : '') +
      '<div class="lf-grid">' +
      '<label for="' + id + 'n">Your first name</label><input id="' + id + 'n" name="name" autocomplete="given-name" maxlength="80" value="' + esc(p.name || '') + '" required>' +
      E +
      (o.askType === false ? '' :
        '<label for="' + id + 't">Are you an EU or non-EU applicant?</label><select id="' + id + 't" name="applicant_type"><option value="non_eu">Non-EU</option><option value="eu">EU</option><option value="unsure">Not sure yet</option></select>') +
      '<label for="' + id + 'c">Country you live in</label><select id="' + id + 'c" name="country"><option value="">Choose</option>' +
      COUNTRIES.map(function (c) { return '<option' + (p.country === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' + W +
      '</div>' +
      '<input class="lf-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<label class="lf-ok"><input type="checkbox" name="consent"> I agree that IMAT Sensei can contact me on WhatsApp or email about my preparation. I can ask to stop at any time.</label>' +
      '<p class="lf-err" role="alert"></p>' +
      '<button class="btn" type="submit">' + (o.cta || 'Send it to me') + '</button>' +
      '<p class="lf-note">We never share your details. No spam.</p></form>';
    var f = el.querySelector('form'), err = f.querySelector('.lf-err');
    if (p.applicant_type && f.applicant_type) f.applicant_type.value = p.applicant_type;
    if (o.applicant && f.applicant_type) f.applicant_type.value = o.applicant;
    function code() { var c = DIAL[f.country.value]; f.whatsapp.placeholder = c ? '+' + c + ' ...' : '+92 300 0000000'; }
    f.country.addEventListener('change', code); code(); var told = '';
    f.addEventListener('submit', function (e) {
      e.preventDefault(); err.textContent = '';
      var name = f.name.value.trim(), wa = f.whatsapp.value.trim(), em = f.email.value.trim();
      if (!name) return fail('Please enter your first name.', f.name);
      if (!em) return fail('Please add your email address. We send it there.', f.email);
      if (!/^[a-z0-9._%+'-]+@([a-z0-9-]+\.)+[a-z]{2,}$/i.test(em) || /\.\.|^\.|\.@/.test(em)) return fail('Please check the email address.', f.email);
      if (/@(.*\.)?(mailinator|yopmail|guerrillamail|10minutemail|temp-?mail|tempmailo|trashmail|sharklasers|getnada|maildrop|dispostable|fakeinbox|throwawaymail)\./i.test(em)) return fail('Please use your own email address. We cannot send to temporary ones.', f.email);
      var fix = suggest(em);
      if (fix !== em && told !== em) { told = em; f.email.value = fix; return fail('Did you mean ' + fix + '? We changed it for you. Please check it and press the button again.', f.email); }
      if (!wa) return fail('Please add your WhatsApp number too.', f.whatsapp);
      var ph = phone(wa, f.country.value);
      if (!ph) return fail(DIAL[f.country.value] ? 'Please check the WhatsApp number. For ' + f.country.value + ' it starts with +' + DIAL[f.country.value] + '.' : 'Please write the WhatsApp number with + and the country code, for example +92 or +39.', f.whatsapp);
      wa = f.whatsapp.value = ph;
      if (!f.consent.checked) return fail('Please tick the box so we can contact you.', f.consent);
      var row = { source: o.source, name: name, whatsapp: wa, email: em, applicant_type: f.applicant_type ? f.applicant_type.value : (o.applicant || null),
        country: f.country.value || null, consent: true, page: location.pathname.slice(0, 200), details: o.details ? o.details() : {} };
      remember({ name: name, whatsapp: wa, email: em, country: row.country, applicant_type: row.applicant_type });
      var b = f.querySelector('button'); b.disabled = true; b.textContent = 'Saving...';
      if (f.website.value) { o.onDone && o.onDone(row); return; }
      function back(m, field) { b.disabled = false; b.textContent = o.cta || 'Send it to me'; fail(m, field); }
      exists(em).then(function (ok) {
        if (!ok) return back('We cannot find ' + em.split('@')[1] + '. Please check the part after the @.', f.email);
        return send(row).then(function () { o.onDone && o.onDone(row); });
      }).catch(function () {
        back('Could not save right now. Check your connection and try again, or message us on WhatsApp.');
      });
    });
    function fail(m, field) { err.textContent = m; if (field) field.focus(); }
  }
  window.ISLead = { mount: mount, send: send, recall: recall };
})();
