/* ══════════════════════════════════════════════
   EQUILIBRIA — Contact Section
   English labels + Formspree backend + full validators
   window.ContactSection { mount, destroy }
══════════════════════════════════════════════ */
window.ContactSection = (function () {
  'use strict';

  /* ─── Formspree Config ───
     1. Go to https://formspree.io and create a free form
     2. Replace the value below with your actual Form ID
     3. When FORMSPREE_ID is left as 'YOUR_FORM_ID', the form runs in demo mode
  ─────────────────────────── */
  var FORMSPREE_ID = 'YOUR_FORM_ID';

  function getHTML() {
    return `
<div class="ct-wrap">

  <!-- ── LEFT: Brand Info ── -->
  <div class="ct-info">
    <div>
      <span class="ct-ey">Contact</span>
      <h1 class="ct-ttl">
        Inquire About<br>Your Dream<br><em>Equipment</em>
      </h1>
      <p class="ct-desc">
        Fill out the form for custom equipment orders, technical inquiries, or to request an atelier visit. Our team will respond within 24 hours.
      </p>

      <div class="ct-details">
        <div class="ct-det-item">
          <div class="ct-det-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
              <path d="M8 1.5A4.5 4.5 0 0113.5 6c0 3.5-5.5 8.5-5.5 8.5S2.5 9.5 2.5 6A4.5 4.5 0 018 1.5z"/>
              <circle cx="8" cy="6" r="1.5"/>
            </svg>
          </div>
          <div>
            <p class="ct-det-key">Address</p>
            <p class="ct-det-val">Kurtkoy<br>Pendik / Istanbul 34912</p>
          </div>
        </div>

        <div class="ct-det-item">
          <div class="ct-det-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
              <path d="M3 2.5h2.5l1 2.5-1.5 1A8 8 0 0010.5 10l1-1.5 2.5 1V12c0 .83-.67 1.5-1.5 1.5C5.5 13.5 2.5 7 2.5 4c0-.83.67-1.5 1.5-1.5z"/>
            </svg>
          </div>
        </div>

        <div class="ct-det-item">
          <div class="ct-det-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
              <rect x="1.5" y="3" width="13" height="10" rx="1.5"/>
              <path d="M1.5 5l6.5 4 6.5-4"/>
            </svg>
          </div>
          <div>
            <p class="ct-det-key">Email</p>
            <p class="ct-det-val">info@equilibria.com.tr</p>
          </div>
        </div>

        <div class="ct-det-item">
          <div class="ct-det-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
              <circle cx="8" cy="8" r="6.5"/>
              <path d="M8 4.5V8l2.5 2"/>
            </svg>
          </div>
          <div>
            <p class="ct-det-key">Hours</p>
            <p class="ct-det-val">Mon–Fri: 09:00–18:00<br>Sat: 10:00–14:00 (By Appointment)</p>
          </div>
        </div>
      </div>
    </div>

    <div class="ct-bottom-quote">
      <p>"Craftsmanship requires patience.<br>Luxury demands care."</p>
    </div>
  </div>

  <!-- ── RIGHT: Contact Form ── -->
  <div class="ct-form-wrap">
    <h2 class="ct-form-ttl">Send a Message</h2>
    <p class="ct-form-sub">Fill out the fields below, and we will get back to you shortly.</p>

    <form id="contact-form" novalidate autocomplete="off">

      <!-- Name -->
      <div class="form-group" id="fg-name">
        <label class="form-label" for="cf-name">
          Full Name <span style="color:var(--gold-dark)">*</span>
        </label>
        <input class="form-input" id="cf-name" name="name"
          type="text" autocomplete="name" placeholder="Your Full Name">
        <span class="form-val-icon" id="vi-name" aria-hidden="true"></span>
        <span class="form-err-msg" id="err-name">Please enter a name with at least 3 characters.</span>
      </div>

      <div class="form-row">
        <!-- Phone -->
        <div class="form-group" id="fg-phone">
          <label class="form-label" for="cf-phone">
            Phone Number <span style="color:var(--gold-dark)">*</span>
          </label>
          <input class="form-input" id="cf-phone" name="phone"
            type="tel" autocomplete="tel" placeholder="Your Phone Number">
          <span class="form-val-icon" id="vi-phone" aria-hidden="true"></span>
          <span class="form-err-msg" id="err-phone">Please enter a valid phone number (min. 10 digits).</span>
        </div>

        <!-- Email -->
        <div class="form-group" id="fg-email">
          <label class="form-label" for="cf-email">
            Email Address <span style="color:var(--gold-dark)">*</span>
          </label>
          <input class="form-input" id="cf-email" name="email"
            type="email" autocomplete="email" placeholder="you@example.com">
          <span class="form-val-icon" id="vi-email" aria-hidden="true"></span>
          <span class="form-err-msg" id="err-email">Please enter a valid email address.</span>
        </div>
      </div>

      <!-- Message -->
      <div class="form-group" id="fg-msg" style="position:relative">
        <label class="form-label" for="cf-msg">
          Message <span style="color:var(--gold-dark)">*</span>
        </label>
        <textarea class="form-textarea" id="cf-msg" name="message"
          placeholder="Share your equipment needs, planned usage (home / studio), and any custom requests..."
          maxlength="1000" rows="5"></textarea>
        <span class="form-err-msg" id="err-msg">Your message must be at least 20 characters.</span>
        <span class="char-count" id="char-count">0 / 1000</span>
      </div>

      <!-- Privacy Notice -->
      <p style="font-size:10.5px;font-weight:400;color:var(--charcoal-lt);line-height:1.7;margin-bottom:18px">
        Your information is used solely to contact you and will not be shared with third parties. All your privacy rights are reserved.
      </p>

      <!-- Submit -->
      <button type="submit" class="btn-gold form-submit" id="cf-submit">
        <span id="cf-submit-txt">SEND</span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 7H12M8 3l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </form>
  </div>

</div>`;
  }

  /* ──────────────────────────────
     VALIDATION ICONS (SVG inline)
  ────────────────────────────── */
  var SVG_OK = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="var(--success)" stroke-width="1.4"/><path d="M5 8l2.5 2.5L11 6" stroke="var(--success)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_ERR = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="var(--error)" stroke-width="1.4"/><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="var(--error)" stroke-width="1.4" stroke-linecap="round"/></svg>';

  /* ──────────────────────────────
     FIELD VALIDATOR
  ────────────────────────────── */
  function setField(fgId, inputId, viId, errId, isValid) {
    var fg = document.getElementById(fgId);
    var inp = document.getElementById(inputId);
    var vi = document.getElementById(viId);
    var err = document.getElementById(errId);
    if (!fg || !inp) return;

    inp.classList.toggle('f-valid', isValid);
    inp.classList.toggle('f-invalid', !isValid);

    if (vi) {
      vi.innerHTML = isValid ? SVG_OK : SVG_ERR;
      vi.className = 'form-val-icon ' + (isValid ? 'vi-ok' : 'vi-err');
      fg.classList.add('has-val');
    }
    if (err) err.classList.toggle('show', !isValid);
    return isValid;
  }

  function validateName() {
    var v = (document.getElementById('cf-name') || {}).value || '';
    return setField('fg-name', 'cf-name', 'vi-name', 'err-name', v.trim().length >= 3);
  }
  function validatePhone() {
    var v = (document.getElementById('cf-phone') || {}).value || '';
    var digits = v.replace(/\D/g, '');
    return setField('fg-phone', 'cf-phone', 'vi-phone', 'err-phone', digits.length >= 10);
  }
  function validateEmail() {
    var v = (document.getElementById('cf-email') || {}).value || '';
    return setField('fg-email', 'cf-email', 'vi-email', 'err-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
  }
  function validateMsg() {
    var v = (document.getElementById('cf-msg') || {}).value || '';
    return setField('fg-msg', 'cf-msg', null, 'err-msg', v.trim().length >= 20);
  }

  /* ──────────────────────────────
     FORMSPREE SUBMIT
  ────────────────────────────── */
  function sendToFormspree(data) {
    if (FORMSPREE_ID === 'YOUR_FORM_ID') {
      /* Demo mode — simulate network delay */
      return new Promise(function (resolve) { setTimeout(resolve, 1600); });
    }
    return fetch('https://formspree.io/f/' + FORMSPREE_ID, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (res) {
      if (!res.ok) throw new Error('Formspree returned ' + res.status);
      return res;
    });
  }

  /* ──────────────────────────────
     WIRE FORM
  ────────────────────────────── */
  function wireForm() {
    var name = document.getElementById('cf-name');
    var phone = document.getElementById('cf-phone');
    var email = document.getElementById('cf-email');
    var msg = document.getElementById('cf-msg');
    var form = document.getElementById('contact-form');
    var btn = document.getElementById('cf-submit');
    var btnTx = document.getElementById('cf-submit-txt');
    var cc = document.getElementById('char-count');

    if (!form) return;

    /* Real-time validation on blur */
    if (name) name.addEventListener('blur', validateName);
    if (phone) phone.addEventListener('blur', validatePhone);
    if (email) email.addEventListener('blur', validateEmail);
    if (msg) msg.addEventListener('blur', validateMsg);

    /* Clear error on input (after first blur) */
    [
      [name, 'cf-name', 'vi-name', 'err-name', 'f-invalid'],
      [phone, 'cf-phone', 'vi-phone', 'err-phone', 'f-invalid'],
      [email, 'cf-email', 'vi-email', 'err-email', 'f-invalid'],
    ].forEach(function (arr) {
      var el = arr[0];
      if (!el) return;
      el.addEventListener('input', function () {
        if (el.classList.contains('f-invalid') || el.classList.contains('f-valid')) {
          /* Re-run live once user starts correcting */
          el.dispatchEvent(new Event('blur'));
        }
      });
    });

    /* Character counter for message */
    if (msg && cc) {
      msg.addEventListener('input', function () {
        var len = msg.value.length;
        cc.textContent = len + ' / 1000';
        cc.className = 'char-count' + (len >= 20 ? ' ok' : (len > 0 ? ' warn' : ''));
        if (msg.classList.contains('f-invalid') || msg.classList.contains('f-valid')) {
          validateMsg();
        }
      });
    }

    /* Form submit */
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      /* Run all validators */
      var ok = true;
      ok = validateName() && ok;
      ok = validatePhone() && ok;
      ok = validateEmail() && ok;
      ok = validateMsg() && ok;

      if (!ok) {
        window.showToast && window.showToast('Please fill out all required fields.', 'error');
        /* Scroll to first error */
        var firstErr = form.querySelector('.f-invalid');
        if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      /* Build payload */
      var payload = {
        name: name.value.trim(),
        phone: phone.value.trim(),
        email: email.value.trim(),
        message: msg.value.trim(),
        _subject: 'EQUILIBRIA — New Inquiry: ' + name.value.trim(),
        _replyto: email.value.trim(),
      };

      /* Disable button */
      if (btn) btn.disabled = true;
      if (btnTx) btnTx.textContent = 'Sending...';

      sendToFormspree(payload)
        .then(function () {
          form.reset();
          /* Clear all validation states */
          form.querySelectorAll('.f-valid,.f-invalid').forEach(function (el) {
            el.classList.remove('f-valid', 'f-invalid');
          });
          form.querySelectorAll('.form-val-icon').forEach(function (el) {
            el.innerHTML = ''; el.className = 'form-val-icon';
          });
          form.querySelectorAll('.has-val').forEach(function (el) {
            el.classList.remove('has-val');
          });
          if (cc) { cc.textContent = '0 / 1000'; cc.className = 'char-count'; }

          window.showToast && window.showToast(
            '✓ Message sent successfully! We will get in touch with you shortly.', 'success'
          );
        })
        .catch(function () {
          window.showToast && window.showToast(
            'An error occurred while sending. Please try again or call us directly.', 'error'
          );
        })
        .finally(function () {
          if (btn) btn.disabled = false;
          if (btnTx) btnTx.textContent = 'SEND';
        });
    });
  }

  return {
    mount: function (container) {
      container.innerHTML = getHTML();
      wireForm();
    },
    destroy: function () { }
  };
})();
