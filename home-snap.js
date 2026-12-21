(() => {
  const deck = document.querySelector("[data-home-deck]");
  if (!deck) return;

  const views = Array.from(deck.querySelectorAll("[data-view]"));
  const motionLogo = document.getElementById("home-forma");
  const statementView = deck.querySelector('[data-view="2"]');
  if (views.length < 2) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dockDelayMs = 650;
  const snapLockMs = 950;

  let active = Number(deck.getAttribute("data-active-view") || "0");
  let lockUntil = 0;
  let touchStartY = null;
  let dockTimer = null;

  function clearDockTimer() {
    if (dockTimer !== null) {
      clearTimeout(dockTimer);
      dockTimer = null;
    }
  }

  function setDocked(docked) {
    clearDockTimer();
    document.body.classList.toggle("is-logo-docked", docked);
    deck.dispatchEvent(new CustomEvent("homeviewchange", { detail: { view: active, docked } }));
  }

  function scheduleGalleryDock() {
    clearDockTimer();
    if (!motionLogo || motionLogo.hidden || prefersReducedMotion) {
      setDocked(true);
      return;
    }

    requestAnimationFrame(() => {
      dockTimer = setTimeout(() => {
        setDocked(true);
      }, dockDelayMs);
    });
  }

  function applyView(emitEvent = true) {
    deck.setAttribute("data-active-view", String(active));

    const isGallery = active === 1;
    const isStatement = active === 2;
    const needsHeaderLogo = isGallery || isStatement;

    if (needsHeaderLogo && typeof window.tangramForceLogo === "function") {
      window.tangramForceLogo();
    }

    document.body.classList.toggle("is-gallery", isGallery);
    document.body.classList.toggle("is-statement", isStatement);

    views.forEach((view, idx) => {
      view.hidden = idx !== active;
    });

    if (isStatement && statementView) {
      statementView.scrollTop = 0;
    }

    if (isGallery) {
      document.body.classList.remove("is-logo-docked");
      if (emitEvent) {
        deck.dispatchEvent(new CustomEvent("homeviewchange", { detail: { view: active, docked: false } }));
      }
      scheduleGalleryDock();
    } else if (isStatement) {
      setDocked(true);
    } else {
      setDocked(false);
    }
  }

  function setView(nextIndex) {
    const clamped = Math.max(0, Math.min(views.length - 1, nextIndex));
    if (clamped === active) return;
    active = clamped;
    lockUntil = Date.now() + snapLockMs;
    applyView(true);
  }

  function snapStep(delta) {
    if (Date.now() < lockUntil) return;
    setView(active + delta);
  }

  applyView(false);

  motionLogo?.addEventListener("click", () => {
    if (motionLogo.classList.contains("is-logo") && active > 0) {
      setView(0);
    }
  });

  window.addEventListener(
    "wheel",
    (e) => {
      if (document.body.classList.contains("menu-open")) return;
      if (Math.abs(e.deltaY) < 28) return;

      if (active === 2 && statementView) {
        const atTop = statementView.scrollTop <= 0;
        if (e.deltaY > 0 || !atTop) {
          return;
        }
      }

      e.preventDefault();
      if (Date.now() < lockUntil) return;
      snapStep(e.deltaY > 0 ? 1 : -1);
    },
    { passive: false }
  );

  window.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 1) touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  window.addEventListener(
    "touchend",
    (e) => {
      if (touchStartY === null || !e.changedTouches.length) return;
      const diff = touchStartY - e.changedTouches[0].clientY;
      touchStartY = null;

      if (active === 2 && statementView) {
        const atTop = statementView.scrollTop <= 0;
        if (diff > 0 || !atTop) {
          return;
        }
      }

      if (Math.abs(diff) > 55) snapStep(diff > 0 ? 1 : -1);
    },
    { passive: true }
  );

  window.addEventListener("keydown", (e) => {
    if (document.body.classList.contains("menu-open")) return;
    if (e.key === "ArrowDown" || e.key === "PageDown") {
      if (active === 2) return;
      e.preventDefault();
      snapStep(1);
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      if (active === 2 && statementView && statementView.scrollTop > 0) return;
      e.preventDefault();
      snapStep(-1);
    }
  });
})();