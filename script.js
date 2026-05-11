(function () {
  const topbar = document.getElementById("topbar");
  const menuTrigger = document.getElementById("menu-trigger");
  const mobileNav = document.getElementById("mobile-nav");
  const desktopNavItems = Array.from(document.querySelectorAll("#nav-list li"));
  const allNavLinks = Array.from(document.querySelectorAll('a[href^="#"]'));
  const sectionIds = ["home", "about", "services", "portfolio", "testimonials", "contact"];
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function playMenuClick(type) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window.__menuAudioCtx) window.__menuAudioCtx = new AudioCtx();
    const ctx = window.__menuAudioCtx;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const openFreq = 780;
    const closeFreq = 440;
    const freq = type === "open" ? openFreq : closeFreq;

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  }

  function openDesktopNavItems() {
    desktopNavItems.forEach((item, i) => {
      window.setTimeout(() => {
        item.classList.add("opened");
      }, i * 50);
    });
  }

  function toggleMobileNav() {
    if (!menuTrigger || !mobileNav) return;
    const isOpen = menuTrigger.classList.toggle("active");
    mobileNav.classList.toggle("open", isOpen);
    menuTrigger.setAttribute("aria-expanded", String(isOpen));
    playMenuClick(isOpen ? "open" : "close");
  }

  function closeMobileNav() {
    if (!menuTrigger || !mobileNav) return;
    if (!menuTrigger.classList.contains("active")) return;
    menuTrigger.classList.remove("active");
    mobileNav.classList.remove("open");
    menuTrigger.setAttribute("aria-expanded", "false");
    playMenuClick("close");
  }

  function updateTopbarBackground() {
    if (!topbar) return;
    topbar.classList.toggle("animate", window.scrollY >= 100);
  }

  function updateCurrentNav() {
    const topOffset = topbar ? topbar.offsetHeight + 30 : 90;
    let activeId = sectionIds[0];

    sections.forEach((section) => {
      if (window.scrollY >= section.offsetTop - topOffset) {
        activeId = section.id;
      }
    });

    const desktopLinks = Array.from(document.querySelectorAll(".desktop-nav a"));
    desktopLinks.forEach((link) => {
      const isCurrent = link.getAttribute("href") === "#" + activeId;
      link.parentElement.classList.toggle("current", isCurrent);
    });
  }

  function smoothScrollHandler(event) {
    const link = event.currentTarget;
    const href = link.getAttribute("href");
    if (!href || href === "#" || !href.startsWith("#")) return;

    let target;
    try {
      target = document.querySelector(href);
    } catch (_error) {
      return;
    }

    if (!target) return;
    event.preventDefault();
    const offset = topbar ? topbar.offsetHeight : 0;
    const targetTop = target.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: targetTop, behavior: "smooth" });
    closeMobileNav();
  }

  function setupRevealAnimations() {
    const revealElements = Array.from(document.querySelectorAll("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      revealElements.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealElements.forEach((el) => observer.observe(el));
  }

  function setupProgressAnimation() {
    const progressItems = Array.from(document.querySelectorAll(".progress-item"));
    if (!("IntersectionObserver" in window)) {
      progressItems.forEach((item) => {
        const val = Number(item.dataset.value || 0);
        const fill = item.querySelector(".progress-fill");
        if (fill) fill.style.width = `${val}%`;
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const val = Number(entry.target.dataset.value || 0);
            const fill = entry.target.querySelector(".progress-fill");
            if (fill) fill.style.width = `${val}%`;
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    progressItems.forEach((item) => observer.observe(item));
  }

  function setupMagicCursor() {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (coarse) return;

    const cursorInner = document.querySelector(".cursor-inner");
    const cursorOuter = document.querySelector(".cursor-outer");
    if (!cursorInner || !cursorOuter) return;

    let mouseX = 0;
    let mouseY = 0;

    window.addEventListener("mousemove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      cursorInner.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
      cursorOuter.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
      cursorInner.style.visibility = "visible";
      cursorOuter.style.visibility = "visible";
    });

    const hoverTargets = Array.from(
      document.querySelectorAll("a, button, .project-card, .service-card, .testimonial-card")
    );

    hoverTargets.forEach((el) => {
      el.addEventListener("mouseenter", () => {
        cursorInner.classList.add("cursor-hover");
        cursorOuter.classList.add("cursor-hover");
      });
      el.addEventListener("mouseleave", () => {
        cursorInner.classList.remove("cursor-hover");
        cursorOuter.classList.remove("cursor-hover");
      });
    });
  }

  function updateFooterYear() {
    const yearEl = document.getElementById("year");
    if (!yearEl) return;
    yearEl.textContent = String(new Date().getFullYear());
  }

  function setupAvatarImage() {
    const photo = document.getElementById("avatar-photo");
    if (!photo) return;
    const core = photo.closest(".avatar-core");
    if (!core) return;

    const showFallback = () => core.classList.add("no-image");
    const hideFallback = () => core.classList.remove("no-image");

    if (photo.complete) {
      if (photo.naturalWidth > 0) hideFallback();
      else showFallback();
    } else {
      photo.addEventListener("load", hideFallback, { once: true });
      photo.addEventListener("error", showFallback, { once: true });
    }
  }

  function setupLogoSignature() {
    const logoImg = document.getElementById("logo-signature");
    if (!logoImg) return;
    const logo = logoImg.closest(".logo");
    if (!logo) return;

    const showFallback = () => logo.classList.add("no-image");
    const hideFallback = () => logo.classList.remove("no-image");

    if (logoImg.complete) {
      if (logoImg.naturalWidth > 0) hideFallback();
      else showFallback();
    } else {
      logoImg.addEventListener("load", hideFallback, { once: true });
      logoImg.addEventListener("error", showFallback, { once: true });
    }
  }

  function setupAboutPhoto() {
    const aboutPhoto = document.getElementById("about-photo-image");
    if (!aboutPhoto) return;
    const wrapper = aboutPhoto.closest(".about-photo-inner");
    if (!wrapper) return;

    const showFallback = () => wrapper.classList.add("no-image");
    const hideFallback = () => wrapper.classList.remove("no-image");

    if (aboutPhoto.complete) {
      if (aboutPhoto.naturalWidth > 0) hideFallback();
      else showFallback();
    } else {
      aboutPhoto.addEventListener("load", hideFallback, { once: true });
      aboutPhoto.addEventListener("error", showFallback, { once: true });
    }
  }

  function init() {
    openDesktopNavItems();
    updateTopbarBackground();
    updateCurrentNav();
    updateFooterYear();
    setupAvatarImage();
    setupLogoSignature();
    setupAboutPhoto();
    setupRevealAnimations();
    setupProgressAnimation();
    setupMagicCursor();

    if (menuTrigger) {
      menuTrigger.addEventListener("click", toggleMobileNav);
    }
    allNavLinks.forEach((link) => link.addEventListener("click", smoothScrollHandler));
    window.addEventListener("scroll", () => {
      updateTopbarBackground();
      updateCurrentNav();
    });
    window.addEventListener("resize", updateCurrentNav);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMobileNav();
    });

    setupTestimonialAutoScroll();
  }

  function setupTestimonialAutoScroll() {
    const grid = document.querySelector(".testimonial-grid");
    if (!grid) return;

    let isDown = false;
    let startX;
    let scrollLeft;

    // Mouse drag to scroll
    grid.addEventListener('mousedown', (e) => {
      isDown = true;
      startX = e.pageX - grid.offsetLeft;
      scrollLeft = grid.scrollLeft;
      grid.style.cursor = 'grabbing';
      stopAutoScroll();
    });
    grid.addEventListener('mouseleave', () => {
      isDown = false;
      grid.style.cursor = 'grab';
      startAutoScroll();
    });
    grid.addEventListener('mouseup', () => {
      isDown = false;
      grid.style.cursor = 'grab';
      startAutoScroll();
    });
    grid.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - grid.offsetLeft;
      const walk = (x - startX) * 2;
      grid.scrollLeft = scrollLeft - walk;
    });
    grid.style.cursor = 'grab';

    // Duplicate content for infinite loop making it a marquee
    grid.innerHTML += grid.innerHTML;

    // Continuous auto scroll marquee logic
    let animationId;
    let speed = 1.0; // Adjust scroll speed here
    
    const playScroll = () => {
      if (!isDown) {
        grid.scrollLeft += speed;
        // If we've scrolled halfway (the original content length), reset to 0 seamlessly
        if (grid.scrollLeft >= grid.scrollWidth / 2) {
          grid.scrollLeft = 0;
        }
      }
      animationId = requestAnimationFrame(playScroll);
    };

    const startAutoScroll = () => {
      if (!animationId) {
        animationId = requestAnimationFrame(playScroll);
      }
    };

    const stopAutoScroll = () => {
      cancelAnimationFrame(animationId);
      animationId = null;
    };

    grid.addEventListener('mouseenter', stopAutoScroll);
    grid.addEventListener('touchstart', stopAutoScroll, { passive: true });
    
    // For touch screens, restart after touch ends
    grid.addEventListener('touchend', startAutoScroll, { passive: true });

    startAutoScroll();
  }

  init();
})();
