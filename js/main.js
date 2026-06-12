/* ============================================================
   J. DOUGLAS FLEENOR — shared interactions
   Requires: gsap, ScrollTrigger, SplitText (CDN, loaded first)
   ============================================================ */
(function () {
  "use strict";

  gsap.registerPlugin(ScrollTrigger, SplitText);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const EASE = "power3.out";

  // Wait for webfonts so SplitText measures real metrics (1.5s safety cap).
  const fontsReady = "fonts" in document
    ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))])
    : Promise.resolve();
  fontsReady.then(boot);

  function boot() {

  // Overflow-hidden line wrapper that doesn't clip ascenders,
  // descenders, or italic overhang (Fraunces needs the headroom).
  function wrapLine(line) {
    const wrap = document.createElement("div");
    wrap.style.cssText =
      "overflow:hidden;padding:0.12em 0.18em 0.22em;margin:-0.12em -0.18em -0.22em;";
    line.parentNode.insertBefore(wrap, line);
    wrap.appendChild(line);
  }

  /* ----------------------------------------------------------
     Page entrance: preloader (home, first visit) or veil reveal
  ---------------------------------------------------------- */
  const veil = document.querySelector(".veil");
  const preloader = document.querySelector(".preloader");
  const cameFromInternal = sessionStorage.getItem("fleenor-transition") === "1";
  sessionStorage.removeItem("fleenor-transition");

  function heroEntrance() {
    if (reduceMotion) {
      gsap.set("[data-hero-title], [data-hero-fade]", { autoAlpha: 1 });
      return gsap.timeline();
    }
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    const heroHead = document.querySelector("[data-hero-title]");
    if (heroHead && !reduceMotion) {
      const split = new SplitText(heroHead, { type: "lines", linesClass: "hl" });
      gsap.set(heroHead, { autoAlpha: 1 });
      split.lines.forEach(wrapLine);
      tl.from(split.lines, { yPercent: 110, duration: 1.2, stagger: 0.09 }, 0.1);
    } else if (heroHead) {
      gsap.set(heroHead, { autoAlpha: 1 });
    }
    tl.from("[data-hero-fade]", { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.45);
    return tl;
  }

  if (preloader && !cameFromInternal && !reduceMotion) {
    document.body.style.overflow = "hidden";
    const tl = gsap.timeline({
      onComplete: () => {
        document.body.style.overflow = "";
        preloader.remove();
      },
    });
    tl.from(".preloader__name span", { yPercent: 110, duration: 0.9, ease: EASE, stagger: 0.05 })
      .fromTo(
        ".preloader__rule",
        { "--p": 0 },
        {
          duration: 1.1,
          ease: "power2.inOut",
          onUpdate: function () {
            const p = this.progress();
            preloader.querySelector(".preloader__rule").style.setProperty(
              "background",
              `linear-gradient(to right, #8c6b3f ${p * 100}%, rgba(33,29,24,.14) ${p * 100}%)`
            );
          },
        },
        0.3
      )
      .from(".preloader__est", { autoAlpha: 0, y: 10, duration: 0.6, ease: EASE }, 0.7)
      .to(preloader, { yPercent: -100, duration: 0.9, ease: "power3.inOut" }, "+=0.25")
      .add(heroEntrance(), "-=0.45");
  } else {
    if (preloader) preloader.remove();
    if (cameFromInternal && veil && !reduceMotion) {
      gsap.set(veil, { y: 0 });
      gsap.set(".veil__mark", { opacity: 1 });
      const tl = gsap.timeline();
      tl.to(".veil__mark", { opacity: 0, duration: 0.3 })
        .to(veil, { yPercent: -101, duration: 0.85, ease: "power3.inOut" }, 0.05)
        .set(veil, { clearProps: "all" })
        .add(heroEntrance(), 0.35);
    } else {
      heroEntrance();
    }
  }

  /* ----------------------------------------------------------
     Page exit: veil wipe on internal links
  ---------------------------------------------------------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || !veil || reduceMotion) return;
    const href = a.getAttribute("href");
    if (
      e.metaKey || e.ctrlKey || e.shiftKey ||
      a.target === "_blank" ||
      href.startsWith("#") || href.startsWith("tel:") ||
      href.startsWith("mailto:") || href.startsWith("http")
    )
      return;
    e.preventDefault();
    sessionStorage.setItem("fleenor-transition", "1");
    document.body.classList.remove("menu-open");
    const tl = gsap.timeline({ onComplete: () => (window.location.href = href) });
    tl.fromTo(veil, { y: "101%" }, { y: 0, duration: 0.7, ease: "power3.inOut" }).to(
      ".veil__mark",
      { opacity: 1, y: 0, duration: 0.4 },
      0.35
    );
  });
  // restore if user navigates back (bfcache)
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && veil) gsap.set(veil, { clearProps: "all" });
  });

  /* ----------------------------------------------------------
     Header: shadow + hide on scroll down
  ---------------------------------------------------------- */
  const header = document.querySelector(".header");
  let lastY = 0;
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 40);
      if (y > 400 && y > lastY && !document.body.classList.contains("menu-open")) {
        header.classList.add("is-hidden");
      } else {
        header.classList.remove("is-hidden");
      }
      lastY = y;
    },
    { passive: true }
  );

  /* ----------------------------------------------------------
     Mobile menu
  ---------------------------------------------------------- */
  const burger = document.querySelector(".burger");
  const menu = document.querySelector(".menu");
  if (burger && menu) {
    const links = menu.querySelectorAll(".menu__link span");
    const foot = menu.querySelector(".menu__foot");
    let open = false;
    burger.addEventListener("click", () => {
      open = !open;
      document.body.classList.toggle("menu-open", open);
      if (open) {
        gsap.set(menu, { visibility: "visible" });
        gsap.timeline()
          .to(menu, { clipPath: "inset(0 0 0% 0)", duration: 0.65, ease: "power3.inOut" })
          .from(links, { yPercent: 110, duration: 0.8, ease: EASE, stagger: 0.06 }, 0.25)
          .from(foot, { autoAlpha: 0, y: 14, duration: 0.5 }, 0.55);
      } else {
        gsap.timeline({ onComplete: () => gsap.set(menu, { visibility: "hidden" }) }).to(menu, {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.55,
          ease: "power3.inOut",
        });
      }
    });
  }

  /* ----------------------------------------------------------
     Magnetic elements
  ---------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-magnetic], .btn:not(.btn--bare)").forEach((el) => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.28);
      });
      el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    });
  }

  /* ----------------------------------------------------------
     Scroll reveals
  ---------------------------------------------------------- */
  if (!reduceMotion) {
    // generic fade-up
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      gsap.from(el, {
        y: el.dataset.reveal === "fade" ? 0 : 36,
        autoAlpha: 0,
        duration: 1.1,
        ease: EASE,
        delay: parseFloat(el.dataset.delay || 0),
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    });

    // staggered children
    document.querySelectorAll("[data-reveal-group]").forEach((group) => {
      gsap.from(group.children, {
        y: 36,
        autoAlpha: 0,
        duration: 1,
        ease: EASE,
        stagger: 0.1,
        scrollTrigger: { trigger: group, start: "top 86%" },
      });
    });

    // split-line headings
    document.querySelectorAll("[data-split]").forEach((el) => {
      const split = new SplitText(el, { type: "lines" });
      split.lines.forEach(wrapLine);
      gsap.from(split.lines, {
        yPercent: 110,
        duration: 1.15,
        ease: EASE,
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 86%" },
      });
    });

    // word-by-word scrub (statement)
    document.querySelectorAll("[data-words]").forEach((el) => {
      const split = new SplitText(el, { type: "words", wordsClass: "word" });
      gsap.to(split.words, {
        opacity: 1,
        stagger: 0.06,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 78%",
          end: "bottom 45%",
          scrub: 0.6,
        },
      });
    });

    // parallax media
    document.querySelectorAll("[data-parallax]").forEach((el) => {
      const amount = parseFloat(el.dataset.parallax || 0.12) * 100;
      gsap.fromTo(
        el,
        { yPercent: -amount / 2 },
        {
          yPercent: amount / 2,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    });

    // step underline draw
    document.querySelectorAll(".step").forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        onEnter: () => el.classList.add("is-inview"),
      });
    });

    // rotating seal
    document.querySelectorAll("[data-rotate]").forEach((el) => {
      gsap.to(el, {
        rotation: 360,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.5 },
      });
    });
  } else {
    document.querySelectorAll(".step").forEach((el) => el.classList.add("is-inview"));
    document.querySelectorAll("[data-words] , [data-words] *").forEach((el) => (el.style.opacity = 1));
  }

  /* ----------------------------------------------------------
     Counters
  ---------------------------------------------------------- */
  document.querySelectorAll("[data-counter]").forEach((el) => {
    const target = parseInt(el.dataset.counter, 10);
    if (reduceMotion) { el.textContent = target; return; }
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.8,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
      onUpdate: () => (el.textContent = Math.round(obj.v)),
    });
  });

  /* ----------------------------------------------------------
     Practice index: floating preview follows cursor
  ---------------------------------------------------------- */
  const preview = document.querySelector(".pindex__preview");
  if (preview && finePointer && !reduceMotion) {
    const px = gsap.quickTo(preview, "x", { duration: 0.5, ease: "power3.out" });
    const py = gsap.quickTo(preview, "y", { duration: 0.5, ease: "power3.out" });
    const label = preview.querySelector(".ph__label");
    const mono = preview.querySelector(".ph__mono");
    const img = preview.querySelector("img");
    document.querySelectorAll(".pindex__row").forEach((row) => {
      row.addEventListener("pointerenter", () => {
        if (label) label.textContent = row.dataset.previewLabel || "";
        if (mono) mono.textContent = row.dataset.previewMono || "§";
        if (img && row.dataset.previewImg && img.getAttribute("src") !== row.dataset.previewImg) {
          img.src = row.dataset.previewImg;
        }
        gsap.to(preview, { opacity: 1, scale: 1, duration: 0.45, ease: EASE });
      });
      row.addEventListener("pointerleave", () => {
        gsap.to(preview, { opacity: 0, scale: 0.85, duration: 0.35, ease: "power2.in" });
      });
      row.addEventListener("pointermove", (e) => {
        px(e.clientX - 140);
        py(e.clientY - 175);
      });
    });
    // scrolling moves rows out from under a stationary cursor without
    // firing pointerleave — hide the preview then too
    window.addEventListener(
      "scroll",
      () => gsap.to(preview, { opacity: 0, scale: 0.85, duration: 0.3, ease: "power2.in", overwrite: "auto" }),
      { passive: true }
    );
  }

  /* ----------------------------------------------------------
     Subtle 3D tilt on cards
  ---------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3.out" });
      const ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3.out" });
      gsap.set(el, { transformPerspective: 900 });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 6);
        rx(((e.clientY - r.top) / r.height - 0.5) * -6);
      });
      el.addEventListener("pointerleave", () => { rx(0); ry(0); });
    });
  }

  /* ----------------------------------------------------------
     Form field focus states
  ---------------------------------------------------------- */
  document.querySelectorAll(".form__field").forEach((field) => {
    const input = field.querySelector("input, textarea, select");
    if (!input) return;
    const sync = () => {
      field.classList.toggle(
        "is-active",
        document.activeElement === input || input.value.trim() !== ""
      );
    };
    input.addEventListener("focus", sync);
    input.addEventListener("blur", sync);
    input.addEventListener("input", sync);
    sync();
  });

  /* ----------------------------------------------------------
     Footer year
  ---------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  } // boot()
})();
