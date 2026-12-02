(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* ---------- modals (content kept exactly as in the approved prototype) ---------- */
  var MODALS = {
    speciesModal:
      '<div class="modalHead"><div><div class="eyebrow">5K Species Program</div><h2 id="speciesName">Species</h2></div><button type="button" class="btn close">Close</button></div>' +
      '<p class="lead sm">Developer concept: each species gets a dedicated page with conservation status, native range, herd overview, breeding objectives, pedigrees, sire and dam lines, offspring, project updates, media and qualified live-sale inquiries.</p>' +
      '<button type="button" class="btn primary" data-open="geneticsModal">Ask About This Program</button>',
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
  var SUBMITTED = 'Prototype captured. In the live build this will route into the 5K CRM / qualification workflow.';

  Object.keys(MODALS).forEach(function (id) {
    var m = doc.createElement('div');
    m.className = 'modal';
    m.id = id;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-hidden', 'true');
    m.innerHTML = '<div class="modalBox">' + MODALS[id] + '</div>';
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

  /* ---------- pointer spotlight ---------- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    doc.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest('.panel, .species, .storyCard, .card');
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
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
        ctx.fillStyle = 'rgba(217,195,148,' + (d.a * tw).toFixed(3) + ')';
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
      });
    });
    species.forEach(function (c) {
      var go = function () {
        var n = $('#speciesName');
        if (n) n.textContent = c.dataset.name;
        openModal('speciesModal');
      };
      c.addEventListener('click', go);
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
      });
    });
  }

  /* ---------- management tabs ---------- */
  var MGMT = {
    breeding: 'Deliberate breeding decisions prioritize genetic diversity, long-term health, and preservation of valuable bloodlines.',
    harvest: 'Selective harvest is a management tool used when an animal should not remain in the breeding population because of age, herd balance, excessive relatedness, undesirable heritable traits or another management consideration. Hunting is not the objective.',
    welfare: 'Professional care, nutrition, habitat, veterinary oversight and low-stress handling form the foundation of the conservation program.',
    records: 'Pedigrees, parentage, identification, breeding history, health records and population trends allow decisions to be based on data rather than guesswork.'
  };
  var mTabs = $$('[data-management]');
  var mCopy = $('#managementCopy');
  if (mTabs.length && mCopy) {
    var select = function (b) {
      mTabs.forEach(function (x) { x.classList.remove('active'); x.setAttribute('aria-selected', 'false'); x.tabIndex = -1; });
      b.classList.add('active');
      b.setAttribute('aria-selected', 'true');
      b.tabIndex = 0;
      mCopy.setAttribute('aria-labelledby', b.id);
      mCopy.classList.add('swap');
      window.setTimeout(function () {
        mCopy.innerHTML = '<p></p>';
        mCopy.firstChild.textContent = MGMT[b.dataset.management];
        mCopy.classList.remove('swap');
      }, reduce ? 0 : 220);
    };
    mTabs.forEach(function (b, i) {
      b.addEventListener('click', function () { select(b); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = mTabs[(i + 1) % mTabs.length];
        if (e.key === 'ArrowLeft') n = mTabs[(i - 1 + mTabs.length) % mTabs.length];
        if (n) { e.preventDefault(); n.focus(); select(n); }
      });
    });
  }
})();
