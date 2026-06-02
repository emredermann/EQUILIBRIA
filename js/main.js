/* ══════════════════════════════════════════════
   EQUILIBRIA — SPA Hash Router (main.js)
══════════════════════════════════════════════ */
(function () {
  'use strict';

  var SECTIONS = {
    preview: window.PreviewSection,
    hakkimizda: window.AboutSection,
    iletisim: window.ContactSection,
    dashboard: window.DashboardSection
  };

  var currentKey = null;
  var currentSection = null;
  var isTransitioning = false;

  function resolveHash(hash) {
    var key = (hash || '').replace('#', '').toLowerCase().trim();
    return SECTIONS[key] ? key : 'dashboard';
  }

  function updateNav(key) {
    document.querySelectorAll('.nav-link').forEach(function (a) {
      a.classList.toggle('active', a.dataset.section === key);
    });
  }

  function navigate(hash) {
    var key = resolveHash(hash);
    if (key === currentKey || isTransitioning) return;
    isTransitioning = true;

    var content = document.getElementById('app-content');
    var section = SECTIONS[key];

    updateNav(key);
    content.style.opacity = '0';
    content.style.transform = 'translateY(8px)';

    setTimeout(function () {
      if (currentSection && typeof currentSection.destroy === 'function') {
        try { currentSection.destroy(); } catch (_) { }
      }
      content.innerHTML = '';
      if (section && typeof section.mount === 'function') {
        section.mount(content);
      }
      currentKey = key;
      currentSection = section;
      content.style.opacity = '1';
      content.style.transform = 'translateY(0)';
      isTransitioning = false;
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 210);
  }

  /* Nav scroll shadow */
  window.addEventListener('scroll', function () {
    var nav = document.getElementById('main-nav');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });

  /* Hash change */
  window.addEventListener('hashchange', function () {
    navigate(location.hash);
  });

  /* Nav clicks */
  document.querySelectorAll('.nav-link, .nav-cta').forEach(function (el) {
    el.addEventListener('click', function (e) {
      var sec = el.dataset.section;
      if (sec) { e.preventDefault(); location.hash = '#' + sec; }
    });
  });

  /* Logo → preview */
  var brand = document.getElementById('nav-brand-home');
  if (brand) brand.addEventListener('click', function () { location.hash = '#dashboard'; });

  /* Modal close */
  var mClose = document.getElementById('modal-close-btn');
  if (mClose) mClose.addEventListener('click', function () { window.closeModal && window.closeModal(); });

  /* Global modal helpers */
  window.openModal = function (html) {
    var ov = document.getElementById('order-modal');
    var mb = document.getElementById('modal-body');
    if (!ov || !mb) return;
    mb.innerHTML = html;
    ov.setAttribute('aria-hidden', 'false');
    ov.classList.add('active');
    document.body.style.overflow = 'hidden';
  };
  window.closeModal = function () {
    var ov = document.getElementById('order-modal');
    if (!ov) return;
    ov.classList.remove('active');
    ov.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  /* Close on backdrop click */
  var ov = document.getElementById('order-modal');
  if (ov) ov.addEventListener('click', function (e) { if (e.target === ov) window.closeModal(); });

  /* Global toast */
  window.showToast = function (msg, type) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'toast ' + (type || '');
    t.classList.add('show');
    clearTimeout(t._tid);
    t._tid = setTimeout(function () { t.classList.remove('show'); }, 4000);
  };

  /* Boot */
  document.addEventListener('DOMContentLoaded', function () {
    navigate(location.hash || '#dashboard');
  });
})();
