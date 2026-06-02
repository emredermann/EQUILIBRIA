/* ══════════════════════════════════════════════
   EQUILIBRIA — Redesigned Customer Dashboard
   Includes:
   - Atelier Experience (Luxury Welcome & Material Showcase)
   - Bespoke Order Tracker (Commission Progress Stepper)
   - Atelier Access (Secured Admin Portal)
   window.DashboardSection { mount, destroy }
══════════════════════════════════════════════ */
window.DashboardSection = (function () {
  'use strict';

  /* ── Mock data ── */
  var ORDERS = [
    { id: 'EQ-0047', name: 'Ariel Thorne', product: 'Walnut Basic Reformer', status: 'prod', date: '28.05.2025' },
    { id: 'EQ-0046', name: 'Julian Sterling', product: 'Oak Combo Cadillac', status: 'ship', date: '25.05.2025' },
    { id: 'EQ-0045', name: 'Sienna Cole', product: 'Cherry Tower Reformer', status: 'wait', date: '22.05.2025' },
    { id: 'EQ-0044', name: 'Dorian Vance', product: 'Ebony Long Foot Cadillac', status: 'prod', date: '20.05.2025' },
    { id: 'EQ-0043', name: 'Elena Rostova', product: 'Walnut Combo Cadillac', status: 'ship', date: '17.05.2025' },
    { id: 'EQ-0042', name: 'Luca Moretti', product: 'Maple Basic Reformer', status: 'done', date: '14.05.2025' },
  ];

  var INQUIRIES = [
    { name: 'Zeynep Kılıç', time: '2 hours ago', preview: 'I am planning to purchase a custom reformer for my home studio, could I get pricing details?', tag: 'New' },
    { name: 'Ahmet Yılmaz', time: '5 hours ago', preview: 'I would like to place a bulk order for my new Pilates studio in London, requesting a custom quote.', tag: 'New' },
    { name: 'Leyla Aksoy', time: '1 day ago', preview: 'Looking for details on your global white-glove installation service. Do you ship to Geneva?', tag: 'Pending' },
    { name: 'Emre Çelik', time: '2 days ago', preview: 'Can I order the custom leather upholstery color combination I saved in the configurator?', tag: 'Replied' },
  ];

  var STATUS_MAP = {
    prod: { label: 'In Production', cls: 'badge-prod' },
    ship: { label: 'Shipped', cls: 'badge-ship' },
    wait: { label: 'Awaiting Payment', cls: 'badge-wait' },
    done: { label: 'Completed', cls: 'badge-done' },
  };

  var WOOD_DATA = {
    walnut: {
      title: 'Black Sea Walnut',
      origin: 'Kastamonu, Turkey',
      desc: 'Known for its rich chocolate tones and deep, complex grain patterns. Black Sea Walnut is exceptionally dense, offering incredible structural rigidity and a warm, prestigious aesthetic.',
      color: '#4A3B32'
    },
    maple: {
      title: 'North American Maple',
      origin: 'Vermont, USA',
      desc: 'A bright, clean timber with a smooth, fine texture. Maple is renowned for its high shock resistance and clean, minimalist look, perfect for modern, light-filled studios.',
      color: '#EEDCBE'
    },
    oak: {
      title: 'Royal European Oak',
      origin: 'Spessart, Germany',
      desc: 'Featuring prominent growth rings and golden honey hues. European Oak offers unmatched wear resistance and a classic, timeless texture that highlights traditional craftsmanship.',
      color: '#CDB393'
    },
    ebony: {
      title: 'Obsidian Ebonized Ash',
      origin: 'Carpathians, Romania',
      desc: 'An ultra-premium black satin finish that preserves the tactile, deep wood grain. Ebonized Ash evokes bold luxury, drama, and contemporary high-end design.',
      color: '#1C1C1C'
    }
  };

  var LEATHER_DATA = {
    cashmere: {
      title: 'Cashmere White Leather',
      origin: 'Tuscany, Italy',
      desc: 'An off-white full-grain leather with a velvety feel. Treated with natural oils, it resists moisture while maintaining a soft, comfortable touch against the skin.',
      color: '#F4F0EA'
    },
    cognac: {
      title: 'Vintage Cognac Leather',
      origin: 'Tuscany, Italy',
      desc: 'A classic, warm saddle-brown tone. Tanned using Chestnut extracts, this leather patinas beautifully over time, developing unique shading that tells your studio\'s story.',
      color: '#8B4F30'
    },
    charcoal: {
      title: 'Carbon Black Leather',
      origin: 'Tuscany, Italy',
      desc: 'A deep, sleek grey-black leather. Muted and professional, this shade coordinates perfectly with ebonized or oak frames to create a clean, architectural finish.',
      color: '#2C3531'
    },
    forest: {
      title: 'Atelier Forest Green Leather',
      origin: 'Tuscany, Italy',
      desc: 'A rich, deep pine-green hue. Highly requested by private clients, it represents balance and connection to nature, pairing gorgeously with rich Black Sea Walnut.',
      color: '#1C332B'
    }
  };

  /* ── State variables scoped to the session ── */
  var activeTab = 'atelier'; // 'atelier' | 'tracker' | 'access'
  var activeWood = 'walnut';
  var activeLeather = 'cashmere';
  var isLoggedIn = false;
  var orderSearchId = '';
  var containerRef = null;

  /* ═══════════════════════
     HTML GENERATORS
  ═══════════════════════ */

  function getOuterHTML() {
    return `
      <!-- Dashboard Navigation Tabs -->
      <div class="db-tabs-container">
        <ul class="db-tabs">
          <li><button class="db-tab-btn ${activeTab === 'atelier' ? 'active' : ''}" data-subview="atelier">Atelier Experience</button></li>
          <li><button class="db-tab-btn ${activeTab === 'tracker' ? 'active' : ''}" data-subview="tracker">Order Tracker</button></li>
          <li><button class="db-tab-btn ${activeTab === 'access' ? 'active' : ''}" data-subview="access">Atelier Access</button></li>
        </ul>
      </div>

      <!-- Sub-views Panels -->
      <div id="db-view-atelier" class="db-subview ${activeTab === 'atelier' ? 'active' : ''}"></div>
      <div id="db-view-tracker" class="db-subview ${activeTab === 'tracker' ? 'active' : ''}"></div>
      <div id="db-view-access" class="db-subview ${activeTab === 'access' ? 'active' : ''}"></div>
    `;
  }

  function getAtelierHTML() {
    // Generate Wood swatches HTML
    var woodSwatches = Object.keys(WOOD_DATA).map(function (key) {
      var w = WOOD_DATA[key];
      var isActive = key === activeWood;
      return `
        <div class="swatch-item-card ${isActive ? 'active' : ''}" data-wood="${key}">
          <div class="swatch-circle" style="background: ${w.color};"></div>
          <span class="swatch-card-name">${key.charAt(0).toUpperCase() + key.slice(1)}</span>
        </div>`;
    }).join('');

    // Generate Leather swatches HTML
    var leatherSwatches = Object.keys(LEATHER_DATA).map(function (key) {
      var l = LEATHER_DATA[key];
      var isActive = key === activeLeather;
      return `
        <div class="swatch-item-card ${isActive ? 'active' : ''}" data-leather="${key}">
          <div class="swatch-circle" style="background: ${l.color};"></div>
          <span class="swatch-card-name">${key.charAt(0).toUpperCase() + key.slice(1)}</span>
        </div>`;
    }).join('');

    return `
      <!-- Hero -->
      <section class="home-hero">
        <div class="home-hero-decor"></div>
        <span class="home-eyebrow anim-up d1">Bespoke Pilates Atelier</span>
        <h1 class="home-title anim-up d2">Balance <em>Shaped by</em> Artistry</h1>
        <p class="home-subtitle anim-up d3">Izmir · Istanbul</p>
        <p class="home-desc anim-up d4">
          Welcome to EQUILIBRIA. We handcraft premium Pilates reformers and cadillacs with artisanal precision, blending heritage joinery with Swiss engineering.
        </p>
        <div class="home-ctas anim-up d4">
          <a href="#preview" class="btn-gold" id="atelier-btn-configure">
            <span>Configure Yours</span>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path d="M2 6.5H11M7.5 3l3.5 3.5L7.5 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
          <button class="btn-outline" id="atelier-btn-tracker">Track Commission</button>
        </div>
      </section>

      <!-- Stats -->
      <section class="home-stats">
        <div class="home-stat">
          <span class="home-stat-n">100%</span>
          <span class="home-stat-l">Hand-Crafted in Istanbul</span>
        </div>
        <div class="home-stat">
          <span class="home-stat-n">15+</span>
          <span class="home-stat-l">Years Woodworking Heritage</span>
        </div>
        <div class="home-stat">
          <span class="home-stat-n">50k</span>
          <span class="home-stat-l">Cycles Swiss Spring Test</span>
        </div>
        <div class="home-stat">
          <span class="home-stat-n">12+</span>
          <span class="home-stat-l">Bespoke Upholstery Colors</span>
        </div>
      </section>

      <!-- Collections -->
      <section class="home-cols">
        <div class="section-hdr">
          <span class="section-eyebrow">Our Masterworks</span>
          <h2 class="section-title">The Atelier Collections</h2>
          <p class="section-desc">Each apparatus is individual, numbered, and signed by its master builder.</p>
        </div>
        <div class="coll-grid">
          <div class="coll-card" id="coll-card-reformer">
            <span class="coll-n">I</span>
            <div class="coll-ico">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="2" y="8" width="20" height="8" rx="1"/>
                <circle cx="6" cy="12" r="2"/>
                <path d="M12 8v8M18 8v8"/>
              </svg>
            </div>
            <h3 class="coll-ttl">The Reformer Series</h3>
            <p class="coll-txt">Handcrafted with select hardwood timber (Walnut or Maple) and WhisperQuiet carriage system.</p>
            <span class="coll-lnk">Configure Online →</span>
          </div>
          <div class="coll-card" id="coll-card-cadillac">
            <span class="coll-n">II</span>
            <div class="coll-ico">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="3" width="18" height="18" rx="1"/>
                <path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>
              </svg>
            </div>
            <h3 class="coll-ttl">The Cadillac Collection</h3>
            <p class="coll-txt">Featuring surgical-grade stainless steel framing, leather upholstery, and custom Swiss spring setups.</p>
            <span class="coll-lnk">Configure Online →</span>
          </div>
          <div class="coll-card" id="coll-card-custom">
            <span class="coll-n">III</span>
            <div class="coll-ico">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <h3 class="coll-ttl">Bespoke Atelier</h3>
            <p class="coll-txt">Work one-on-one with our senior designer to customize wood, dimensions, and custom leather embroidery.</p>
            <span class="coll-lnk">Contact Atelier →</span>
          </div>
        </div>
      </section>

      <!-- Materials Explorer -->
      <section class="mat-explorer-section">
        <div class="section-hdr">
          <span class="section-eyebrow">Material Selection</span>
          <h2 class="section-title">The Atelier Palette</h2>
          <p class="section-desc">Touch the finest materials from around the globe, hand-selected for durability and touch.</p>
        </div>
        <div class="mat-explorer-grid">
          <div class="mat-explorer-left">
            <!-- Woods Group -->
            <div>
              <h4 class="swatch-group-title">Premium Timber Options</h4>
              <div class="swatch-flex-row" id="wood-swatches">
                ${woodSwatches}
              </div>
            </div>

            <!-- Leathers Group -->
            <div>
              <h4 class="swatch-group-title">Tuscan Leather Colorways</h4>
              <div class="swatch-flex-row" id="leather-swatches">
                ${leatherSwatches}
              </div>
            </div>
          </div>

          <!-- Materials Preview Pane -->
          <div class="mat-explorer-right" id="mat-explorer-preview">
            <!-- Filled dynamically by updateMaterialsPreview() -->
          </div>
        </div>
      </section>

      <!-- Pillars -->
      <section class="home-pillars">
        <div class="section-hdr">
          <span class="section-eyebrow">Our Foundations</span>
          <h2 class="section-title">The Four Pillars of Equilibria</h2>
          <p class="section-desc">Every piece is built to be a family heirloom, balancing visual poetry and mechanical absolute.</p>
        </div>
        <div class="pillars-grid">
          <div class="pillar">
            <span class="pillar-n">I. TIMBER GENETICS</span>
            <h3 class="pillar-ttl">Artisanal Woodwork</h3>
            <p class="pillar-txt">We source trees dried naturally for three years. Each framework is joined using traditional mortise-and-tenon joints for structural immortality.</p>
          </div>
          <div class="pillar">
            <span class="pillar-n">II. TUSCAN TOUCH</span>
            <h3 class="pillar-ttl">Vegetable Leather</h3>
            <p class="pillar-txt">Our leather is tanned with organic extracts in Tuscany, giving it a rich aroma and velvety grip that gets more beautiful with age.</p>
          </div>
          <div class="pillar">
            <span class="pillar-n">III. KINETIC ABSOLUTE</span>
            <h3 class="pillar-ttl">Swiss Calibrations</h3>
            <p class="pillar-txt">We employ medical-grade steel springs from Bern, calibrated individually to verify uniform, silent resistance across every degree of motion.</p>
          </div>
          <div class="pillar">
            <span class="pillar-n">IV. SECURE TRANSIT</span>
            <h3 class="pillar-ttl">White-Glove Service</h3>
            <p class="pillar-txt">Every unit is hand-delivered, assembled, and calibrated in your studio or home by our certified specialists.</p>
          </div>
        </div>
      </section>
<!--
      <!-- Testimonials -->
      <section class="home-tst">
        <div class="section-hdr">
          <span class="section-eyebrow">Atelier Voices</span>
          <h2 class="section-title">Endorsements</h2>
          <p class="section-desc">Read about the experiences of our global studio partners and private collectors.</p>
        </div>
        <div class="tst-grid">
          <div class="tst-card">
            <span class="tst-qm">“</span>
            <p class="tst-txt">After years of mass-market machines, switching to Equilibria has changed our practice. The tension springs are incredibly precise, stable, and durable.</p>
            <span class="tst-auth">Melis Alkan</span>
            <p class="tst-loc">Director, Istanbul Pilates Club</p>
          </div>
        </div>
      </section>
-->
      <!-- CTA Banner -->
      <section class="home-cta">
        <div>
          <h2 class="home-cta-ttl">Define Your <em>Personal</em> Atelier</h2>
          <p class="home-cta-txt">Experience the 3D Configurator online, choose timber and leather, and receive a bespoke proposal from our master craftsmen.</p>
        </div>
        <a href="#preview" class="btn-gold" id="atelier-cta-configure-bottom">Configure Reformer</a>
      </section>
    `;
  }

  function getTrackerHTML(orderId) {
    var searchFormHTML = `
      <div class="tracker-section">
        <div class="tracker-search-card">
          <h2 class="tracker-search-title">Bespoke Order Tracker</h2>
          <p class="tracker-search-desc">Enter your custom commission ID to track the real-time crafting, tension calibration, and shipment status of your Pilates equipment.</p>
          <form id="tracker-search-form" class="tracker-search-form">
            <input type="text" id="tracker-id-input" class="tracker-input-field" placeholder="Enter Commission ID (e.g. EQ-0047)" value="${orderId || ''}" autocomplete="off">
            <button type="submit" class="tracker-search-btn">Track Status</button>
          </form>
          <div class="tracker-hint-chips">
            <span>Demo ID Suggestions:</span>
            <span class="tracker-chip" data-id="EQ-0047">EQ-0047</span>
            <span class="tracker-chip" data-id="EQ-0046">EQ-0046</span>
            <span class="tracker-chip" data-id="EQ-0045">EQ-0045</span>
            <span class="tracker-chip" data-id="EQ-0042">EQ-0042</span>
          </div>
        </div>
        <div id="tracker-results-container"></div>
      </div>
    `;
    return searchFormHTML;
  }

  function getTrackerResultsHTML(orderId, orderObj) {
    if (!orderObj) {
      return `
        <div class="tracker-results active" style="text-align:center;border-top:3px solid var(--error);">
          <p style="font-family:var(--ff-serif);font-size:22px;color:var(--error);margin-bottom:8px">Commission Not Found</p>
          <p style="font-size:13.5px;color:var(--charcoal-lt);margin-bottom:20px">We couldn't find any custom order matching ID "${orderId}". Please verify the ID and try again.</p>
          <p style="font-size:12px;color:var(--charcoal-mid)">Try using one of our active commissions listed above.</p>
        </div>`;
    }

    var steps = [
      { title: 'Commission Lodged & Confirmed', desc: 'Design specifications finalized with your account manager and logged in our system.', date: orderObj.date },
      { title: 'Material Selection & Prep', desc: 'Premium timber board match check, Italian hide selection, and brass/steel parts inspection.', date: orderObj.date },
      { title: 'Artisanal Joinery & Assembly', desc: 'Framework cut, mortise joinery completed, sand finished, and first oil finish application.', date: '' },
      { title: 'Swiss Tension & Springs calibration', desc: 'Bern spring assembly mounted, carriage alignment adjusted, and quiet-glide bearings calibrated.', date: '' },
      { title: 'White-Glove Delivery & Installation', desc: 'Carefully crated, shipped via premium cargo, and assembled at your facility with alignment orientation.', date: '' }
    ];

    var activeStep = 0;
    var progressHeight = '0%';
    var logText = '';

    if (orderObj.status === 'wait') {
      activeStep = 2;
      progressHeight = '25%';
      steps[0].date = orderObj.date;
      steps[1].date = 'Awaiting Payment';
      logText = 'Awaiting down-payment clearing. Timber materials have been reserved in our climate-controlled chamber.';
    } else if (orderObj.status === 'prod') {
      activeStep = 3;
      progressHeight = '50%';
      steps[0].date = orderObj.date;
      steps[1].date = 'Completed';
      steps[2].date = 'In Progress';
      logText = 'Frame crafting in progress. Master craftsman Ahmet is hand-joining the select hardwood panels.';
    } else if (orderObj.status === 'ship') {
      activeStep = 5;
      progressHeight = '87.5%';
      steps[0].date = orderObj.date;
      steps[1].date = 'Completed';
      steps[2].date = 'Completed';
      steps[3].date = 'Completed';
      steps[4].date = 'In Transit';
      logText = 'Assembly is complete. Custom crate prepared and dispatched via DHL White-Glove logistics. Estimated arrival soon.';
    } else if (orderObj.status === 'done') {
      activeStep = 6;
      progressHeight = '100%';
      steps[0].date = orderObj.date;
      steps[1].date = 'Completed';
      steps[2].date = 'Completed';
      steps[3].date = 'Completed';
      steps[4].date = 'Delivered';
      logText = 'Commission delivered, installed, and calibrated to your absolute satisfaction. Thank you for choosing Equilibria.';
    }

    var stepsHTML = steps.map(function (s, idx) {
      var stepNum = idx + 1;
      var nodeCls = '';
      if (stepNum < activeStep) {
        nodeCls = 'completed';
      } else if (stepNum === activeStep) {
        nodeCls = 'active';
      } else {
        nodeCls = 'pending';
      }

      return `
        <div class="step-node ${nodeCls}">
          <div class="step-marker">
            <span class="step-marker-num">${stepNum}</span>
            <svg class="step-marker-check" viewBox="0 0 16 16" fill="none">
              <path d="M3 8l3 3 7-7" stroke="var(--charcoal)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="step-body">
            <div class="step-header">
              <h4 class="step-title">${s.title}</h4>
              <span class="step-date">${s.date}</span>
            </div>
            <p class="step-desc">${s.desc}</p>
          </div>
        </div>`;
    }).join('');

    return `
      <div class="tracker-results active">
        <div class="tracker-results-header">
          <div class="tracker-results-meta">
            <h3 class="tracker-results-title">${orderObj.product}</h3>
            <div style="display:flex;gap:20px;margin-top:4px;">
              <span class="tracker-meta-item">Client: <strong>${orderObj.name}</strong></span>
              <span class="tracker-meta-item">Commission ID: <strong>${orderObj.id}</strong></span>
            </div>
          </div>
        </div>
        
        <div class="tracker-stepper">
          <div class="tracker-progress-line" style="height: ${progressHeight}"></div>
          ${stepsHTML}
        </div>

        <div class="tracker-log-card">
          <h5 class="tracker-log-title">Workshop Director Log</h5>
          <p class="tracker-log-text">"${logText}"</p>
        </div>
      </div>`;
  }

  function getLoginHTML() {
    return `
      <div class="db-passcode-wrap">
        <div class="db-passcode-card">
          <h3 class="db-login-ttl" style="margin-bottom:12px;text-align:center">Executive Lounge</h3>
          <p class="db-login-sub">Please enter the Atelier Access Code to view Executive Operations.</p>
          
          <div class="db-login-err" id="passcode-error">Incorrect passcode. Access denied.</div>
          
          <form id="passcode-form">
            <div class="form-group" style="margin-bottom:24px;">
              <label class="form-label" style="text-align:center;">Atelier Passcode</label>
              <input type="password" class="form-input" id="passcode-field" placeholder="••••••••" style="text-align:center;font-size:22px;letter-spacing:0.3em;padding:12px 15px;">
            </div>
            <button type="submit" class="db-login-btn">Authenticate Access</button>
          </form>
          <p class="db-login-hint">Authorized Equilibria personnel only. Passcode is <strong>equilibria</strong> or <strong>1907</strong>.</p>
        </div>
      </div>
    `;
  }

  function getAdminHTML() {
    var ordersRows = ORDERS.map(function (o) {
      var st = STATUS_MAP[o.status];
      return `
        <tr>
          <td style="font-size:11px;color:var(--charcoal-lt)">${o.id}</td>
          <td class="td-name">${o.name}</td>
          <td class="td-product">${o.product}</td>
          <td><span class="badge ${st.cls}">${st.label}</span></td>
          <td style="font-size:12px">${o.date}</td>
          <td>
            <button style="font-size:9px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--gold-dark);background:none;border:none;cursor:pointer;padding:0">
              Details →
            </button>
          </td>
        </tr>`;
    }).join('');

    var feedCards = INQUIRIES.map(function (q) {
      return `
        <div class="feed-card">
          <div class="feed-card-hdr">
            <span class="feed-name">${q.name}</span>
            <span class="feed-time">${q.time}</span>
          </div>
          <p class="feed-preview">${q.preview}</p>
          <span class="feed-badge">${q.tag}</span>
        </div>`;
    }).join('');

    return `
      <div class="admin-wrap">
        <!-- Top Bar -->
        <header class="admin-topbar">
          <div class="admin-topbar-l">
            <span class="admin-topbar-brand">EQUILIBRIA</span>
            <div class="admin-topbar-sep"></div>
            <span class="admin-topbar-page">Executive Operations</span>
          </div>
          <div class="admin-topbar-r">
            <button class="admin-logout-btn" id="admin-logout-btn">
              Exit Executive Lounge
            </button>
          </div>
        </header>

        <!-- Main Content -->
        <div class="admin-main">
          <!-- KPI Row -->
          <div class="kpi-row">
            <div class="kpi-card">
              <div class="kpi-icon">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
                  <path d="M2 14V6l7-4 7 4v8"/>
                  <rect x="6" y="10" width="3" height="4" rx=".5"/>
                  <rect x="9" y="8" width="3" height="6" rx=".5"/>
                </svg>
              </div>
              <div class="kpi-val" data-count="47">0</div>
              <div class="kpi-lbl">Total Bespoke Orders</div>
              <div class="kpi-trend up">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 9l4-6 4 6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
                +12% this month
              </div>
            </div>

            <div class="kpi-card">
              <div class="kpi-icon">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
                  <rect x="2" y="4" width="14" height="10" rx="1"/>
                  <path d="M5 8h8M5 11h5"/>
                </svg>
              </div>
              <div class="kpi-val" data-count="12">0</div>
              <div class="kpi-lbl">Active Builds</div>
              <div class="kpi-trend up">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 9l4-6 4 6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
                +8% this week
              </div>
            </div>

            <div class="kpi-card">
              <div class="kpi-icon">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
                  <circle cx="9" cy="9" r="7"/>
                  <path d="M9 5v4l3 2"/>
                </svg>
              </div>
              <div class="kpi-val" id="kpi-rev">$0</div>
              <div class="kpi-lbl">Monthly Revenue</div>
              <div class="kpi-trend up">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 9l4-6 4 6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
                +24% vs. last month
              </div>
            </div>
          </div>

          <!-- Grid: Table + Feed -->
          <div class="admin-grid">
            <!-- Orders Table -->
            <div class="admin-panel">
              <h2 class="admin-panel-ttl">Recent Custom Orders</h2>
              <div style="overflow-x:auto">
                <table class="orders-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Client</th>
                      <th>Configuration</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>${ordersRows}</tbody>
                </table>
              </div>
              <div style="margin-top:20px;text-align:right">
                <button class="btn-outline" style="font-size:9.5px;padding:10px 22px" id="admin-orders-btn">
                  All Orders →
                </button>
              </div>
            </div>

            <!-- Inquiry Feed -->
            <div class="admin-panel">
              <h2 class="admin-panel-ttl">Recent Inquiries</h2>
              <div>${feedCards}</div>
              <div style="margin-top:16px;text-align:right">
                <button class="btn-outline" style="font-size:9.5px;padding:10px 22px" id="admin-inquiries-btn">
                  All Inquiries →
                </button>
              </div>
            </div>
          </div><!-- /admin-grid -->
        </div><!-- /admin-main -->
      </div><!-- /admin-wrap -->`;
  }

  /* ═══════════════════════
     STATE & VIEW RENDERERS
  ═══════════════════════ */

  function renderSubView(key) {
    activeTab = key;

    // Remove active class from all tabs, add to current
    if (containerRef) {
      containerRef.querySelectorAll('.db-tab-btn').forEach(function (btn) {
        btn.classList.toggle('active', btn.dataset.subview === key);
      });

      // Hide all panels, show active
      containerRef.querySelectorAll('.db-subview').forEach(function (panel) {
        panel.classList.toggle('active', panel.id === 'db-view-' + key);
      });
    }

    if (key === 'atelier') {
      renderAtelierView();
    } else if (key === 'tracker') {
      renderTrackerView();
    } else if (key === 'access') {
      renderAccessView();
    }
  }

  function renderAtelierView() {
    var panel = document.getElementById('db-view-atelier');
    if (!panel) return;

    panel.innerHTML = getAtelierHTML();

    // Wire up Atelier links
    var btnConfig = document.getElementById('atelier-btn-configure');
    if (btnConfig) {
      btnConfig.addEventListener('click', function (e) {
        e.preventDefault();
        location.hash = '#preview';
      });
    }
    var btnConfigBottom = document.getElementById('atelier-cta-configure-bottom');
    if (btnConfigBottom) {
      btnConfigBottom.addEventListener('click', function (e) {
        e.preventDefault();
        location.hash = '#preview';
      });
    }

    var btnTrack = document.getElementById('atelier-btn-tracker');
    if (btnTrack) {
      btnTrack.addEventListener('click', function () {
        renderSubView('tracker');
      });
    }

    // Swatches interactivity
    var woodElements = panel.querySelectorAll('[data-wood]');
    woodElements.forEach(function (el) {
      el.addEventListener('click', function () {
        woodElements.forEach(function (w) { w.classList.remove('active'); });
        el.classList.add('active');
        activeWood = el.dataset.wood;
        updateMaterialsPreview();
      });
    });

    var leatherElements = panel.querySelectorAll('[data-leather]');
    leatherElements.forEach(function (el) {
      el.addEventListener('click', function () {
        leatherElements.forEach(function (l) { l.classList.remove('active'); });
        el.classList.add('active');
        activeLeather = el.dataset.leather;
        updateMaterialsPreview();
      });
    });

    // Initial Explorer Preview Render
    updateMaterialsPreview();
  }

  function updateMaterialsPreview() {
    var wood = WOOD_DATA[activeWood];
    var leather = LEATHER_DATA[activeLeather];

    var visual = document.getElementById('mat-explorer-preview');
    if (!visual) return;

    // Pairing description builder
    var desc = "";
    if (activeWood === 'walnut') {
      desc = "The dense grain and deep chocolate tones of Black Sea Walnut provide an incredibly rich foundation. Paired with Tuscan " + leather.title + " (" + leather.origin + "), this selection creates a timeless, high-contrast signature look.";
    } else if (activeWood === 'maple') {
      desc = "Clean-grain Vermont Maple offers a luminous, light-filled atmosphere. Paired with Tuscan " + leather.title + ", this combination is popular in contemporary Scandinavian and Japanese-influenced wellness studios.";
    } else if (activeWood === 'oak') {
      desc = "Our Golden Spessart Oak frame highlights classic craftsmanship and rugged elegance. When matched with " + leather.title + ", the golden wood grains blend in absolute harmony.";
    } else if (activeWood === 'ebony') {
      desc = "Obsidian Ebonized Ash offers a bold, dramatic aesthetic. Paired with Tuscan " + leather.title + ", it creates an ultra-sleek, high-fashion statement piece for elite home studios.";
    }

    visual.innerHTML = `
      <div class="mat-preview-visual">
        <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 50%; background: ${wood.color}; transition: background 0.3s ease;"></div>
        <div style="position: absolute; right: 0; top: 0; bottom: 0; width: 50%; background: ${leather.color}; transition: background 0.3s ease;"></div>
        <div style="z-index: 2; background: rgba(249, 249, 246, 0.95); padding: 12px 24px; border: 1px solid var(--gold); border-radius: 2px; text-align: center; box-shadow: var(--sh-md)">
          <span style="font-size: 8.5px; text-transform: uppercase; letter-spacing: 0.15em; color: var(--gold-dark); display: block; margin-bottom: 4px; font-weight:700">Custom Atelier Pairing</span>
          <span style="font-family: var(--ff-serif); font-size: 14px; font-weight: 600; color: var(--charcoal); display: block;">${wood.title}</span>
          <span style="font-size: 10px; color: var(--charcoal-lt); display: block; margin: 2px 0;">and</span>
          <span style="font-family: var(--ff-serif); font-size: 14px; font-weight: 600; color: var(--charcoal); display: block;">${leather.title}</span>
        </div>
      </div>
      <h3 class="mat-preview-title">${wood.title} & ${leather.title.replace(' Leather', '')}</h3>
      <div class="mat-preview-subtitle">${wood.origin} + ${leather.origin}</div>
      <p class="mat-preview-desc">${desc}</p>
    `;
  }

  function renderTrackerView() {
    var panel = document.getElementById('db-view-tracker');
    if (!panel) return;

    panel.innerHTML = getTrackerHTML(orderSearchId);

    var searchForm = document.getElementById('tracker-search-form');
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var val = (document.getElementById('tracker-id-input') || {}).value || '';
        orderSearchId = val.trim().toUpperCase();
        runOrderSearch();
      });
    }

    // Chips clicks
    panel.querySelectorAll('.tracker-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var id = chip.dataset.id;
        orderSearchId = id;
        var inp = document.getElementById('tracker-id-input');
        if (inp) inp.value = id;
        runOrderSearch();
      });
    });

    if (orderSearchId) {
      runOrderSearch();
    }
  }

  function runOrderSearch() {
    var resultsBox = document.getElementById('tracker-results-container');
    if (!resultsBox) return;

    var orderObj = ORDERS.find(function (o) {
      return o.id === orderSearchId;
    });

    resultsBox.innerHTML = getTrackerResultsHTML(orderSearchId, orderObj);
  }

  function renderAccessView() {
    var panel = document.getElementById('db-view-access');
    if (!panel) return;

    if (isLoggedIn) {
      panel.innerHTML = getAdminHTML();

      // Wire admin events
      var btnLogout = document.getElementById('admin-logout-btn');
      if (btnLogout) {
        btnLogout.addEventListener('click', function () {
          isLoggedIn = false;
          renderAccessView();
        });
      }

      var ordersBtn = document.getElementById('admin-orders-btn');
      if (ordersBtn) {
        ordersBtn.addEventListener('click', function () {
          window.showToast && window.showToast("Operational feature in development mode.", "success");
        });
      }
      var inqBtn = document.getElementById('admin-inquiries-btn');
      if (inqBtn) {
        inqBtn.addEventListener('click', function () {
          window.showToast && window.showToast("Operational feature in development mode.", "success");
        });
      }

      // Play KPI Animations
      setTimeout(animateKPIs, 100);
    } else {
      panel.innerHTML = getLoginHTML();

      var form = document.getElementById('passcode-form');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var val = (document.getElementById('passcode-field') || {}).value || '';
          var err = document.getElementById('passcode-error');

          if (val === 'equilibria' || val === '1907') {
            isLoggedIn = true;
            if (err) err.classList.remove('show');
            renderAccessView();
            window.showToast && window.showToast("Atelier Access Granted. Welcome, Administrator.", "success");
          } else {
            if (err) err.classList.add('show');
            window.showToast && window.showToast("Passcode authentication failed.", "error");
          }
        });
      }
    }
  }

  /* ═══════════════════════
     KPI COUNTER ANIMATIONS
  ═══════════════════════ */
  function animateKPIs() {
    /* Numeric counters */
    document.querySelectorAll('.kpi-val[data-count]').forEach(function (el) {
      var target = parseInt(el.dataset.count, 10);
      var t0 = null;
      var dur = 1200;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * e);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });

    /* Revenue counter */
    var revEl = document.getElementById('kpi-rev');
    if (revEl) {
      var target = 2840000;
      var t0 = null;
      var dur = 1400;
      function stepRev(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        var val = Math.round(target * e);
        revEl.textContent = '$' + (val / 1000000).toFixed(2) + 'M';
        if (p < 1) requestAnimationFrame(stepRev);
      }
      requestAnimationFrame(stepRev);
    }
  }

  /* ═══════════════════════
     PUBLIC API
  ═══════════════════════ */
  return {
    mount: function (container) {
      containerRef = container;
      container.innerHTML = getOuterHTML();

      // Wire tabs navigation
      container.querySelectorAll('.db-tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          renderSubView(btn.dataset.subview);
        });
      });

      // Initial subview mounting
      renderSubView(activeTab);
    },
    destroy: function () {
      containerRef = null;
    }
  };
})();
