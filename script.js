/* =========================================================================
   NEXUS-CYBORG — interface behaviour
   Loader, navigation, scroll reveals, HUD stat count-up, the highlights
   module picker and the boot-sequence trace. No dependencies.
   ========================================================================= */

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --- Loader ------------------------------------------------------------- */
(function initLoader() {
  const loader = document.getElementById("loader");
  const percent = document.getElementById("loadPercent");
  if (!loader) return;

  if (prefersReducedMotion) {
    loader.classList.add("is-done");
    return;
  }

  let value = 0;
  const timer = window.setInterval(() => {
    value = Math.min(value + Math.ceil(Math.random() * 21), 100);
    if (percent) percent.textContent = String(value).padStart(2, "0");
    if (value >= 100) {
      window.clearInterval(timer);
      window.setTimeout(() => loader.classList.add("is-done"), 200);
    }
  }, 70);
})();

/* --- Year --------------------------------------------------------------- */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/* --- Header + scroll progress ------------------------------------------- */
(function initScrollChrome() {
  const header = document.getElementById("siteHeader");
  const progress = document.getElementById("scrollProgress");

  const update = () => {
    const y = window.scrollY;
    header?.classList.toggle("is-scrolled", y > 24);
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (scrollable > 0 ? (y / scrollable) * 100 : 0) + "%";
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
})();

/* --- Mobile menu -------------------------------------------------------- */
(function initMenu() {
  const toggle = document.getElementById("menuToggle");
  const menu = document.getElementById("mobileMenu");
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", String(!open));
    menu.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  window.matchMedia("(min-width: 861px)").addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
})();

/* --- Reveal on scroll --------------------------------------------------- */
(function initReveals() {
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  if (!reveals.length) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const counters = new Map();
  reveals.forEach((el) => {
    const section = el.closest("section") || document.body;
    const index = counters.get(section) || 0;
    el.style.setProperty("--reveal-delay", Math.min(index * 80, 300) + "ms");
    counters.set(section, index + 1);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  reveals.forEach((el) => observer.observe(el));
})();

/* --- HUD stat count-up -------------------------------------------------- */
(function initCounters() {
  const numbers = Array.from(document.querySelectorAll("[data-count]"));
  if (!numbers.length || prefersReducedMotion) return;
  if (!("IntersectionObserver" in window)) return;

  const render = (el, value) => {
    const suffix = el.dataset.suffix || "";
    el.textContent = value.toLocaleString("en-US") + suffix;
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count) || 0;
        const duration = 1200;
        const start = performance.now();

        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          render(el, Math.round(target * eased));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  numbers.forEach((el) => observer.observe(el));
})();

/* --- Highlights module picker ------------------------------------------- */
(function initPicker() {
  const tabs = Array.from(document.querySelectorAll('.picker__tab[role="tab"]'));
  const rail = document.querySelector(".picker__tabs");
  if (!tabs.length) return;

  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

  const activate = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      if (panels[i]) {
        panels[i].classList.toggle("is-active", active);
        panels[i].hidden = !active;
      }
    });

    if (focus) tabs[index].focus();

    if (rail && window.matchMedia("(max-width: 860px)").matches) {
      const target = tabs[index];
      const left = target.offsetLeft - rail.offsetLeft - 16;
      rail.scrollTo({ left, behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activate(index));
    tab.addEventListener("keydown", (event) => {
      let next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      if (next !== null) {
        event.preventDefault();
        activate(next, true);
      }
    });
  });
})();

/* --- Boot-sequence trace ------------------------------------------------ */
(function initTimeline() {
  const timeline = document.getElementById("timeline");
  if (!timeline || !("IntersectionObserver" in window)) {
    timeline?.classList.add("is-drawn");
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          timeline.classList.add("is-drawn");
          observer.disconnect();
        }
      });
    },
    { threshold: 0.25 }
  );

  observer.observe(timeline);
})();

/* --- Active nav link ---------------------------------------------------- */
(function initActiveNav() {
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const links = Array.from(document.querySelectorAll('.primary-nav a[href^="#"]'));
  if (!sections.length || !links.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = "#" + entry.target.id;
        links.forEach((link) => {
          link.classList.toggle(
            "is-active",
            !link.classList.contains("btn") && link.getAttribute("href") === id
          );
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
})();

/* --- Hero hint ---------------------------------------------------------- */
(function initHeroHint() {
  const visual = document.getElementById("heroVisual");
  const hint = document.getElementById("visualHint");
  if (!visual || !hint) return;

  const hide = () => hint.classList.add("is-hidden");
  visual.addEventListener("pointermove", hide, { once: true, passive: true });
  visual.addEventListener("touchstart", hide, { once: true, passive: true });
})();
