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
    });
  }

  /* ---------- generic detail modal (clickable cards) ---------- */
  var detailEl = null;
  function groupOf(el) { return $$('[data-detail][data-group="' + el.dataset.group + '"]'); }
  function showDetail(el) {
    var tpl = doc.getElementById('detail-' + el.dataset.detail);
    if (!tpl) return;
    detailEl = el;
    $('#detailEyebrow').textContent = tpl.dataset.eyebrow || '';
    $('#detailTitle').textContent = tpl.dataset.title || '';
    var body = $('#detailBody');
    body.innerHTML = '';
    body.appendChild(tpl.content.cloneNode(true));
    $$('.dlist li', body).forEach(function (li, i) { li.style.setProperty('--k', i); });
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
})();
