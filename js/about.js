/* ══════════════════════════════════════════════
   EQUILIBRIA — About Section
   window.AboutSection { mount, destroy }
══════════════════════════════════════════════ */
window.AboutSection = (function () {
  'use strict';

  function getHTML() {
    return `

<!-- ═══ HERO ═══ -->
<section class="ab-hero">
  <div class="ab-hero-glow"></div>
  <div class="ab-hero-rel">
    <span class="ab-hero-ey">Our Atelier · Since 2012</span>
    <h1 class="ab-hero-ttl">
      Balance<br><em>Shaped by</em><br>Artistry
    </h1>
  </div>
</section>

<!-- ═══ MISSION ═══ -->
<div class="ab-mission">
  <div class="ab-miss-txt">
    <span class="section-eyebrow">Our Mission</span>
    <h2 class="section-title" style="font-size:clamp(26px,3vw,40px)">
      Elevating the Essence<br>of Pilates to Luxury
    </h2>
    <p class="ab-body">
      EQUILIBRIA was founded in 2012 with a dream to merge the centuries-old woodworking heritage of the Black Sea region with contemporary Pilates methodology. In our Istanbul workshop, every piece of equipment is crafted by master artisans with meticulous attention to quality.
    </p>
    <p class="ab-body">
      We do not mass produce. Every order is designed and built from scratch by our craftsmen for you. Every joint is hand-inspected; every leather hide is carefully selected.
    </p>
    <p class="ab-body" style="margin-bottom:0">
      The result: Not just a Pilates machine, but a masterpiece that can be passed down for generations.
    </p>
  </div>
  <div class="ab-miss-quote">
    <blockquote class="pullquote">
      "Perfection is not a privilege, it is a responsibility. Every screw, every stitch, every surface finish — all are tangible expressions of that responsibility."
      <footer class="pq-attr">— Emre Derman, Founder</footer>
    </blockquote>
  </div>
</div>

<!-- ═══ PROCESS ═══ -->
<section class="ab-process">
  <div class="section-hdr">
    <span class="section-eyebrow">How We Work</span>
    <h2 class="section-title">The EQUILIBRIA Process</h2>
    <p class="section-desc">Your dream equipment is meticulously brought to life in four steps.</p>
  </div>

  <div class="process-grid">

    <div class="process-card">
      <span class="process-step-n">01</span>
      <div class="process-icon">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
          <circle cx="18" cy="12" r="5"/>
          <path d="M6 30c0-6.63 5.37-12 12-12s12 5.37 12 12"/>
          <path d="M28 14l4 2-4 2"/>
        </svg>
      </div>
      <h3 class="process-ttl">Personal Consultation</h3>
      <p class="process-txt">
        Our experts meet with you one-on-one to deeply understand your space, goals, and aesthetic vision. This stage forms the foundation of your unique configuration.
      </p>
      <span class="process-dur">1–2 Hours</span>
    </div>

    <div class="process-card">
      <span class="process-step-n">02</span>
      <div class="process-icon">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
          <rect x="4" y="8" width="28" height="20" rx="2"/>
          <path d="M12 14h12M12 20h8"/>
          <circle cx="28" cy="22" r="4" fill="none"/>
          <path d="M31 25l3 3"/>
        </svg>
      </div>
      <h3 class="process-ttl">Material Selection</h3>
      <p class="process-txt">
        You are invited to our atelier to personally see and touch our selection of woods and leather finishes. You can also experience this at home with our 3D configurator.
      </p>
      <span class="process-dur">1–3 Days</span>
    </div>

    <div class="process-card">
      <span class="process-step-n">03</span>
      <div class="process-icon">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
          <path d="M8 28l4-8 6 4 8-14"/>
          <circle cx="28" cy="10" r="3"/>
          <path d="M4 32h28"/>
        </svg>
      </div>
      <h3 class="process-ttl">Master Crafting</h3>
      <p class="process-txt">
        Once your selections are finalized, your equipment is carefully built over 6–8 weeks using traditional joinery and upholstery techniques. Every stage is reported.
      </p>
      <span class="process-dur">6–8 Weeks</span>
    </div>

    <div class="process-card">
      <span class="process-step-n">04</span>
      <div class="process-icon">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
          <path d="M4 18h8l4-8 4 16 4-8h8"/>
          <circle cx="18" cy="10" r="2" fill="currentColor"/>
        </svg>
      </div>
      <h3 class="process-ttl">White-Glove Delivery</h3>
      <p class="process-txt">
        Your equipment is assembled and installed in your space by our professional team. A complimentary personal orientation session is provided post-delivery.
      </p>
      <span class="process-dur">Installation &amp; Orientation</span>
    </div>

  </div>
</section>

<!-- ═══ MATERIALS ═══ -->
<section class="ab-mats">
  <div class="section-hdr">
    <span class="section-eyebrow">Our Material Philosophy</span>
    <h2 class="section-title" style="color:var(--cashmere)">Only the Finest</h2>
  </div>
  <div class="mat-grid">
    <div class="mat-card">
      <div class="mat-line"></div>
      <h3 class="mat-ttl">Black Sea Walnut</h3>
      <p class="mat-org">Kastamonu, Turkey</p>
      <p class="mat-txt">The dense grain of slow-grown walnut offers extraordinary durability and a unique aesthetic. Every timber board is singular in its natural growth patterns.</p>
    </div>
    <div class="mat-card">
      <div class="mat-line"></div>
      <h3 class="mat-ttl">Tuscan Full-Grain Leather</h3>
      <p class="mat-org">Tuscany, Italy</p>
      <p class="mat-txt">Vegetable-tanned full-grain leather breathes and ages beautifully. Prepared according to a 600-year-old Tuscan tradition, it develops a unique patina over the years.</p>
    </div>
    <div class="mat-card">
      <div class="mat-line"></div>
      <h3 class="mat-ttl">Swiss Steel Springs</h3>
      <p class="mat-org">Canton of Bern, Switzerland</p>
      <p class="mat-txt">Manufactured with watchmaking precision, these steel springs offer constant resistance, silent movement, and decades of consistent performance. Each spring is tested for 50,000 cycles.</p>
    </div>
  </div>
</section>

<!-- ═══ CTA ═══ -->
<section class="ab-cta">
  <span class="section-eyebrow">Next Steps</span>
  <h2 class="section-title">Design Your Own<br>Reformer</h2>
  <p class="section-desc" style="margin-bottom:38px">
    Select every detail in real-time, from wood type to leather color, with our 3D configurator.
  </p>
  <div class="ab-cta-btns">
    <a href="#preview" class="btn-gold" data-section="preview" id="ab-cta-prev">
      <span>Open 3D Configurator</span>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M2 7H12M8 3l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </a>
    <a href="#iletisim" class="btn-outline" data-section="iletisim" id="ab-cta-ct">Contact Us</a>
  </div>
</section>`;
  }

  function wireClicks() {
    ['ab-cta-prev', 'ab-cta-ct'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', function (e) {
        var sec = el.dataset.section;
        if (sec) { e.preventDefault(); location.hash = '#' + sec; }
      });
    });
  }

  return {
    mount: function (container) { container.innerHTML = getHTML(); wireClicks(); },
    destroy: function () { }
  };
})();
