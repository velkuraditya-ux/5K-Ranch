(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  document.querySelectorAll(".site-nav a, .footer-nav a").forEach((link) => {
    const href = (link.getAttribute("href") || "").toLowerCase();
    if (href === page || (page === "" && href === "index.html")) {
      link.setAttribute("aria-current", "page");
    }
  });

  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 6);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const closeNav = () => {
    nav?.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
    if (toggle) toggle.textContent = "Menu";
  };

  toggle?.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
    document.body.classList.toggle("nav-open", open);
  });

  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNav();
      closeLightbox();
    }
  });

  document.querySelectorAll(".accordion").forEach((block) => {
    const trigger = block.querySelector(".accordion-trigger");
    const panel = block.querySelector(".accordion-panel");
    if (!trigger || !panel) return;
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
      const mark = trigger.querySelector("span");
      if (mark) mark.textContent = expanded ? "Show" : "Hide";
    });
  });

  const shots = Array.from(document.querySelectorAll(".shot"));
  let lightbox;
  let lightboxIndex = 0;
  let lastFocus = null;

  function renderLightbox() {
    const shot = shots[lightboxIndex];
    if (!shot || !lightbox) return;
    const img = lightbox.querySelector("img");
    const caption = lightbox.querySelector("figcaption");
    img.src = shot.dataset.src;
    img.alt = shot.dataset.alt || "";
    caption.textContent = shot.dataset.alt || "";
  }

  function openLightbox(index) {
    if (!shots.length) return;
    lightbox = ensureLightbox();
    lightboxIndex = index;
    lastFocus = document.activeElement;
    renderLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightbox.querySelector(".lightbox-close").focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    lastFocus?.focus?.();
  }

  function ensureLightbox() {
    let box = document.querySelector(".lightbox");
    if (box) return box;
    box = document.createElement("div");
    box.className = "lightbox";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Photograph");
    box.innerHTML = `
      <button type="button" class="lightbox-prev" aria-label="Previous photograph">Prev</button>
      <figure>
        <img alt="">
        <figcaption></figcaption>
      </figure>
      <button type="button" class="lightbox-next" aria-label="Next photograph">Next</button>
      <button type="button" class="lightbox-close" aria-label="Close photograph">Close</button>
    `;
    box.querySelector(".lightbox-close").style.position = "absolute";
    box.querySelector(".lightbox-close").style.top = "1rem";
    box.querySelector(".lightbox-close").style.right = "1rem";
    document.body.appendChild(box);
    box.addEventListener("click", (event) => {
      if (event.target === box) closeLightbox();
    });
    box.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
    box.querySelector(".lightbox-prev").addEventListener("click", () => step(-1));
    box.querySelector(".lightbox-next").addEventListener("click", () => step(1));
    return box;
  }

  function step(direction) {
    lightboxIndex = (lightboxIndex + direction + shots.length) % shots.length;
    renderLightbox();
  }

  shots.forEach((shot, index) => {
    shot.addEventListener("click", () => openLightbox(index));
  });

  window.addEventListener("keydown", (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  });

  const topics = {
    full: "I would like to ask about a full beef share for Fall 2026.",
    half: "I would like to pre-order a half beef share for Fall 2026.",
    quarter: "I would like to pre-order a quarter beef share for Fall 2026.",
    cuts: "I would like to ask about a la carte cuts."
  };

  const params = new URLSearchParams(location.search);
  const topic = topics[params.get("topic") || ""];
  const message = document.querySelector("#message");
  if (topic && message && !message.value) {
    message.value = topic;
    document.querySelector("#contact-form")?.scrollIntoView({ block: "center" });
  }

  document.querySelectorAll("form[data-mail]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const fields = Array.from(form.querySelectorAll("input, textarea"));
      let valid = true;
      fields.forEach((field) => {
        const error = form.querySelector(`[data-error-for="${field.id}"]`);
        if (!error) return;
        error.textContent = "";
        if (field.required && !field.value.trim()) {
          error.textContent = "This field is required.";
          valid = false;
        } else if (field.type === "email" && field.value && !/^\S+@\S+\.\S+$/.test(field.value)) {
          error.textContent = "Enter a valid email.";
          valid = false;
        }
      });
      if (!valid) {
        form.querySelector(".field-error:not(:empty)")?.previousElementSibling?.focus?.();
        const firstInvalid = fields.find((field) => {
          const error = form.querySelector(`[data-error-for="${field.id}"]`);
          return error && error.textContent;
        });
        firstInvalid?.focus();
        return;
      }

      const lines = fields
        .filter((field) => field.name)
        .map((field) => `${field.name}: ${field.value.trim()}`);
      const subject = form.dataset.subject || "Message for 5K Ranch";
      const body = lines.join("\n");
      const href = `mailto:monagibson5@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const success = form.parentElement.querySelector(".form-success");
      if (success) {
        success.hidden = false;
        const mail = success.querySelector("a");
        if (mail) mail.href = href;
        form.hidden = true;
        success.focus();
      }
    });
  });
})();
