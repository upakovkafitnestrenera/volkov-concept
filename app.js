(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  /* ---------- loader ---------- */
  const loader = $("#loader");
  const loadbar = $("#loadbar");
  const loadnum = $("#loadnum");
  let loadDone = false;
  let pct = 0;
  const tick = setInterval(() => {
    pct = Math.min(96, pct + Math.ceil(Math.random() * 9));
    if (loadbar) loadbar.style.transform = `scaleX(${pct / 100})`;
    if (loadnum) loadnum.textContent = String(pct).padStart(2, "0");
  }, 110);

  function finishLoad() {
    if (loadDone) return;
    loadDone = true;
    clearInterval(tick);
    if (loadbar) loadbar.style.transform = "scaleX(1)";
    if (loadnum) loadnum.textContent = "100";
    document.body.classList.add("is-loaded");
    setTimeout(() => {
      loader?.classList.add("is-done");
      setTimeout(() => loader?.remove(), 1100);
    }, reduced ? 0 : 420);
  }
  if (reduced) finishLoad();
  else {
    window.addEventListener("load", () => setTimeout(finishLoad, 250));
    setTimeout(finishLoad, 2400);
  }

  /* ---------- header ---------- */
  const hdr = $("#hdr");
  const progress = $("#progress");
  function onScrollHeader() {
    hdr.classList.toggle("is-scrolled", window.scrollY > 20);
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  }
  addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* invert fixed header over bone sections */
  const lightSections = $$(".section--light");
  function checkHeaderTone() {
    const probe = 44;
    const overLight = lightSections.some((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= probe && r.bottom >= probe;
    });
    hdr.classList.toggle("is-light", overLight);
  }
  addEventListener("scroll", checkHeaderTone, { passive: true });
  checkHeaderTone();

  /* ---------- mobile menu ---------- */
  const burger = $("#burger");
  const menu = $("#mobileMenu");
  const menuClose = $("#menuClose");
  const setMenu = (open) => {
    menu.classList.toggle("is-open", open);
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("no-scroll", open);
    if (open) menuClose.focus({ preventScroll: true });
  };
  burger?.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  menuClose?.addEventListener("click", () => { setMenu(false); burger.focus({ preventScroll: true }); });
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- reveal ---------- */
  const revealEls = $$(".reveal");
  if (reduced) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- cursor ---------- */
  const cursor = $("#cursor");
  const cursorLabel = $(".cursor__label", cursor);
  if (fine && cursor && !reduced) {
    document.body.classList.add("cursor-ready");
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    const move = (e) => {
      tx = e.clientX; ty = e.clientY;
      cursor.classList.remove("is-hidden");
    };
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerleave", () => cursor.classList.add("is-hidden"));
    const loop = () => {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    const setCursor = (state, label = "") => {
      cursor.classList.toggle("is-link", state === "link");
      cursor.classList.toggle("is-drag", state === "drag");
      if (cursorLabel) cursorLabel.textContent = label || "смотреть";
    };
    $$("a, button, summary, .ba").forEach((el) => {
      const isDrag = el.classList.contains("ba");
      el.addEventListener("pointerenter", () => setCursor(isDrag ? "drag" : "link", isDrag ? "тяните" : ""));
      el.addEventListener("pointerleave", () => setCursor("", ""));
    });
  }

  /* ---------- magnetic ---------- */
  if (fine && !reduced) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18;
        const y = (e.clientY - r.top - r.height / 2) * 0.28;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- hero parallax ---------- */
  const portrait = $("#heroPortrait");
  const hero = $(".hero");
  if (portrait && hero && !reduced) {
    let mx = 0, my = 0, sy = 0;
    const apply = () => {
      portrait.style.transform = `translate3d(${mx}px, ${sy + my}px, 0) scale(1.01)`;
    };
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * 14;
      my = ((e.clientY - r.top) / r.height - 0.5) * 10;
      apply();
    });
    addEventListener("scroll", () => {
      sy = Math.min(scrollY * 0.07, 60);
      apply();
    }, { passive: true });
  }

  /* ---------- before / after ---------- */
  const ba = $("#ba");
  const baRange = $("#baRange");
  if (ba && baRange) {
    const update = () => ba.style.setProperty("--pos", `${baRange.value}%`);
    baRange.addEventListener("input", update);
    update();
  }

  /* ---------- process ---------- */
  const steps = $$(".step");
  const pcount = $("#pcount");
  if (steps.length) {
    const activate = (step) => {
      steps.forEach((s) => s.classList.toggle("is-active", s === step));
      if (pcount) pcount.textContent = step.dataset.step;
    };
    if ("IntersectionObserver" in window && !reduced) {
      const stepIO = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) activate(entry.target);
        });
      }, { rootMargin: "-42% 0px -48% 0px", threshold: 0 });
      steps.forEach((s) => stepIO.observe(s));
    }
  }

  /* ---------- journal preview ---------- */
  const jimg = $("#jimg");
  if (jimg) {
    $$(".jrow").forEach((row) => {
      const swap = () => {
        const src = row.dataset.img;
        if (!src || jimg.src.endsWith(src.split("/").pop())) return;
        jimg.style.opacity = "0";
        const pre = new Image();
        pre.onload = () => {
          jimg.src = src;
          jimg.style.opacity = "1";
        };
        pre.src = src;
      };
      row.addEventListener("pointerenter", swap);
      row.addEventListener("focus", swap);
    });
  }

  /* ---------- faq: one open ---------- */
  const details = $$(".faq__list details");
  details.forEach((d) => {
    d.addEventListener("toggle", () => {
      if (d.open) details.forEach((o) => { if (o !== d) o.open = false; });
    });
  });

  /* ---------- form ---------- */
  const form = $("#leadForm");
  const error = $("#formError");
  const success = $("#formSuccess");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").replace(/\D/g, "");
      const consent = data.get("consent");
      let msg = "";
      if (name.length < 2) msg = "Напишите, как к вам обращаться.";
      else if (phone.length < 10) msg = "Проверьте номер телефона.";
      else if (!consent) msg = "Нужно согласие на обработку персональных данных.";
      if (error) error.textContent = msg;
      if (msg) return;
      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.setAttribute("tabindex", "-1");
        success.focus({ preventScroll: true });
      }
    });
  }

  /* ---------- hero mouse-finish ---------- */
  if (fine && !reduced) {
    const heroPortrait = $("#heroPortrait");
    if (heroPortrait) heroPortrait.style.willChange = "transform";
  }
})();
