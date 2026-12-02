(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const header = $(".site-header");
  const toggle = $(".nav-toggle");
  const nav = $("#site-nav");
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  $$(".nav-links a, .footer-list a").forEach((a) => {
    const href = (a.getAttribute("href") || "").toLowerCase();
    if (href === page || (page === "" && href === "index.html")) a.setAttribute("aria-current", "page");
  });

  const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 6);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile menu */
  const setNav = (open) => {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    $(".nav-toggle-label", toggle).textContent = open ? "Close" : "Menu";
    document.body.classList.toggle("nav-open", open);
  };
  toggle && toggle.addEventListener("click", () => setNav(!nav.classList.contains("is-open")));
  $$("a", nav || document).forEach((a) => a.addEventListener("click", () => setNav(false)));
  window.matchMedia("(min-width: 1201px)").addEventListener("change", (e) => e.matches && setNav(false));

  /* Scroll reveal */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* Hero slideshow */
  const slides = $$(".hero-slide");
  if (slides.length) {
    const dots = $$(".hero-dots button");
    const pauseBtn = $(".hero-pause");
    let idx = 0;
    let timer = null;
    let paused = false;
    const show = (n) => {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      dots.forEach((d, i) => d.setAttribute("aria-selected", String(i === idx)));
    };
    const start = () => { stop(); if (!paused && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => show(idx + 1), 6000); };
    const stop = () => { if (timer) clearInterval(timer); timer = null; };
    dots.forEach((d, i) => d.addEventListener("click", () => { show(i); start(); }));
    pauseBtn && pauseBtn.addEventListener("click", () => {
      paused = !paused;
      pauseBtn.textContent = paused ? "Play" : "Pause";
      pauseBtn.setAttribute("aria-pressed", String(paused));
      pauseBtn.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
      paused ? stop() : start();
    });
    start();
  }

  /* Tabs */
  $$("[data-tabs]").forEach((wrap) => {
    const tabs = $$('[role="tab"]', wrap);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        $("#" + t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      });
    });
  });

  /* Accordions */
  $$(".accordion-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      $("#" + btn.getAttribute("aria-controls")).hidden = open;
    });
  });

  /* Clipboard helper */
  const copyText = async (text, statusEl, okMsg) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      if (statusEl) statusEl.textContent = okMsg;
    } catch (err) {
      if (statusEl) statusEl.textContent = "Copy failed. Select the text and copy it manually.";
    }
  };

  /* Hunt planner */
  const planner = $("#planner");
  if (planner) {
    const out = $("#planner-out");
    const text = $("#planner-text");
    const status = $("#planner-status");
    planner.addEventListener("submit", (e) => {
      e.preventDefault();
      const game = $$('input[name="game"]:checked', planner).map((i) => i.value);
      const extra = $$('input[name="extra"]:checked', planner).map((i) => i.value);
      const party = planner.elements.party.value.trim();
      const when = planner.elements.when.value.trim();
      const notes = planner.elements.notes.value.trim();
      const lines = ["Hello 5K Ranch,", "", "I'd like to ask about a hunt."];
      lines.push(game.length ? "Interested in: " + game.join(", ") + "." : "Interested in: not sure yet, please advise.");
      if (extra.length) lines.push("Also curious about: " + extra.join(", ") + ".");
      if (party) lines.push("Hunters in my group: " + party + ".");
      if (when) lines.push("Preferred timing: " + when + ".");
      if (notes) lines.push("", notes);
      lines.push("", "Thank you!");
      text.value = lines.join("\n");
      out.hidden = false;
      status.textContent = "";
      text.focus();
    });
    $("#planner-copy").addEventListener("click", () => copyText(text.value, status, "Copied. Paste it into the inquiry form."));
  }

  /* Question checklists */
  $$("[data-checklist]").forEach((form) => {
    const target = document.getElementById(form.dataset.target);
    const status = $("[data-status]", form);
    const update = () => {
      const picked = $$('input[type="checkbox"]:checked', form).map((i, n) => (n + 1) + ". " + i.value);
      target.value = picked.length ? "Hello 5K Ranch, I have a few questions:\n" + picked.join("\n") : "";
    };
    form.addEventListener("change", update);
    form.addEventListener("submit", (e) => e.preventDefault());
    const copyBtn = $("[data-copy]", form);
    copyBtn && copyBtn.addEventListener("click", () => {
      if (!target.value) { status.textContent = "Tick at least one question first."; return; }
      copyText(target.value, status, "Copied. Paste it into the inquiry form.");
    });
  });

  /* Contact form */
  const cf = $("#contact-form");
  if (cf) {
    const email = cf.elements.email;
    const msg = cf.elements.message;
    const emailErr = $("#email-err");
    const msgErr = $("#msg-err");
    const out = $("#contact-out");
    const text = $("#contact-text");
    const status = $("#contact-status");
    const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    const check = () => {
      const eOk = validEmail(email.value.trim());
      const mOk = msg.value.trim().length > 0;
      emailErr.hidden = eOk;
      msgErr.hidden = mOk;
      email.setAttribute("aria-invalid", String(!eOk));
      msg.setAttribute("aria-invalid", String(!mOk));
      return { eOk, mOk };
    };
    email.addEventListener("blur", check);
    msg.addEventListener("blur", check);
    cf.addEventListener("submit", (e) => {
      e.preventDefault();
      const { eOk, mOk } = check();
      if (!eOk) return email.focus();
      if (!mOk) return msg.focus();
      const name = cf.elements.name.value.trim();
      text.value = ["Name: " + (name || "(not given)"), "Email: " + email.value.trim(), "", msg.value.trim()].join("\n");
      out.hidden = false;
      status.textContent = "";
      text.focus();
    });
    cf.addEventListener("reset", () => {
      out.hidden = true;
      emailErr.hidden = true;
      msgErr.hidden = true;
      email.removeAttribute("aria-invalid");
      msg.removeAttribute("aria-invalid");
    });
    $("#contact-copy").addEventListener("click", () => copyText(text.value, status, "Copied. Paste it into the inquiry form."));
  }

  const copyAddr = $("#copy-addr");
  if (copyAddr) copyAddr.addEventListener("click", () => copyText(copyAddr.dataset.addr, $("#copy-status"), "Address copied."));

  /* Gallery filters */
  const grid = $("#gallery-grid");
  if (grid) {
    const chips = $$(".chip");
    const count = $("#gallery-count");
    const apply = (cat) => {
      let n = 0;
      $$("li", grid).forEach((li) => {
        const show = cat === "all" || li.dataset.cat === cat;
        li.hidden = !show;
        if (show) n++;
      });
      chips.forEach((c) => {
        const on = c.dataset.filter === cat;
        c.classList.toggle("is-on", on);
        c.setAttribute("aria-pressed", String(on));
      });
      count.textContent = "Showing " + n + " of " + $$("li", grid).length + " images";
    };
    chips.forEach((c) => c.addEventListener("click", () => apply(c.dataset.filter)));
    apply("all");
  }

  /* Lightbox */
  let lb = null;
  let lbIndex = 0;
  let lastFocus = null;
  const visibleShots = () => $$(".shot").filter((s) => !s.closest("li").hidden);
  const lbRender = () => {
    const list = visibleShots();
    const shot = list[lbIndex];
    if (!shot) return;
    $("img", lb).src = shot.dataset.src;
    $("img", lb).alt = shot.dataset.alt || "";
    $("figcaption", lb).textContent = (shot.dataset.alt || "") + " (" + (lbIndex + 1) + " of " + list.length + ")";
  };
  const lbClose = () => {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    document.body.style.overflow = "";
    lastFocus && lastFocus.focus();
  };
  const lbStep = (d) => {
    const n = visibleShots().length;
    lbIndex = (lbIndex + d + n) % n;
    lbRender();
  };
  const lbEnsure = () => {
    if (lb) return lb;
    lb = document.createElement("div");
    lb.className = "lightbox";
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Image viewer");
    lb.innerHTML = '<button class="lb-btn lightbox-close" type="button" aria-label="Close image">&times;</button><button class="lb-btn lightbox-prev" type="button" aria-label="Previous image">&#8249;</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-btn lightbox-next" type="button" aria-label="Next image">&#8250;</button>';
    document.body.appendChild(lb);
    $(".lightbox-close", lb).addEventListener("click", lbClose);
    $(".lightbox-prev", lb).addEventListener("click", () => lbStep(-1));
    $(".lightbox-next", lb).addEventListener("click", () => lbStep(1));
    lb.addEventListener("click", (e) => { if (e.target === lb) lbClose(); });
    return lb;
  };
  $$(".shot").forEach((s) => s.addEventListener("click", () => {
    lbEnsure();
    lbIndex = visibleShots().indexOf(s);
    lastFocus = s;
    lbRender();
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $(".lightbox-close", lb).focus();
  }));

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { setNav(false); lbClose(); }
    if (lb && !lb.hidden) {
      if (e.key === "ArrowRight") lbStep(1);
      if (e.key === "ArrowLeft") lbStep(-1);
    }
  });

  root.classList.add("js");
})();
