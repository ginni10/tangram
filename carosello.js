(() => {
  const root = document.querySelector("[data-carousel]");
  if (!root) return;

  const deck = document.querySelector("[data-home-deck]");
  const track = root.querySelector("[data-carousel-track]");
  const prevBtn = root.querySelector("[data-carousel-prev]");
  const nextBtn = root.querySelector("[data-carousel-next]");
  const slides = track ? Array.from(track.children) : [];
  if (!track || slides.length <= 1) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const intervalloMs = 2000;

  let index = 0;
  let timerId = null;
  let pausedByHover = false;

  const initialView = Number(deck?.getAttribute("data-active-view") || "0");
  let isActiveView = initialView === 1;

  function syncArrows() {
    if (prevBtn) {
      prevBtn.hidden = index === 0;
    }
  }

  function stopAutoplay() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function restartAutoplay() {
    stopAutoplay();
    if (prefersReducedMotion || !isActiveView || pausedByHover) return;
    timerId = setInterval(() => {
      goTo(index + 1, false);
    }, intervalloMs);
  }

  function goTo(nextIndex, resetTimer = true) {
    index = (nextIndex + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    syncArrows();
    if (resetTimer) {
      restartAutoplay();
    }
  }

  prevBtn?.addEventListener("click", () => {
    if (index > 0) {
      goTo(index - 1, true);
    }
  });

  nextBtn?.addEventListener("click", () => {
    goTo(index + 1, true);
  });

  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1, true);
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      goTo(index - 1, true);
    }
  });

  root.addEventListener("mouseenter", () => {
    pausedByHover = true;
    stopAutoplay();
  });

  root.addEventListener("mouseleave", () => {
    pausedByHover = false;
    restartAutoplay();
  });

  root.addEventListener("focusin", () => {
    pausedByHover = true;
    stopAutoplay();
  });

  root.addEventListener("focusout", () => {
    pausedByHover = false;
    restartAutoplay();
  });

  deck?.addEventListener("homeviewchange", (event) => {
    isActiveView = event.detail?.view === 1;
    restartAutoplay();
  });

  syncArrows();
  restartAutoplay();
})();