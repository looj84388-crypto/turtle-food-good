(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const parallaxElements = document.querySelectorAll("[data-parallax]");
  let revealObserver = null;

  function observeReveals(elements = document.querySelectorAll(".reveal")) {
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    }

    elements.forEach((element) => {
      if (!element.classList.contains("is-visible")) revealObserver.observe(element);
    });
  }

  function enableParallax() {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!parallaxElements.length || reduceMotion.matches || !finePointer.matches) return;

    let frameRequested = false;
    document.addEventListener("pointermove", (event) => {
      if (frameRequested) return;
      frameRequested = true;
      window.requestAnimationFrame(() => {
        const x = (event.clientX / window.innerWidth - 0.5) * 2;
        const y = (event.clientY / window.innerHeight - 0.5) * 2;
        parallaxElements.forEach((element) => {
          const strength = Number(element.dataset.parallax);
          if (!Number.isFinite(strength)) return;
          element.style.translate = `${x * strength * 100}px ${y * strength * 100}px`;
        });
        frameRequested = false;
      });
    }, { passive: true });
  }

  observeReveals();
  document.addEventListener("products:rendered", () => {
    observeReveals(document.querySelectorAll("#home-product-grid .reveal"));
  });
  enableParallax();
})();
