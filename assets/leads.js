/* IMAT Sensei: saves contact details from the free tools into Supabase (table "leads").
   Visitors can only add a row; nobody can read the list except the owner in the Supabase dashboard. */
(function () {
  var URL = 'https://qslsmkwjtwvjjaeclahy.supabase.co/rest/v1/leads';
  var KEY = 'sb_publishable_OVo46Bfj1_WYxkGcQz0ALA_-WpL5PIC';
  var COUNTRIES = ['Pakistan', 'India', 'Egypt', 'Algeria', 'Morocco', 'Tunisia', 'Nigeria', 'Bangladesh', 'Iran', 'Turkey', 'Saudi Arabia', 'United Arab Emirates', 'Sri Lanka', 'Nepal', 'Italy', 'Other EU country', 'Other'];
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function remember(v) { try { localStorage.setItem('isLead', JSON.stringify(v)); } catch (e) {} }
  function recall() { try { return JSON.parse(localStorage.getItem('isLead') || 'null'); } catch (e) { return null; } }

  function send(row) {
    return fetch(URL, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) })
      .then(function (r) { if (!r.ok) throw new Error('save ' + r.status); });
  }

  /* mount(el, {source, title, intro, cta, askType, needEmail, emailHint, details(), onDone(contact)}) */
  function mount(el, o) {
    var p = recall() || {}, id = 'lf' + Math.random().toString(36).slice(2, 7);
    var W = '<label for="' + id + 'w">WhatsApp number <small>(' + (o.needEmail ? 'optional, with country code' : 'with country code') + ')</small></label><input id="' + id + 'w" name="whatsapp" type="tel" autocomplete="tel" placeholder="+92 300 1234567" maxlength="20" value="' + esc(p.whatsapp || '') + '">';
    var E = '<label for="' + id + 'e">Email <small>(' + (o.needEmail ? (o.emailHint || 'needed') : 'or use email instead') + ')</small></label><input id="' + id + 'e" name="email" type="email" autocomplete="email" maxlength="120" value="' + esc(p.email || '') + '">';
    el.innerHTML = '<form class="lf" novalidate>' +
      (o.title ? '<h3>' + o.title + '</h3>' : '') + (o.intro ? '<p class="lf-intro">' + o.intro + '</p>' : '') +
      '<div class="lf-grid">' +
      '<label for="' + id + 'n">Your first name</label><input id="' + id + 'n" name="name" autocomplete="given-name" maxlength="80" value="' + esc(p.name || '') + '" required>' +
      (o.needEmail ? E + W : W + E) +
      (o.askType === false ? '' :
        '<label for="' + id + 't">Are you an EU or non-EU applicant?</label><select id="' + id + 't" name="applicant_type"><option value="non_eu">Non-EU</option><option value="eu">EU</option><option value="unsure">Not sure yet</option></select>') +
      '<label for="' + id + 'c">Country you live in</label><select id="' + id + 'c" name="country"><option value="">Choose</option>' +
      COUNTRIES.map(function (c) { return '<option' + (p.country === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
      '</div>' +
      '<input class="lf-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<label class="lf-ok"><input type="checkbox" name="consent"> I agree that IMAT Sensei can contact me on WhatsApp or email about my preparation. I can ask to stop at any time.</label>' +
      '<p class="lf-err" role="alert"></p>' +
      '<button class="btn" type="submit">' + (o.cta || 'Send it to me') + '</button>' +
      '<p class="lf-note">We never share your details. No spam.</p></form>';
    var f = el.querySelector('form'), err = f.querySelector('.lf-err');
    if (p.applicant_type && f.applicant_type) f.applicant_type.value = p.applicant_type;
    if (o.applicant && f.applicant_type) f.applicant_type.value = o.applicant;
    f.addEventListener('submit', function (e) {
      e.preventDefault(); err.textContent = '';
      var name = f.name.value.trim(), wa = f.whatsapp.value.trim(), em = f.email.value.trim();
      if (!name) return fail('Please enter your first name.', f.name);
      if (o.needEmail && !em) return fail('Please add your email address. The book is sent there.', f.email);
      if (!wa && !em) return fail('Please add a WhatsApp number or an email.', f.whatsapp);
      if (wa && !/^\+?[0-9 ()-]{7,20}$/.test(wa)) return fail('Please check the WhatsApp number, for example +92 300 1234567.', f.whatsapp);
      if (em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return fail('Please check the email address.', f.email);
      var fix = em && em.replace(/@(gmial|gmai|gamil|gnail|gmal|gmil|gmaill)\.com$/i, '@gmail.com').replace(/@gmail\.(con|cm|co|comm|cim|om)$/i, '@gmail.com').replace(/@(hotmial|hotmal)\.com$/i, '@hotmail.com').replace(/\.con$/i, '.com');
      if (em && fix !== em) { f.email.value = fix; return fail('We corrected your email to ' + fix + '. Please check it and press the button again.', f.email); }
      if (!f.consent.checked) return fail('Please tick the box so we can contact you.', f.consent);
      var row = { source: o.source, name: name, whatsapp: wa || null, email: em || null, applicant_type: f.applicant_type ? f.applicant_type.value : (o.applicant || null),
        country: f.country.value || null, consent: true, page: location.pathname.slice(0, 200), details: o.details ? o.details() : {} };
      remember({ name: name, whatsapp: wa, email: em, country: row.country, applicant_type: row.applicant_type });
      var b = f.querySelector('button'); b.disabled = true; b.textContent = 'Saving...';
      if (f.website.value) { o.onDone && o.onDone(row); return; }
      send(row).then(function () { o.onDone && o.onDone(row); }).catch(function () {
        b.disabled = false; b.textContent = o.cta || 'Send it to me';
        fail('Could not save right now. Check your connection and try again, or message us on WhatsApp.');
      });
    });
    function fail(m, field) { err.textContent = m; if (field) field.focus(); }
  }
  window.ISLead = { mount: mount, send: send, recall: recall };
})();
