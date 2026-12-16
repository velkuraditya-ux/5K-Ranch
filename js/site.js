(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* ---------- night / day theme ---------- */
  var THEME_KEY = '5k-theme';
  var dustRgb = '217,195,148';
  function currentTheme() { return root.getAttribute('data-theme') === 'day' ? 'day' : 'night'; }
  function syncTheme() {
    var day = currentTheme() === 'day';
    var label = day ? 'Switch to night mode' : 'Switch to day mode';
    $$('.themeToggle').forEach(function (b) {
      b.setAttribute('aria-label', label);
      b.setAttribute('title', label);
    });
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', day ? '#f6f1e5' : '#070807');
    var v = window.getComputedStyle(root).getPropertyValue('--dust-rgb').trim();
    if (v) dustRgb = v.replace(/\s+/g, '');
  }
  function setTheme(t, persist) {
    if (t === currentTheme()) return;
    if (!reduce) {
      root.classList.add('themeFade');
      window.setTimeout(function () { root.classList.remove('themeFade'); }, 520);
    }
    root.setAttribute('data-theme', t);
    if (persist) { try { localStorage.setItem(THEME_KEY, t); } catch (e) {} }
    syncTheme();
  }
  syncTheme();
  doc.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.themeToggle')) setTheme(currentTheme() === 'day' ? 'night' : 'day', true);
  });
  window.addEventListener('storage', function (e) {
    if (e.key === THEME_KEY && (e.newValue === 'day' || e.newValue === 'night')) setTheme(e.newValue, false);
  });

  /* ---------- modals (content kept exactly as in the approved prototype) ---------- */
  var MODALS = {
    speciesModal:
      '<div class="modalHead"><div><div class="eyebrow">5K Species Program</div><h2 id="speciesName">Species</h2></div><button type="button" class="btn close">Close</button></div>' +
      '<div id="speciesBody"></div>' +
      '<p class="lead sm">Developer concept: each species gets a dedicated page with conservation status, native range, herd overview, breeding objectives, pedigrees, sire and dam lines, offspring, project updates, media and qualified live-sale inquiries.</p>' +
      '<button type="button" class="btn primary" data-open="geneticsModal">Ask About This Program</button>' +
      '<div class="modalNav"><button type="button" class="btn" id="spPrev">\u2190 Previous species</button><button type="button" class="btn" id="spNext">Next species \u2192</button></div>',
    detailModal:
      '<div class="modalHead"><div><div class="eyebrow" id="detailEyebrow"></div><h2 id="detailTitle">Detail</h2></div><button type="button" class="btn close">Close</button></div>' +
      '<div id="detailBody"></div>' +
      '<div class="modalNav" id="detailNav"><button type="button" class="btn" id="dPrev">\u2190 Previous</button><button type="button" class="btn" id="dNext">Next \u2192</button></div>',
    videoModal:
      '<div class="modalHead"><div><div class="eyebrow" id="videoEyebrow"></div><h2 id="videoTitle">Feature</h2></div><button type="button" class="btn close">Close</button></div>' +
      '<div class="videoBox" id="videoBox"></div>' +
      '<p class="note">If the video does not load here, open it on YouTube: <a class="gold" id="videoLink" target="_blank" rel="noopener" href="#">Watch on YouTube</a></p>',
    creatorModal:
      '<div class="modalHead"><div><div class="eyebrow">Creator Collaboration</div><h2>COME DO THE WORK.</h2></div><button type="button" class="btn close">Close</button></div>' +
      '<form novalidate><div class="formGrid">' +
      '<label>Name<input name="name" placeholder="Name" autocomplete="name"></label>' +
      '<label>Platform / Channel<input name="platform" placeholder="YouTube, TikTok, Instagram..."></label>' +
      '<label>Audience Size<input name="audience" placeholder="Approximate reach"></label>' +
      '<label>Channel URL<input name="url" placeholder="Your channel or profile"></label>' +
      '<label class="full">What interests you?<select name="interest"><option>Rare species &amp; genetics</option><option>Animal handling / daily work</option><option>Veterinary / transport</option><option>Hartebeest return</option><option>Conservation documentary</option><option>Other</option></select></label>' +
      '<label class="full">Pitch<textarea name="pitch" rows="4" placeholder="What would you like to create with 5K?"></textarea></label>' +
      '</div><button type="submit" class="btn primary submit">Request Collaboration</button><div class="status" role="status" aria-live="polite"></div></form>',
    partnerModal:
      '<div class="modalHead"><div><div class="eyebrow">Corporate Partnerships</div><h2>BUILD SOMETHING THAT MATTERS.</h2></div><button type="button" class="btn close">Close</button></div>' +
      '<p class="sans muted">No sponsorship packages. No published tiers. No predetermined funding amount. Tell us what your organization wants to accomplish and we\'ll explore what we can build together.</p>' +
      '<form novalidate><div class="formGrid">' +
      '<label>Organization<input name="org" placeholder="Company" autocomplete="organization"></label>' +
      '<label>Name / Title<input name="name" placeholder="Name and role"></label>' +
      '<label>Industry<input name="industry" placeholder="Automotive, apparel, technology..."></label>' +
      '<label>Website<input name="site" placeholder="Company website"></label>' +
      '<label class="full">How would you like to participate?<select name="how"><option>Funding</option><option>Products / Equipment</option><option>Services / Expertise</option><option>Media / Distribution</option><option>Combination</option></select></label>' +
      '<label class="full">What would make this partnership successful for your organization?<textarea name="success" rows="4"></textarea></label>' +
      '</div><button type="submit" class="btn primary submit">Request Partnership Conversation</button><div class="status" role="status" aria-live="polite"></div></form>',
    geneticsModal:
      '<div class="modalHead"><div><div class="eyebrow">5K Elite Genetics</div><h2>QUALIFIED GENETICS INQUIRY.</h2></div><button type="button" class="btn close">Close</button></div>' +
      '<form novalidate><div class="formGrid">' +
      '<label>Name<input name="name" autocomplete="name"></label>' +
      '<label>Ranch / Organization<input name="org" autocomplete="organization"></label>' +
      '<label>Species<select name="species"><option>Greater Kudu</option><option>Sable</option><option>Hartebeest</option><option>Scimitar Oryx</option><option>Dama Gazelle</option><option>Other</option></select></label>' +
      '<label>Email<input name="email" type="email" autocomplete="email"></label>' +
      '<label class="full">Breeding objectives<textarea name="goals" rows="4"></textarea></label>' +
      '</div><button type="submit" class="btn primary submit">Request Information</button><div class="status" role="status" aria-live="polite"></div></form>'
  };
  var BOXCLS = { speciesModal: 'wide', detailModal: 'xl', videoModal: 'xl' };
  var SUBMITTED = 'Prototype captured. In the live build this will route into the 5K CRM / qualification workflow.';

  Object.keys(MODALS).forEach(function (id) {
    var m = doc.createElement('div');
    m.className = 'modal';
    m.id = id;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-hidden', 'true');
    m.innerHTML = '<div class="modalBox' + (BOXCLS[id] ? ' ' + BOXCLS[id] : '') + '">' + MODALS[id] + '</div>';
    var h = $('h2', m);
    if (h) { if (!h.id) h.id = id + 'Title'; m.setAttribute('aria-labelledby', h.id); }
    doc.body.appendChild(m);
  });

  var lastFocus = null;
  function openModal(id) {
    var next = doc.getElementById(id);
    if (!next) return;
    var current = $('.modal.open');
    if (current && current !== next) closeModal(current, true);
    if (!current) lastFocus = doc.activeElement;
    next.classList.add('open');
    next.setAttribute('aria-hidden', 'false');
    root.classList.add('lock');
    next.scrollTop = 0;
    var box = $('.modalBox', next);
    var first = $('input, select, textarea, .btn.primary', box) || $('.close', box);
    window.setTimeout(function () { if (first) first.focus({ preventScroll: true }); }, 120);
  }
  function closeModal(m, keepLock) {
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    var st = $('.status', m);
    if (st) { st.textContent = ''; st.classList.remove('show'); }
    if (m.id === 'videoModal') { var vb = $('#videoBox'); if (vb) vb.innerHTML = ''; }
    if (!keepLock) {
      root.classList.remove('lock');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
  }

  doc.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open]');
    if (opener) { e.preventDefault(); closeMobile(); openModal(opener.getAttribute('data-open')); return; }
    var closer = e.target.closest('.modal .close');
    if (closer) { closeModal(closer.closest('.modal')); return; }
    if (e.target.classList && e.target.classList.contains('modal')) closeModal(e.target);
  });
  doc.addEventListener('submit', function (e) {
    var form = e.target.closest('.modal form');
    if (!form) return;
    e.preventDefault();
    var st = $('.status', form);
    st.classList.remove('show');
    void st.offsetWidth;
    st.textContent = SUBMITTED;
    st.classList.add('show');
  });
  doc.addEventListener('keydown', function (e) {
    var m = $('.modal.open');
    if (!m) return;
    if (e.key === 'Escape') { closeModal(m); return; }
    if (e.key !== 'Tab') return;
    var f = $$('a[href], button:not([disabled]), input, select, textarea', m).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  /* ---------- header, progress, mobile menu ---------- */
  var top = $('.top');
  var bar = $('.progress');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.pageYOffset || root.scrollTop;
      if (top) top.classList.toggle('is-scrolled', y > 24);
      if (bar) {
        var h = root.scrollHeight - window.innerHeight;
        bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  var mBtn = $('#mobileNavBtn');
  var mNav = $('#mobileNav');
  function closeMobile() {
    if (!mNav || !mNav.classList.contains('open')) return;
    mNav.classList.remove('open');
    mBtn.setAttribute('aria-expanded', 'false');
    mBtn.textContent = 'Menu';
  }
  if (mBtn && mNav) {
    mBtn.addEventListener('click', function () {
      var open = mNav.classList.toggle('open');
      mBtn.setAttribute('aria-expanded', String(open));
      mBtn.textContent = open ? 'Close' : 'Menu';
    });
    mNav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMobile(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1100) closeMobile(); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMobile(); });
  }

  /* ---------- scroll reveal with stagger ---------- */
  var targets = $$('[data-r]');
  $$('[data-stagger]').forEach(function (g) {
    $$(':scope > [data-r]', g).forEach(function (c, i) { c.style.setProperty('--d', i * 90); });
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('is-in'); });
  }

  /* ---------- pointer spotlight + 3D Apple glass tilt ---------- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    var tiltSel = '.panel.clickable, .species, .storyCard, .card, .photoTile';
    doc.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest('.panel, .species, .storyCard, .card, .photoTile');
      if (!el) return;
      var r = el.getBoundingClientRect();
      var x = e.clientX - r.left;
      var y = e.clientY - r.top;
      el.style.setProperty('--mx', x + 'px');
      el.style.setProperty('--my', y + 'px');
      if (el.matches(tiltSel)) {
        var rx = ((y / r.height) - 0.5) * -9;
        var ry = ((x / r.width) - 0.5) * 9;
        el.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px) scale(1.015)';
        el.classList.add('is-tilting');
      }
    }, { passive: true });
    doc.addEventListener('pointerout', function (e) {
      var el = e.target.closest && e.target.closest(tiltSel);
      if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
      el.style.transform = '';
      el.classList.remove('is-tilting');
    }, { passive: true });
  }

  /* ---------- drifting gold dust ---------- */
  $$('.dust').forEach(function (cv) {
    if (reduce || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var parent = cv.parentElement;
    var dots = [];
    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var running = false, raf = 0;
    function size() {
      w = parent.clientWidth; h = parent.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(46, w * h / 16000));
      dots = [];
      for (var i = 0; i < n; i++) dots.push({
        x: Math.random() * w, y: Math.random() * h,
        r: 0.5 + Math.random() * 1.5, v: 0.12 + Math.random() * 0.35,
        s: Math.random() * 6.28, a: 0.12 + Math.random() * 0.4
      });
    }
    function frame(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.y -= d.v; d.x += Math.sin(t / 1800 + d.s) * 0.18;
        if (d.y < -4) { d.y = h + 4; d.x = Math.random() * w; }
        var tw = 0.6 + 0.4 * Math.sin(t / 900 + d.s);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + dustRgb + ',' + (d.a * tw).toFixed(3) + ')';
        ctx.arc(d.x, d.y, d.r, 0, 6.2832);
        ctx.fill();
      }
      raf = window.requestAnimationFrame(frame);
    }
    function start() { if (!running) { running = true; raf = window.requestAnimationFrame(frame); } }
    function stop() { running = false; window.cancelAnimationFrame(raf); }
    size();
    window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }).observe(parent);
    } else { start(); }
    doc.addEventListener('visibilitychange', function () { doc.hidden ? stop() : start(); });
  });

  /* ---------- hartebeest journey ---------- */
  var jBtn = $('#journeyBtn');
  var jWrap = $('#journeyWrap');
  if (jBtn && jWrap) {
    jBtn.addEventListener('click', function () {
      var open = jWrap.classList.toggle('open');
      jBtn.textContent = open ? 'Hide Journey \u2191' : 'Follow The Journey \u2193';
      jBtn.setAttribute('aria-expanded', String(open));
      if (open) window.setTimeout(function () { jWrap.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, 120);
    });
  }

  /* ---------- species filter + modal ---------- */
  var species = $$('.species');
  var filters = $$('[data-filter]');
  var spIndex = 0;
  function visibleSpecies() { return species.filter(function (c) { return !c.hidden; }); }
  function showSpecies(c) {
    var key = c.dataset.key;
    var tpl = doc.getElementById('sp-' + key);
    $('#speciesName').textContent = c.dataset.name;
    var body = $('#speciesBody');
    body.innerHTML = '';
    if (tpl) body.appendChild(tpl.content.cloneNode(true));
    spIndex = species.indexOf(c);
    var mainImg = $('.spFig img', body);
    var thumbs = $$('.spThumb', body);
    if (mainImg && thumbs.length) {
      thumbs.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var src = btn.getAttribute('data-src');
          if (!src) return;
          mainImg.src = src;
          mainImg.classList.add('noKb');
          thumbs.forEach(function (b) { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
          btn.classList.add('active');
          btn.setAttribute('aria-pressed', 'true');
        });
      });
    }
  }
  function stepSpecies(dir) {
    var v = visibleSpecies();
    if (!v.length) return;
    var i = v.indexOf(species[spIndex]);
    var n = v[(i + dir + v.length) % v.length];
    var box = $('#speciesModal .modalBox');
    box.classList.add('swap');
    window.setTimeout(function () { showSpecies(n); box.classList.remove('swap'); }, reduce ? 0 : 200);
  }
  if (species.length) {
    species.forEach(function (c, i) { c.style.viewTransitionName = 'sp' + i; });
    var apply = function (f) {
      species.forEach(function (c) {
        var show = f === 'all' || c.dataset.kind.indexOf(f) > -1;
        c.hidden = !show;
      });
    };
    filters.forEach(function (b) {
      b.addEventListener('click', function () {
        filters.forEach(function (x) { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('active');
        b.setAttribute('aria-pressed', 'true');
        var f = b.dataset.filter;
        if (doc.startViewTransition && !reduce) doc.startViewTransition(function () { apply(f); });
        else apply(f);
        placeIndicators();
      });
    });
    $$('[data-filter-go]').forEach(function (g) {
      var go = function () {
        var b = $('[data-filter="' + g.dataset.filterGo + '"]');
        if (b) b.click();
        var grid = $('#speciesGrid');
        if (grid) grid.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      };
      g.addEventListener('click', go);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    species.forEach(function (c) {
      var go = function () { showSpecies(c); openModal('speciesModal'); };
      c.addEventListener('click', go);
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
      });
    });
    doc.addEventListener('click', function (e) {
      if (e.target.closest('#spPrev')) stepSpecies(-1);
      if (e.target.closest('#spNext')) stepSpecies(1);
      var jump = e.target.closest('[data-species-jump]');
      if (jump) {
        var target = $('.species[data-key="' + jump.getAttribute('data-species-jump') + '"]');
        if (target) {
          if (target.hidden) {
            var allBtn = $('[data-filter="all"]');
            if (allBtn) allBtn.click();
          }
          target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
          showSpecies(target);
          openModal('speciesModal');
        }
      }
    });
  }

  /* ---------- generic detail modal (clickable cards) ---------- */
  var detailEl = null;
  function groupOf(el) { return $$('[data-detail][data-group="' + el.dataset.group + '"]'); }
  /* detail modal card design: icons, labels and accents are presentation only; the copy comes from the page templates */
  var ICON = {
    doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="1"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    share: '<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 11l8-4M8 13l8 4"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    users: '<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6"/><circle cx="17" cy="9.5" r="2.3"/><path d="M16.5 14.6c2.3 0 3.6 1.4 4 3.9"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="9" r="2"/><path d="M6 7v10M18 11c0 4-6 3-12 6"/>',
    plus: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
    retire: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M8.8 12l2.3 2.3 4.2-4.6"/>',
    alert: '<path d="M12 4l9 15.5H3z"/><path d="M12 10v4.5M12 17.2v.1"/>',
    scale: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-2.5 6a3 3 0 0 0 5 0zM19 7l-2.5 6a3 3 0 0 0 5 0z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
    dna: '<path d="M7 3c0 6 10 6 10 12s-10 3-10 6M17 3c0 6-10 6-10 12M8.5 7h7M8.5 17h7"/>',
    leaf: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-13 15z"/><path d="M5 19c3-5 6-8 10-10"/>',
    door: '<path d="M6 21V4h12v17M4 21h16"/><circle cx="15" cy="12.5" r=".8"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.5-1-1.600-1.500-2.800-1.500-1.500 0-2.700.8-2.700 2 0 3 5.700 1.500 5.700 4.500 0 1.200-1.200 2-2.800 2-1.300 0-2.400-.6-2.900-1.600M12 6.200v1.500M12 16.300v1.500"/>',
    tool: '<path d="M14.700 6.300a4 4 0 0 0-5.400 5.200L4 16.800 7.200 20l5.300-5.300a4 4 0 0 0 5.200-5.400l-2.500 2.500-2.200-.5-.5-2.200z"/>',
    flask: '<path d="M9.500 3.500h5M10.500 3.500v6L5 19a1.500 1.500 0 0 0 1.300 2h11.400A1.500 1.500 0 0 0 19 19l-5.500-9.500v-6"/><path d="M8 15h8"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
    camera: '<path d="M4 8h3l1.500-2.500h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
    globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3 3 3 14 0 17M12 3.500c-3 3-3 14 0 17"/>',
    megaphone: '<path d="M4 10v4h3l8 4V6L7 10z"/><path d="M18 9.500c1.200.9 1.200 4.100 0 5M8 14l1 5h2.500l-1-4.500"/>',
    star: '<path d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6-5.300-2.900-5.300 2.900 1.100-6L3.400 9.800l6-.8z"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3.500V16h-7"/><circle cx="7" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>',
    hammer: '<path d="M4 20l7-7M9 8l4-4 6 6-4 4zM12.500 6.500l5 5"/><path d="M3 21h8"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.800" cy="6" r="1"/><circle cx="4.800" cy="12" r="1"/><circle cx="4.800" cy="18" r="1"/>',
    search: '<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5.500 5.500"/>',
    check: '<circle cx="12" cy="12" r="8.500"/><path d="M8 12.300l2.800 2.800L16.200 9.500"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .5-8 5.500 5.500 0 0 0-10.700 1.500A3.300 3.300 0 0 0 7 18z"/>'
  };
  var DETAIL_UI = {
    'gen-document': [['doc', 'Identify'], ['calendar', 'Record'], ['share', 'Share'], ['eye', 'Close gaps']],
    'gen-diversify': [['users', 'Founders'], ['chart', 'Track'], ['branch', 'Lines'], ['share', 'Offer']],
    'gen-select': [['branch', 'Pair'], ['plus', 'Add'], ['retire', 'Retire'], ['target', 'Goal']],
    'gen-manage': [['shield', 'Monitor'], ['alert', 'Respond'], ['scale', 'Balance'], ['calendar', 'Review']],
    'flow-5k': [['heart', 'Care'], ['dna', 'Genetics'], ['leaf', 'Habitat'], ['door', 'Access']],
    'flow-partners': [['coin', 'Capital'], ['tool', 'Equipment'], ['flask', 'Expertise'], ['link', 'Alignment']],
    'flow-creators': [['camera', 'Participate'], ['globe', 'Reach'], ['megaphone', 'Awareness'], ['users', 'Growth']],
    'pt-species': [['heart', 'Support'], ['chart', 'Progress'], ['star', 'Recognition'], ['leaf', 'Restoration']],
    'pt-ops': [['truck', 'Equipment'], ['tool', 'Expertise'], ['eye', 'In use'], ['star', 'Visibility']],
    'pt-media': [['camera', 'Produce'], ['users', 'Audience'], ['globe', 'Story'], ['target', 'Goals']],
    'pt-science': [['flask', 'Research'], ['users', 'Collaborate'], ['shield', 'Credibility'], ['doc', 'Insight']],
    'ak-auctions': [['hammer', 'Bidding'], ['users', 'Access'], ['shield', 'Trust']],
    'ak-genetics': [['doc', 'Lines'], ['dna', '5K fit'], ['target', 'Match']],
    'ak-tools': [['list', 'Listings'], ['eye', 'Detail'], ['users', 'Breeders']],
    'ak-intel': [['chart', 'Trends'], ['target', 'Pricing'], ['share', 'Shared']],
    'ak-media': [['doc', 'Coverage'], ['star', 'Spotlights'], ['globe', 'Audience']],
    'ak-network': [['users', 'Connect'], ['search', 'Find'], ['link', 'Relationships']],
    'act-handling': [['shield', 'Safe'], ['heart', 'Low stress'], ['check', 'Genuine']],
    'act-transports': [['truck', 'Journey'], ['cloud', 'Welfare'], ['camera', 'Content']],
    'act-births': [['heart', 'Season'], ['doc', 'Checks'], ['star', 'Purpose']],
    'act-breeding': [['branch', 'Pedigree'], ['users', 'Herd'], ['dna', 'Genetics']],
    'act-habitat': [['leaf', 'Projects'], ['tool', 'Field days'], ['globe', 'Honest']],
    'act-vet': [['shield', 'Checks'], ['users', 'Team'], ['flask', 'Science']]
  };
  var ACCENT = {
    'flow-5k': 'gold', 'flow-partners': 'copper', 'flow-creators': 'sage',
    genetics: 'teal', ptypes: 'violet', activities: 'rose', ak: 'blue'
  };
  var SVGNS = 'http://www.w3.org/2000/svg';
  function iconSvg(name) {
    var s = doc.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    s.innerHTML = ICON[name] || ICON.star;
    return s;
  }
  function decorateDetail(body, id, group) {
    var ui = DETAIL_UI[id] || [];
    $$('.dlist li', body).forEach(function (li, i) {
      li.style.setProperty('--k', i);
      var u = ui[i] || ['star', 'Point'];
      var txt = doc.createElement('span');
      txt.className = 'dtxt';
      while (li.firstChild) txt.appendChild(li.firstChild);
      var ico = doc.createElement('span');
      ico.className = 'dico';
      ico.appendChild(iconSvg(u[0]));
      var lab = doc.createElement('span');
      lab.className = 'dlab';
      lab.textContent = u[1];
      var num = doc.createElement('span');
      num.className = 'dnum';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = (i + 1 < 10 ? '0' : '') + (i + 1);
      var main = doc.createElement('span');
      main.className = 'dmain';
      main.appendChild(lab);
      main.appendChild(txt);
      li.appendChild(ico);
      li.appendChild(main);
      li.appendChild(num);
    });
    $$('.detailMeta span', body).forEach(function (sp, i) {
      sp.style.setProperty('--k', i);
      var t = sp.textContent;
      var c = t.indexOf(':');
      if (c > 0) {
        sp.textContent = '';
        var k = doc.createElement('b');
        k.textContent = t.slice(0, c + 1);
        var v = doc.createElement('em');
        v.textContent = t.slice(c + 1).replace(/^\s+/, '');
        sp.appendChild(k);
        sp.appendChild(v);
        sp.classList.add('kv');
      }
    });
  }

  function showDetail(el) {
    var tpl = doc.getElementById('detail-' + el.dataset.detail);
    if (!tpl) return;
    detailEl = el;
    $('#detailEyebrow').textContent = tpl.dataset.eyebrow || '';
    $('#detailTitle').textContent = tpl.dataset.title || '';
    var body = $('#detailBody');
    body.innerHTML = '';
    body.appendChild(tpl.content.cloneNode(true));
    decorateDetail(body, el.dataset.detail, el.dataset.group);
    $('#detailModal .modalBox').setAttribute('data-acc', ACCENT[el.dataset.detail] || ACCENT[el.dataset.group] || 'gold');
    var g = groupOf(el);
    $('#detailNav').style.display = g.length > 1 ? 'flex' : 'none';
  }
  function stepDetail(dir) {
    var g = groupOf(detailEl);
    var n = g[(g.indexOf(detailEl) + dir + g.length) % g.length];
    var box = $('#detailModal .modalBox');
    box.classList.add('swap');
    window.setTimeout(function () { showDetail(n); box.classList.remove('swap'); }, reduce ? 0 : 200);
  }
  doc.addEventListener('click', function (e) {
    var d = e.target.closest('[data-detail]');
    if (d && !e.target.closest('a')) { showDetail(d); openModal('detailModal'); return; }
    if (e.target.closest('#dPrev')) stepDetail(-1);
    if (e.target.closest('#dNext')) stepDetail(1);
    var v = e.target.closest('[data-video]');
    if (v) {
      e.preventDefault();
      $('#videoEyebrow').textContent = v.dataset.eyebrow || '';
      $('#videoTitle').textContent = v.dataset.title || '';
      $('#videoLink').href = 'https://youtu.be/' + v.dataset.video;
      $('#videoBox').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + v.dataset.video + '?autoplay=1&rel=0" title="' + (v.dataset.title || 'Video') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
      openModal('videoModal');
    }
  });
  doc.addEventListener('keydown', function (e) {
    var d = e.target.closest && e.target.closest('[data-detail][role="button"]');
    if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); d.click(); }
  });

  /* ---------- management tabs (panes keep the prototype copy) ---------- */
  var mTabs = $$('[data-management]');
  if (mTabs.length) {
    var panes = $$('.mpane');
    var selectTab = function (b) {
      mTabs.forEach(function (x) { x.classList.remove('active'); x.setAttribute('aria-selected', 'false'); x.tabIndex = -1; });
      b.classList.add('active');
      b.setAttribute('aria-selected', 'true');
      b.tabIndex = 0;
      panes.forEach(function (p) { p.classList.toggle('on', p.id === 'mp-' + b.dataset.management); });
      placeIndicators();
    };
    mTabs.forEach(function (b, i) {
      b.addEventListener('click', function () { selectTab(b); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = mTabs[(i + 1) % mTabs.length];
        if (e.key === 'ArrowLeft') n = mTabs[(i - 1 + mTabs.length) % mTabs.length];
        if (n) { e.preventDefault(); n.focus(); selectTab(n); }
      });
    });
  }

  /* ---------- sliding highlight behind active tab ---------- */
  var indicators = [];
  $$('.tabs').forEach(function (t) {
    if (!$('.tab', t)) return;
    var ind = doc.createElement('span');
    ind.className = 'tabInd';
    ind.setAttribute('aria-hidden', 'true');
    t.insertBefore(ind, t.firstChild);
    indicators.push({ t: t, ind: ind });
  });
  function placeIndicators() {
    indicators.forEach(function (o) {
      var a = $('.tab.active', o.t);
      if (!a) return;
      o.ind.style.left = a.offsetLeft + 'px';
      o.ind.style.top = a.offsetTop + 'px';
      o.ind.style.width = a.offsetWidth + 'px';
      o.ind.style.height = a.offsetHeight + 'px';
      o.t.classList.add('ready');
    });
  }
  placeIndicators();
  window.addEventListener('resize', placeIndicators);
  window.addEventListener('load', placeIndicators);

  /* ---------- accordion ---------- */
  doc.addEventListener('click', function (e) {
    var q = e.target.closest('.accQ');
    if (!q) return;
    var item = q.parentElement;
    var open = item.classList.toggle('open');
    q.setAttribute('aria-expanded', String(open));
  });

  /* ---------- 3D tilt on feature cards ---------- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    $$('.tilt').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        c.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
        c.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- scroll-linked vertical flow ---------- */
  var vflows = $$('.vflow');
  function updateFlows() {
    var vh = window.innerHeight;
    vflows.forEach(function (f) {
      var r = f.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (vh * 0.62 - r.top) / r.height));
      f.style.setProperty('--p', p.toFixed(3));
      $$('.vstep', f).forEach(function (s) {
        var sr = s.getBoundingClientRect();
        s.classList.toggle('on', sr.top < vh * 0.62);
      });
    });
  }
  if (vflows.length) {
    window.addEventListener('scroll', function () { window.requestAnimationFrame(updateFlows); }, { passive: true });
    window.addEventListener('resize', updateFlows);
    updateFlows();
  }

  /* ---------- shared helpers for the step visuals ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(name, attrs) {
    var n = doc.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  var renders = [];
  var rebuilds = [];
  var vizTick = false;
  function runAll() { vizTick = false; renders.forEach(function (f) { f(); }); }
  function schedule() { if (!vizTick) { vizTick = true; window.requestAnimationFrame(runAll); } }
  function rebuildAll() { rebuilds.forEach(function (f) { f(); }); schedule(); }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', rebuildAll);
  window.addEventListener('load', rebuildAll);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(rebuildAll);
  function watch(el) { if (window.ResizeObserver) new ResizeObserver(rebuildAll).observe(el); }

  doc.addEventListener('click', function (e) {
    var it = e.target.closest('[data-pick]');
    if (!it) return;
    var sibs = $$('[data-pick]', it.parentElement);
    sibs.forEach(function (s) { s.classList.toggle('sel', s === it && !it.classList.contains('sel')); });
    schedule();
  });
  doc.addEventListener('keydown', function (e) {
    var it = e.target.closest && e.target.closest('[data-pick]');
    if (it && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); it.click(); }
  });

  /* ---------- Genetics: DNA double helix ---------- */
  $$('.helixFlow').forEach(function (root) {
    var holder = $('.helixSvg', root);
    var steps = $$('.hstep', root);
    var svg = svgEl('svg', {});
    var sA = svgEl('path', { 'class': 'st', pathLength: 1 });
    var sB = svgEl('path', { 'class': 'st st2', pathLength: 1 });
    var gR = svgEl('g', {});
    var gN = svgEl('g', {});
    svg.appendChild(gR); svg.appendChild(sA); svg.appendChild(sB); svg.appendChild(gN);
    holder.appendChild(svg);
    var W = 0, H = 0, rungs = [], nodes = [], ys = [], STEP = 12;
    function build() {
      W = holder.clientWidth; H = holder.clientHeight;
      if (!W || !H) return;
      svg.setAttribute('width', W); svg.setAttribute('height', H);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      gR.innerHTML = ''; gN.innerHTML = '';
      rungs = []; nodes = [];
      for (var y = 6; y < H - 2; y += STEP) {
        var l = svgEl('line', { 'class': 'rg' });
        gR.appendChild(l);
        rungs.push({ y: y, el: l });
      }
      ys = steps.map(function (li) { return li.offsetTop + li.offsetHeight / 2; });
      steps.forEach(function (li, i) {
        var g = svgEl('g', { 'class': 'nd' });
        var rung = svgEl('line', { 'class': 'nrung' });
        var b1 = svgEl('circle', { 'class': 'nbead', r: 5 });
        var b2 = svgEl('circle', { 'class': 'nbead', r: 5 });
        var core = svgEl('circle', { 'class': 'ncore', r: Math.max(11, W * 0.11), cx: W / 2, cy: ys[i] });
        var t = svgEl('text', { 'class': 'ntxt', x: W / 2, y: ys[i] });
        t.textContent = ('0' + (i + 1)).slice(-2);
        [rung, b1, b2, core, t].forEach(function (n) { g.appendChild(n); });
        gN.appendChild(g);
        nodes.push({ g: g, rung: rung, b1: b1, b2: b2 });
      });
    }
    function render() {
      if (!W || !H) return;
      var vh = window.innerHeight;
      var r = root.getBoundingClientRect();
      var p = reduce ? 1 : clamp01((vh * 0.7 - r.top) / r.height);
      var cx = W / 2, amp = W * 0.36;
      var period = Math.max(150, H / 5.2);
      var phase = reduce ? 0.6 : (window.scrollY * 0.0042);
      var dA = '', dB = '';
      for (var y = 0; y <= H; y += 4) {
        var th = 6.2832 * y / period + phase;
        var s = Math.sin(th) * amp;
        dA += (y ? 'L' : 'M') + (cx + s).toFixed(1) + ' ' + y;
        dB += (y ? 'L' : 'M') + (cx - s).toFixed(1) + ' ' + y;
      }
      sA.setAttribute('d', dA); sB.setAttribute('d', dB);
      sA.style.strokeDashoffset = 1 - p; sB.style.strokeDashoffset = 1 - p;
      var reveal = p * H;
      rungs.forEach(function (o) {
        var sn = Math.sin(6.2832 * o.y / period + phase);
        var x = sn * amp;
        o.el.setAttribute('x1', cx + x); o.el.setAttribute('x2', cx - x);
        o.el.setAttribute('y1', o.y); o.el.setAttribute('y2', o.y);
        o.el.style.opacity = (clamp01((reveal - o.y) / 40) * (0.12 + 0.55 * Math.abs(sn))).toFixed(3);
      });
      nodes.forEach(function (n, i) {
        var sn = Math.sin(6.2832 * ys[i] / period + phase);
        var x = sn * amp;
        n.rung.setAttribute('x1', cx + x); n.rung.setAttribute('x2', cx - x);
        n.rung.setAttribute('y1', ys[i]); n.rung.setAttribute('y2', ys[i]);
        n.b1.setAttribute('cx', cx + x); n.b1.setAttribute('cy', ys[i]);
        n.b2.setAttribute('cx', cx - x); n.b2.setAttribute('cy', ys[i]);
        var on = reveal >= ys[i] - 8;
        n.g.classList.toggle('on', on);
        n.g.classList.toggle('sel', steps[i].classList.contains('sel'));
        steps[i].classList.toggle('on', on);
      });
    }
    rebuilds.push(build); renders.push(render); watch(root);
    build(); render();
  });

  /* ---------- Management: branching decision tree ---------- */
  $$('.tree').forEach(function (root) {
    var svg = $('.treeSvg', root);
    var nodes = $$('.tn', root);
    var chips = $$('.tb', root);
    var info = $('.tinfo', root);
    var conns = [];
    function rel(el, bottom) {
      var rr = root.getBoundingClientRect(), r = el.getBoundingClientRect();
      return { x: r.left - rr.left + r.width / 2, y: (bottom ? r.bottom : r.top) - rr.top };
    }
    function curve(a, b) {
      var d = (b.y - a.y) * 0.5;
      return 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + 'C' + a.x.toFixed(1) + ' ' + (a.y + d).toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + (b.y - d).toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
    }
    function add(from, to, b) {
      var a = rel(from, true), c = rel(to, false);
      var d = curve(a, c);
      var gh = svgEl('path', { 'class': 'gh', d: d });
      var lv = svgEl('path', { 'class': 'lv', d: d, pathLength: 1 });
      svg.appendChild(gh); svg.appendChild(lv);
      conns.push({ gh: gh, lv: lv, y1: a.y, y2: c.y, b: b });
    }
    function build() {
      svg.innerHTML = ''; conns = [];
      if (nodes.length < 5) return;
      add(nodes[0], nodes[1]); add(nodes[1], nodes[2]);
      chips.forEach(function (c, i) { add(nodes[2], c, i); });
      chips.forEach(function (c, i) { add(c, nodes[3], i); });
      add(nodes[3], nodes[4]);
      mark();
    }
    function mark() {
      var ch = root.getAttribute('data-chosen');
      conns.forEach(function (c) {
        var isB = c.b !== undefined;
        c.lv.classList.toggle('hot', isB && ch !== null && +ch === c.b);
        c.lv.classList.toggle('dim', isB && ch !== null && +ch !== c.b);
        c.gh.classList.toggle('dim', isB && ch !== null && +ch !== c.b);
      });
    }
    function render() {
      var vh = window.innerHeight;
      var top = root.getBoundingClientRect().top;
      var line = vh * 0.72;
      conns.forEach(function (c) {
        var p = reduce ? 1 : clamp01((line - (top + c.y1)) / Math.max(40, c.y2 - c.y1));
        c.lv.style.strokeDashoffset = 1 - p;
      });
      nodes.forEach(function (n) { n.classList.toggle('on', reduce || n.getBoundingClientRect().top < line); });
      chips.forEach(function (n) { n.classList.toggle('on', reduce || n.getBoundingClientRect().top < line); });
    }
    chips.forEach(function (c, i) {
      c.addEventListener('click', function () {
        var was = c.getAttribute('aria-pressed') === 'true';
        chips.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        if (was) { root.removeAttribute('data-chosen'); info.textContent = 'Select a path to see how it plays out.'; }
        else { c.setAttribute('aria-pressed', 'true'); root.setAttribute('data-chosen', i); info.textContent = c.dataset.desc; }
        mark();
      });
    });
    rebuilds.push(build); renders.push(render); watch(root);
    build(); render();
  });

  /* ---------- Stories: film strip ---------- */
  $$('.film').forEach(function (root) {
    var frames = $$('.frame', root);
    var tcnow = $('.tcnow', root);
    var wide = window.matchMedia('(min-width: 1101px)');
    function pad(n) { return ('0' + n).slice(-2); }
    function render() {
      var vh = window.innerHeight;
      var r = root.getBoundingClientRect();
      var span = wide.matches ? Math.min(r.height, vh * 0.3) : r.height;
      var p = reduce ? 1 : clamp01((vh * 0.82 - r.top) / span);
      root.style.setProperty('--fp', p.toFixed(3));
      var count = 0;
      frames.forEach(function (f, i) {
        var on = p >= (i + 0.35) / frames.length * 0.98;
        f.classList.toggle('on', on);
        if (on) count = i + 1;
      });
      var sel = frames.filter(function (f) { return f.classList.contains('sel'); })[0];
      tcnow.textContent = sel ? sel.dataset.tc : '00:00:' + pad(count);
    }
    renders.push(render);
    render();
  });

  /* ---------- Partners: rising mission path ---------- */
  $$('.rise').forEach(function (root) {
    var svg = $('.riseSvg', root);
    var nodes = $$('.rn', root);
    var segs = [], total = 0, trav = null, ring = null;
    function build() {
      svg.innerHTML = ''; segs = []; total = 0;
      var rr = root.getBoundingClientRect();
      var pts = nodes.map(function (n) {
        var r = $('.rdot', n).getBoundingClientRect();
        return { x: r.left - rr.left + r.width / 2, y: r.top - rr.top + r.height / 2 };
      });
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1], d;
        if (Math.abs(b.y - a.y) > Math.abs(b.x - a.x)) {
          var m = (b.y - a.y) * 0.5;
          d = 'M' + a.x + ' ' + a.y + 'C' + a.x + ' ' + (a.y + m) + ' ' + b.x + ' ' + (b.y - m) + ' ' + b.x + ' ' + b.y;
        } else {
          var h = (b.x - a.x) * 0.5;
          d = 'M' + a.x + ' ' + a.y + 'C' + (a.x + h) + ' ' + a.y + ' ' + (b.x - h) + ' ' + b.y + ' ' + b.x + ' ' + b.y;
        }
        var gh = svgEl('path', { 'class': 'gh', d: d });
        var lv = svgEl('path', { 'class': 'lv', d: d });
        svg.appendChild(gh); svg.appendChild(lv);
        var len = lv.getTotalLength();
        lv.style.strokeDasharray = len;
        segs.push({ lv: lv, len: len, start: total });
        total += len;
      }
      ring = svgEl('circle', { 'class': 'tr', r: 12 });
      trav = svgEl('circle', { 'class': 'tv', r: 5 });
      svg.appendChild(ring); svg.appendChild(trav);
    }
    function render() {
      if (!segs.length) return;
      var vh = window.innerHeight;
      var r = root.getBoundingClientRect();
      var wide = window.matchMedia('(min-width: 1101px)').matches;
      var span = wide ? Math.min(r.height, vh * 0.55) : r.height;
      var p = reduce ? 1 : clamp01((vh * 0.78 - r.top) / span);
      var D = p * total;
      segs.forEach(function (s) {
        var drawn = Math.max(0, Math.min(s.len, D - s.start));
        s.lv.style.strokeDashoffset = s.len - drawn;
      });
      var seg = segs[0];
      for (var i = 0; i < segs.length; i++) { if (D >= segs[i].start) seg = segs[i]; }
      var pt = seg.lv.getPointAtLength(Math.max(0, Math.min(seg.len, D - seg.start)));
      trav.setAttribute('cx', pt.x); trav.setAttribute('cy', pt.y);
      ring.setAttribute('cx', pt.x); ring.setAttribute('cy', pt.y);
      nodes.forEach(function (n, i) {
        var at = i < segs.length ? segs[i].start : total;
        n.classList.toggle('on', D >= at - 2);
      });
    }
    rebuilds.push(build); renders.push(render); watch(root);
    build(); render();
  });

  /* ---------- emblem: intro, watermarks, seals, accents ---------- */
  var htmlEl = doc.documentElement;
  var LOGO = 'images/logo-5k.png';
  function emblemUse(cls) {
    var i = doc.createElement('img');
    i.className = 'emb ' + (cls || '');
    i.src = LOGO;
    i.alt = '';
    i.width = 480; i.height = 480;
    i.decoding = 'async';
    i.setAttribute('aria-hidden', 'true');
    return i;
  }

  if (htmlEl.classList.contains('intro')) {
    var ov = doc.createElement('div');
    ov.className = 'introOv';
    ov.setAttribute('aria-hidden', 'true');
    var iimg = emblemUse('introEmb');
    iimg.loading = 'eager';
    ov.appendChild(iimg);
    doc.body.appendChild(ov);
    var finished = false;
    var finish = function () {
      if (finished) return;
      finished = true;
      ov.classList.add('out');
      htmlEl.classList.remove('intro');
      window.setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 1000);
    };
    window.setTimeout(finish, 3000);
    ['click', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { ov.addEventListener(ev, finish, { once: true }); });
    doc.addEventListener('keydown', finish, { once: true });
  }

  $$('.card, .species').forEach(function (c) { c.appendChild(emblemUse('cardEmb')); });
  $$('.btn.primary').forEach(function (b) { b.insertBefore(emblemUse('btnEmb'), b.firstChild); });

  /* ---------- static centered page watermark ---------- */
  var wm = $('.pageWm');
  if (wm) {
    try { sessionStorage.removeItem('5k-wm'); } catch (e) {}
    wm.style.transform = '';
  }
  if (false) {
  var WM_KEY = '5k-wm';
  var ROT_PER_PX = 0.09;
  var wmState = null;
  try { wmState = JSON.parse(sessionStorage.getItem(WM_KEY) || 'null'); } catch (e) {}
  if (wm) {
    var wmBase = wmState && isFinite(wmState.rot) ? wmState.rot : 0;
    var wmY = wmState && isFinite(wmState.y) ? wmState.y : null;
    var wmRot = wmBase;
    var wmTargetRot = wmBase;
    var wmTargetY = 0;
    var wmLoop = false;
    var wmTargets = function () {
      var vh = window.innerHeight;
      var max = Math.max(1, doc.documentElement.scrollHeight - vh);
      var p = Math.max(0, Math.min(1, window.scrollY / max));
      wmTargetY = vh * (0.2 + 0.6 * p);
      wmTargetRot = wmBase + window.scrollY * ROT_PER_PX;
    };
    var wmPaint = function () {
      wm.style.transform = 'translate3d(-50%,' + wmY.toFixed(1) + 'px,0) translateY(-50%) rotate(' + wmRot.toFixed(2) + 'deg)';
    };
    var wmStep = function () {
      wmLoop = false;
      wmTargets();
      var dy = wmTargetY - wmY;
      var dr = wmTargetRot - wmRot;
      wmY += dy * 0.16;
      wmRot += dr * 0.16;
      if (Math.abs(dy) < 0.15 && Math.abs(dr) < 0.02) { wmY = wmTargetY; wmRot = wmTargetRot; }
      else { wmLoop = true; window.requestAnimationFrame(wmStep); }
      wmPaint();
    };
    var wmKick = function () { if (!wmLoop) { wmLoop = true; window.requestAnimationFrame(wmStep); } };
    var wmSave = function () {
      try { sessionStorage.setItem(WM_KEY, JSON.stringify({ rot: reduce ? 0 : wmRot, y: reduce ? null : wmY })); } catch (e) {}
    };
    wmTargets();
    if (wmY === null || reduce) { wmY = reduce ? window.innerHeight * 0.5 : wmTargetY; }
    if (reduce) { wmRot = 0; wmBase = 0; }
    wmPaint();
    if (!reduce) {
      window.addEventListener('scroll', wmKick, { passive: true });
      window.addEventListener('resize', wmKick);
      wmKick();
    } else {
      window.addEventListener('resize', function () { wmY = window.innerHeight * 0.5; wmPaint(); });
    }
    window.addEventListener('pagehide', wmSave);
    doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'hidden') wmSave(); });
  }
  }

  /* ---------- page transitions (fallback when View Transitions are unavailable) ---------- */
  if (root.classList.contains('fbvt') && !reduce) {
    doc.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target || a.hasAttribute('download')) return;
      var u;
      try { u = new URL(a.href, location.href); } catch (err) { return; }
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
      e.preventDefault();
      root.classList.add('leaving');
      window.setTimeout(function () { location.href = u.href; }, 280);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) root.classList.remove('leaving'); });
  }
})();
