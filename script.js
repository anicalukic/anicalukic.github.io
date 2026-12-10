/* Anica Lukić — portfolio interactions */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- navbar background on scroll ---------- */
  const nav = document.getElementById("mainNav");
  const toTop = document.getElementById("toTop");

  function onScroll() {
    const scrolled = window.scrollY > 40;
    nav.classList.toggle("scrolled", scrolled);
    toTop.classList.toggle("show", window.scrollY > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- scrollspy: highlight nav link for section in view ---------- */
  const navLinks = document.querySelectorAll('#navMenu a.nav-link[href^="#"]');
  const sections = [...navLinks]
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((a) =>
          a.classList.toggle(
            "active",
            a.getAttribute("href") === "#" + e.target.id
          )
        );
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* ---------- close mobile menu after clicking a link ---------- */
  const collapseEl = document.getElementById("navMenu");
  document.querySelectorAll("#navMenu a").forEach((a) =>
    a.addEventListener("click", () => {
      if (collapseEl.classList.contains("show")) {
        bootstrap.Collapse.getOrCreateInstance(collapseEl).hide();
      }
    })
  );

  /* ---------- scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- skill bars ---------- */
  const skills = document.querySelectorAll(".skill");
  const skillIo = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          skillIo.unobserve(e.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  skills.forEach((s) => skillIo.observe(s));

  /* ---------- hero typewriter ---------- */
  const typed = document.getElementById("typed");
  const roles = [
    "Web Developer",
    "Python & MySQL",
    "UI Designer",
    "Problem Solver"
  ];

  if (typed) {
    if (reduceMotion) {
      typed.textContent = roles[0];
    } else {
      let ri = 0, ci = 0, deleting = false;
      (function tick() {
        const word = roles[ri];
        typed.textContent = word.slice(0, ci);
        let delay = deleting ? 45 : 85;
        if (!deleting && ci === word.length) { delay = 1800; deleting = true; }
        else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; delay = 400; }
        else ci += deleting ? -1 : 1;
        setTimeout(tick, delay);
      })();
    }
  }

  /* ---------- ticker: duplicate content for seamless loop (scrolling only) ---------- */
  const track = document.getElementById("tickerTrack");
  if (track && !reduceMotion) track.innerHTML += track.innerHTML;

  /* ---------- project filtering ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll("#projectGrid > .col-md-6");

  function applyFilter(key) {
    cards.forEach((col) => {
      const card = col.querySelector(".project-card");
      const show = key === "all" || card.dataset.category === key;
      col.classList.toggle("hide", !show);
      if (show && !reduceMotion) {
        col.style.opacity = "0";
        col.style.transform = "translateY(14px)";
        requestAnimationFrame(() => {
          col.style.transition = "opacity .4s ease, transform .4s ease";
          col.style.opacity = "1";
          col.style.transform = "none";
        });
      }
    });
    filterBtns.forEach((b) => b.classList.toggle("active", b.dataset.filter === key));
  }

  filterBtns.forEach((btn) =>
    btn.addEventListener("click", () => applyFilter(btn.dataset.filter))
  );

  // navbar dropdown items also filter
  document.querySelectorAll(".dropdown-item[data-filter]").forEach((item) =>
    item.addEventListener("click", () => applyFilter(item.dataset.filter))
  );

  /* ---------- lightbox ---------- */
  const lb = document.getElementById("lightbox");
  const lbThumb = document.getElementById("lbThumb");
  const lbTitle = document.getElementById("lbTitle");
  const lbDesc = document.getElementById("lbDesc");
  const lbTags = document.getElementById("lbTags");
  const lbClose = document.getElementById("lbClose");
  let lastFocus = null;

  function openLightbox(card) {
    lastFocus = document.activeElement;
    const thumb = card.querySelector(".thumb");
    lbThumb.className = "lb-thumb " + (thumb.classList.contains("t-web") ? "t-web"
      : thumb.classList.contains("t-ui") ? "t-ui" : "t-py");
    lbThumb.innerHTML = thumb.querySelector("svg").outerHTML;
    lbTitle.textContent = card.dataset.title.replace(/&amp;/g, "&");
    lbDesc.textContent = card.dataset.desc.replace(/&amp;/g, "&");
    lbTags.innerHTML = card.dataset.tags
      .split("·")
      .map((t) => "<span>" + t.trim() + "</span>")
      .join("");
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add("open"));
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function closeLightbox() {
    lb.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(() => { lb.hidden = true; }, 300);
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(card);
      }
    });
  });

  lbClose.addEventListener("click", closeLightbox);
  lb.addEventListener("click", (e) => {
    if (e.target === lb) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lb.hidden) closeLightbox();
  });

  /* ---------- contact form (CSS does validation styling; JS only confirms) ---------- */
  const form = document.getElementById("contactForm");
  const success = document.getElementById("formSuccess");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    success.classList.add("show");
    form.reset();
    setTimeout(() => success.classList.remove("show"), 6000);
  });

  /* ---------- portrait fallback ---------- */
  const portrait = document.getElementById("portrait");
  portrait.addEventListener("error", () => {
    portrait.classList.add("d-none");
    document.getElementById("portraitFallback").classList.remove("d-none");
  });

  /* ---------- footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
