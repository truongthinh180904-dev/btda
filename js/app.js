/* ==========================================================================
   GSAP Animation & Interaction Engine — Portfolio INF2501
   Kết hợp: Tonni UI (cursor, scroll progress, modals) + Glacé (curtain, parallax, marquee)
   ========================================================================== */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- 1. Curtain Page Transition (Glacé signature) ----------
  const curtain = $("#curtain");
  if (curtain && window.gsap && !reducedMotion) {
    gsap.set(curtain, { scaleY: 1, transformOrigin: "top" });
    gsap.to(curtain, {
      scaleY: 0,
      duration: 0.75,
      ease: "power4.inOut",
      delay: 0.08,
    });
  } else if (curtain) {
    curtain.style.transform = "scaleY(0)";
  }

  // Smooth exit curtain on internal HTML navigation
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("http") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      link.hasAttribute("download") ||
      link.target === "_blank" ||
      href.endsWith(".pdf") ||
      href.endsWith(".docx")
    ) {
      return;
    }
    if (curtain && window.gsap && !reducedMotion) {
      e.preventDefault();
      gsap.set(curtain, { transformOrigin: "bottom" });
      gsap.to(curtain, {
        scaleY: 1,
        duration: 0.5,
        ease: "power4.inOut",
        onComplete: () => {
          window.location.href = href;
        },
      });
    }
  });

  // ---------- 2. Sticky Header & Vertical Scroll Progress ----------
  const header = $("#siteHeader");
  const rail = $("#progressRail");
  const railBar = $("#progressBar");
  const toTopBtn = $("#toTopBtn");

  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (rail) rail.classList.toggle("is-visible", y > 220);
    if (railBar) railBar.style.transform = `scaleY(${pct})`;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTopBtn) {
    toTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // ---------- 3. Mobile Drawer ----------
  const burger = $("#burger");
  const drawer = $("#mobileDrawer");
  if (burger && drawer) {
    burger.addEventListener("click", () => {
      const open = burger.classList.toggle("is-open");
      drawer.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$("a", drawer).forEach((a) =>
      a.addEventListener("click", () => {
        burger.classList.remove("is-open");
        drawer.classList.remove("is-open");
        document.body.style.overflow = "";
      })
    );
  }

  // ---------- 4. Custom Dual-Ring Cursor (Desktop) ----------
  const cOuter = $("#cursorOuter");
  const cInner = $("#cursorInner");
  if (cOuter && cInner && window.gsap && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    const xOut = gsap.quickTo(cOuter, "x", { duration: 0.35, ease: "power3.out" });
    const yOut = gsap.quickTo(cOuter, "y", { duration: 0.35, ease: "power3.out" });
    const xIn = gsap.quickTo(cInner, "x", { duration: 0.12, ease: "power2.out" });
    const yIn = gsap.quickTo(cInner, "y", { duration: 0.12, ease: "power2.out" });

    window.addEventListener("mousemove", (e) => {
      cOuter.style.opacity = "1";
      cInner.style.opacity = "1";
      xOut(e.clientX);
      yOut(e.clientY);
      xIn(e.clientX);
      yIn(e.clientY);
    });
    document.addEventListener("mouseover", (e) => {
      const hit = e.target.closest("a, button, .gallery-item, .evidence-card, .filter-btn, .check-item");
      document.body.classList.toggle("cursor-hover", !!hit);
    });
  }

  // ---------- 5. Hero Intro Choreography + Marquee + Floating Depth Parallax ----------
  if (window.gsap && !reducedMotion) {
    // Seamless marquee
    const mqTrack = $("#marqueeTrack");
    if (mqTrack) {
      const text = mqTrack.dataset.text || "Nguyễn Ngọc Thiên Thư · Portfolio INF2501";
      mqTrack.innerHTML = Array.from({ length: 6 }, () => `<span class="hero-marquee__item">${text}</span>`).join("");
      gsap.to(mqTrack, {
        x: () => -mqTrack.scrollWidth / 2,
        duration: 42,
        ease: "none",
        repeat: -1,
      });
    }

    // Hero entrance
    const heroLines = $$(".hero-title .line > span");
    if (heroLines.length) {
      const tl = gsap.timeline({ delay: 0.35, defaults: { ease: "expo.out" } });
      tl.from(heroLines, { yPercent: 110, opacity: 0, duration: 1.1, stagger: 0.12 })
        .from(".hero-play, .hero-subtitle, .hero-desc, .hero-actions, .hero-meta-strip", {
          y: 24, opacity: 0, duration: 0.9, stagger: 0.08, clearProps: "transform,opacity",
        }, "-=0.7")
        .from(".hero-circle", { scale: 0.82, opacity: 0, duration: 1.2 }, "-=0.95")
        .from(".hero-portrait", { y: 60, opacity: 0, scale: 0.94, duration: 1.3 }, "-=1.0")
        .from(".hero-float-card", { y: 24, opacity: 0, duration: 0.9 }, "-=0.7");
    }

    // Floating shapes continuous motion + depth parallax
    const shapes = $$(".f-shape");
    const mouse = { x: 0, y: 0 };
    if (shapes.length || $(".hero-portrait")) {
      shapes.forEach((el, idx) => {
        const depth = parseFloat(el.dataset.depth || "0.5");
        const img = el.firstElementChild;
        if (!img) return;
        gsap.to(img, {
          y: `+=${8 + depth * 14}`,
          x: `+=${(idx % 2 ? -1 : 1) * (5 + depth * 6)}`,
          rotation: idx % 2 ? -18 : 18,
          duration: 3.2 + (idx % 4) * 0.7,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: idx * 0.15,
        });
      });

      window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX / window.innerWidth - 0.5;
        mouse.y = e.clientY / window.innerHeight - 0.5;
      });
      const portrait = $(".hero-portrait");
      const pX = portrait ? gsap.quickTo(portrait, "x", { duration: 1.2, ease: "power3.out" }) : null;
      const pRot = portrait ? gsap.quickTo(portrait, "rotation", { duration: 1.2, ease: "power3.out" }) : null;

      gsap.ticker.add(() => {
        if (pX) pX(mouse.x * 16);
        if (pRot) pRot(mouse.x * 1.8);
        shapes.forEach((el) => {
          const d = parseFloat(el.dataset.depth || "0.5");
          el.style.translate = `${(-mouse.x * 55 * d).toFixed(1)}px ${(-mouse.y * 36 * d).toFixed(1)}px`;
        });
      });
    }

    // Scroll reveal for [data-reveal]
    const reveals = $$("[data-reveal]");
    if (reveals.length && "IntersectionObserver" in window) {
      gsap.set(reveals, { y: 36, opacity: 0 });
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            gsap.to(entry.target, {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: "expo.out",
              clearProps: "transform,opacity",
            });
            io.unobserve(entry.target);
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach((el) => io.observe(el));
    }
  }

  // ---------- 6. Projects Filter (Glacé-style smooth GSAP filter) ----------
  const filterWrap = $("#projectFilters");
  if (filterWrap) {
    filterWrap.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn || btn.classList.contains("is-active")) return;
      $$(".filter-btn", filterWrap).forEach((b) => b.classList.toggle("is-active", b === btn));
      const cat = btn.dataset.filter;
      const cards = $$(".project-card");
      if (window.gsap && !reducedMotion) {
        gsap.to(cards, {
          opacity: 0,
          y: 18,
          duration: 0.22,
          stagger: 0.02,
          ease: "power2.in",
          onComplete: () => {
            const shown = cards.filter((c) => cat === "all" || c.dataset.cat === cat);
            cards.forEach((c) => (c.style.display = shown.includes(c) ? "" : "none"));
            gsap.fromTo(
              shown,
              { opacity: 0, y: 26 },
              { opacity: 1, y: 0, duration: 0.65, stagger: 0.06, ease: "expo.out", clearProps: "transform,opacity" }
            );
          },
        });
      } else {
        cards.forEach((c) => (c.style.display = cat === "all" || c.dataset.cat === cat ? "" : "none"));
      }
    });
  }

  // ---------- 7. Lightbox & Video Modal ----------
  const modal = $("#mediaModal");
  const modalBody = $("#modalBody");
  const modalCaption = $("#modalCaption");
  const modalClose = $("#modalClose");

  function openModal(html, caption = "") {
    if (!modal || !modalBody) return;
    modalBody.innerHTML = html;
    if (modalCaption) modalCaption.textContent = caption;
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    if (!modal || !modalBody) return;
    modal.classList.remove("is-open");
    modalBody.innerHTML = "";
    document.body.style.overflow = "";
  }
  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) modal.addEventListener("click", (e) => e.target === modal && closeModal());
  window.addEventListener("keydown", (e) => e.key === "Escape" && closeModal());

  document.addEventListener("click", (e) => {
    const imgTrigger = e.target.closest("[data-lightbox]");
    if (imgTrigger) {
      const src = imgTrigger.dataset.lightbox;
      const cap = imgTrigger.dataset.caption || "";
      openModal(`<img src="${src}" alt="${cap}">`, cap);
      return;
    }
    const vidTrigger = e.target.closest("[data-video]");
    if (vidTrigger) {
      const src = vidTrigger.dataset.video;
      const cap = vidTrigger.dataset.caption || "";
      openModal(`<video src="${src}" controls autoplay playsinline></video>`, cap);
    }
  });

  // ---------- 8. Interactive AI Integrity Checklist (Bonus point feature) ----------
  const checklist = $("#aiChecklist");
  const scoreOut = $("#aiScoreOut");
  if (checklist && scoreOut) {
    const inputs = $$("input[type='checkbox']", checklist);
    const updateScore = () => {
      const checked = inputs.filter((i) => i.checked).length;
      const total = inputs.length;
      let label = "Cần rà soát thêm trước khi nộp bài";
      if (checked === total) label = "Đạt chuẩn 100% Liêm chính học thuật & AI có trách nhiệm!";
      else if (checked >= total - 2) label = "Khá tốt — hãy kiểm tra nốt các tiêu chí còn lại.";
      scoreOut.innerHTML = `<span>Hoàn thành: ${checked}/${total} tiêu chí</span><span>${label}</span>`;
    };
    inputs.forEach((i) => i.addEventListener("change", updateScore));
    updateScore();
  }
})();
