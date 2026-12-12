(() => {
  "use strict";

  const scrollSubscribers = new Set();
  let readingProgress = null;
  let scrollFrameRequested = false;
  let scrollListenersBound = false;

  function flushScrollUpdates() {
    scrollFrameRequested = false;

    if (readingProgress) {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = scrollableHeight > 0
        ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
        : 0;
      readingProgress.fill.style.transform = `scaleX(${fraction})`;
      readingProgress.element.setAttribute("aria-valuenow", String(Math.round(fraction * 100)));
    }

    scrollSubscribers.forEach((callback) => callback());
  }

  function scheduleScrollUpdate() {
    if (scrollFrameRequested) return;
    scrollFrameRequested = true;
    window.requestAnimationFrame(flushScrollUpdates);
  }

  function bindScrollListeners() {
    if (scrollListenersBound) return;
    scrollListenersBound = true;
    window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", scheduleScrollUpdate, { passive: true });
  }

  function initReadingProgress() {
    const progress = document.querySelector("#reading-progress");
    const fill = progress?.querySelector("span");
    if (!progress || !fill) return;
    readingProgress = { element: progress, fill };
    bindScrollListeners();
    flushScrollUpdates();
  }

  function onScroll(callback) {
    if (typeof callback !== "function") return () => {};
    scrollSubscribers.add(callback);
    bindScrollListeners();
    callback();
    return () => scrollSubscribers.delete(callback);
  }

  function revealCards(selector) {
    const cards = document.querySelectorAll(selector);
    if (!cards.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      cards.forEach((card) => card.classList.add("is-visible"));
      return;
    }

    try {
      const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          entry.target.classList.remove("is-pending");
          currentObserver.unobserve(entry.target);
        });
      }, { threshold: 0.18 });

      cards.forEach((card) => {
        card.classList.add("is-pending");
        observer.observe(card);
      });
    } catch (error) {
      console.warn("捲動動畫無法啟用，已顯示所有內容。", error);
      cards.forEach((card) => {
        card.classList.remove("is-pending");
        card.classList.add("is-visible");
      });
    }
  }

  window.TurtlePageEffects = Object.freeze({
    initReadingProgress,
    onScroll,
    refresh: scheduleScrollUpdate,
    revealCards
  });
})();
