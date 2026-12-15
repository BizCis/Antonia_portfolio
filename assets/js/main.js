(() => {
  const doc = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Año ---------- */
  const year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = year));

  /* ---------- Portada cargada ---------- */
  const markLoaded = () => requestAnimationFrame(() => body.classList.add("is-loaded"));
  if (document.readyState === "complete") markLoaded();
  else window.addEventListener("load", markLoaded);
  setTimeout(markLoaded, 1500);

  /* ---------- Header: se oculta al bajar y aparece al subir ---------- */
  const header = document.querySelector(".site-header");
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", y > 8);
      const goingDown = y > lastY && y > 240;
      header.classList.toggle("is-hidden", goingDown && !body.classList.contains("nav-open"));
    }
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector("#mobile-menu");
  if (toggle && menu) {
    const label = toggle.querySelector(".nav-toggle__label");
    const setOpen = (open) => {
      body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (label) label.textContent = open ? "Cerrar" : "Menú";
      document.querySelectorAll("main, .site-footer, .skip-link").forEach((el) => {
        if (open) el.setAttribute("inert", "");
        else el.removeAttribute("inert");
      });
      if (open) {
        menu.removeAttribute("inert");
        header && header.classList.remove("is-hidden");
      } else {
        menu.setAttribute("inert", "");
      }
    };
    toggle.addEventListener("click", () => setOpen(!body.classList.contains("nav-open")));
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && body.classList.contains("nav-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 821px)").addEventListener("change", (m) => m.matches && setOpen(false));
  }

  /* ---------- Títulos letra por letra ---------- */
  document.querySelectorAll(".split").forEach((el) => {
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    let i = 0;
    text.split(" ").forEach((word, wi, arr) => {
      const w = document.createElement("span");
      w.className = "split-line";
      w.setAttribute("aria-hidden", "true");
      w.style.display = "inline-block";
      [...word].forEach((ch) => {
        const c = document.createElement("span");
        c.className = "split-char";
        c.textContent = ch;
        c.style.setProperty("--i", i++);
        w.appendChild(c);
      });
      el.appendChild(w);
      if (wi < arr.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  /* ---------- Aparición al hacer scroll ---------- */
  const revealEls = document.querySelectorAll("[data-reveal], .split");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
    // Red de seguridad: nada debe quedarse oculto si el observador falla
    window.addEventListener("load", () =>
      setTimeout(() => {
        revealEls.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-in");
        });
      }, 2500)
    );
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Texto que se enciende palabra por palabra ---------- */
  const scrubs = [...document.querySelectorAll(".scrub-text")];
  if (scrubs.length && !reduceMotion) {
    scrubs.forEach((el) => {
      const walk = (node) => {
        [...node.childNodes].forEach((child) => {
          if (child.nodeType === 3) {
            const frag = document.createDocumentFragment();
            child.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
              else {
                const s = document.createElement("span");
                s.className = "w";
                s.textContent = part;
                frag.appendChild(s);
              }
            });
            child.replaceWith(frag);
          } else if (child.nodeType === 1) walk(child);
        });
      };
      walk(el);
      el._words = [...el.querySelectorAll(".w")];
    });
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      scrubs.forEach((el) => {
        const r = el.getBoundingClientRect();
        const start = vh * 0.92;
        const end = vh * 0.38;
        const progress = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height * 0.5)));
        const count = Math.round(progress * el._words.length);
        el._words.forEach((w, i) => w.classList.toggle("on", i < count));
      });
    };
    const req = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    update();
  }

  /* ---------- Carrusel de proyectos ---------- */
  document.querySelectorAll(".rail").forEach((rail) => {
    const track = rail.querySelector(".rail__track");
    const prev = rail.querySelector('[data-rail="prev"]');
    const next = rail.querySelector('[data-rail="next"]');
    if (!track) return;
    const step = () => {
      const item = track.querySelector(".rail__item");
      return item ? item.getBoundingClientRect().width + 20 : 320;
    };
    const sync = () => {
      const max = track.scrollWidth - track.clientWidth - 4;
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft >= max;
    };
    prev && prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next && next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();

    // Arrastrar con el mouse
    let down = false, startX = 0, startLeft = 0, moved = 0;
    track.addEventListener("pointerdown", (ev) => {
      if (ev.pointerType !== "mouse") return;
      down = true;
      moved = 0;
      startX = ev.clientX;
      startLeft = track.scrollLeft;
    });
    window.addEventListener("pointermove", (ev) => {
      if (!down) return;
      const dx = ev.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 5) track.classList.add("is-dragging");
      track.scrollLeft = startLeft - dx;
    });
    window.addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      requestAnimationFrame(() => track.classList.remove("is-dragging"));
    });
    track.addEventListener("click", (ev) => {
      if (moved > 5) ev.preventDefault();
    }, true);
    track.addEventListener("dragstart", (ev) => ev.preventDefault());
    track.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowRight") { ev.preventDefault(); track.scrollBy({ left: step(), behavior: "smooth" }); }
      if (ev.key === "ArrowLeft") { ev.preventDefault(); track.scrollBy({ left: -step(), behavior: "smooth" }); }
    });
  });

  /* ---------- Filtros de proyectos ---------- */
  const filterBtns = document.querySelectorAll("[data-filter]");
  const grid = document.querySelector(".work-grid");
  if (filterBtns.length && grid) {
    filterBtns.forEach((btn) =>
      btn.addEventListener("click", () => {
        const f = btn.dataset.filter;
        filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        const apply = () => {
          grid.classList.toggle("is-filtered", f !== "all");
          grid.querySelectorAll(":scope > li").forEach((li) => {
            li.hidden = f !== "all" && li.dataset.cat !== f;
            li.querySelectorAll("[data-reveal]").forEach((r) => r.classList.add("is-in"));
          });
        };
        if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
        else apply();
      })
    );
  }

  /* ---------- Cursor "Ver" ---------- */
  const cursor = document.querySelector(".cursor");
  if (cursor && finePointer && !reduceMotion) {
    let tx = -200, ty = -200, cx = -200, cy = -200;
    window.addEventListener("pointermove", (ev) => { tx = ev.clientX; ty = ev.clientY; }, { passive: true });
    const loop = () => {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cursor.style.setProperty("--x", cx + "px");
      cursor.style.setProperty("--y", cy + "px");
      requestAnimationFrame(loop);
    };
    loop();
    document.querySelectorAll("[data-cursor]").forEach((el) => {
      el.addEventListener("pointerenter", () => cursor.classList.add("is-active"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-active"));
    });
  }

  /* ---------- Lightbox ---------- */
  const dialog = document.querySelector(".lightbox");
  const sources = [...document.querySelectorAll(".lightbox-sources li")];
  if (dialog && sources.length && typeof dialog.showModal === "function") {
    const im = dialog.querySelector("img");
    const count = dialog.querySelector(".lightbox__count");
    let current = 0;
    let opener = null;
    const show = (i) => {
      current = (i + sources.length) % sources.length;
      im.src = sources[current].dataset.src;
      im.alt = sources[current].dataset.alt;
      count.textContent = `${current + 1} / ${sources.length}`;
    };
    document.querySelectorAll("[data-lightbox]").forEach((btn) =>
      btn.addEventListener("click", () => {
        opener = btn;
        show(Number(btn.dataset.lightbox));
        dialog.showModal();
      })
    );
    dialog.querySelector(".lightbox__close").addEventListener("click", () => dialog.close());
    dialog.querySelector(".lightbox__prev").addEventListener("click", () => show(current - 1));
    dialog.querySelector(".lightbox__next").addEventListener("click", () => show(current + 1));
    dialog.addEventListener("click", (ev) => { if (ev.target === dialog) dialog.close(); });
    dialog.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowRight") show(current + 1);
      if (ev.key === "ArrowLeft") show(current - 1);
    });
    dialog.addEventListener("close", () => opener && opener.focus());
    let sx = null;
    dialog.addEventListener("touchstart", (ev) => (sx = ev.touches[0].clientX), { passive: true });
    dialog.addEventListener("touchend", (ev) => {
      if (sx === null) return;
      const dx = ev.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---------- Copiar correo ---------- */
  document.querySelectorAll("[data-copy]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = "¡Copiado!";
      } catch {
        btn.textContent = "Selecciónalo y cópialo";
      }
      setTimeout(() => (btn.textContent = "Copiar"), 2200);
    })
  );

  /* ---------- Formulario de contacto (arma un correo listo para enviar) ---------- */
  const form = document.querySelector("#contact-form");
  if (form) {
    const status = form.querySelector(".form-status");
    const fields = {
      name: form.querySelector("#f-name"),
      email: form.querySelector("#f-email"),
      message: form.querySelector("#f-msg"),
    };
    const messages = {
      name: "Escribe tu nombre.",
      email: "Escribe un correo válido.",
      message: "Cuéntame un poco sobre tu proyecto.",
    };
    Object.values(fields).forEach((input) => {
      const err = input.parentElement.querySelector(".error");
      err.id = input.id + "-error";
      input.setAttribute("aria-describedby", err.id);
    });
    const check = (key) => {
      const input = fields[key];
      const err = input.parentElement.querySelector(".error");
      const ok = input.value.trim() !== "" && input.checkValidity();
      err.textContent = ok ? "" : messages[key];
      input.setAttribute("aria-invalid", String(!ok));
      return ok;
    };
    Object.keys(fields).forEach((k) =>
      fields[k].addEventListener("blur", () => fields[k].value && check(k))
    );
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const results = Object.keys(fields).map(check);
      if (results.includes(false)) {
        const firstBad = Object.keys(fields)[results.indexOf(false)];
        fields[firstBad].focus();
        status.textContent = "";
        return;
      }
      const name = fields.name.value.trim();
      const type = form.querySelector("#f-type").value;
      const subject = `${type} — contacto desde el portafolio (${name})`;
      const bodyText = `Hola, Antonia:\n\n${fields.message.value.trim()}\n\n—\n${name}\n${fields.email.value.trim()}\nTipo de proyecto: ${type}`;
      const href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      window.location.href = href;
      status.textContent = "¡Gracias por escribir! Se abrió tu aplicación de correo con el mensaje listo; solo falta enviarlo.";
    });
  }

  /* ---------- Volver arriba ---------- */
  document.querySelectorAll(".to-top").forEach((b) =>
    b.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }))
  );

  /* ---------- Parallax suave en la foto de portada ---------- */
  const heroImg = document.querySelector(".hero__media img");
  if (heroImg && !reduceMotion) {
    let pending = false;
    const par = () => {
      pending = false;
      const y = window.scrollY;
      if (y < window.innerHeight * 1.2) heroImg.style.setProperty("--py", (y * 0.12).toFixed(1) + "px");
    };
    window.addEventListener("scroll", () => {
      if (!pending) { pending = true; requestAnimationFrame(par); }
    }, { passive: true });
  }

  doc.classList.add("is-ready");
})();
