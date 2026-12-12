(() => {
  "use strict";

  const pageEffects = window.TurtlePageEffects;
  if (pageEffects) {
    pageEffects.initReadingProgress();
    pageEffects.revealCards("[data-scroll-reveal]");
  }

  function setFinalValues(counters) {
    counters.forEach((counter) => {
      const target = Number(counter.dataset.count);
      if (!Number.isFinite(target)) return;
      counter.textContent = String(target);
      counter.setAttribute("aria-label", String(target));
    });
  }

  function initNumberCounters() {
    const region = document.querySelector("#brand-numbers");
    if (!region) return;
    const counters = Array.from(region.querySelectorAll("[data-count]"));
    if (!counters.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)
        || typeof window.requestAnimationFrame !== "function") {
      setFinalValues(counters);
      return;
    }

    let hasStarted = false;
    function animateCounters() {
      if (hasStarted) return;
      hasStarted = true;
      const duration = 1100;
      const targets = counters.map((counter) => Number(counter.dataset.count));
      if (targets.some((target) => !Number.isFinite(target) || target < 0)) {
        setFinalValues(counters);
        console.error("品牌數字資料格式錯誤，已顯示可用數值。");
        return;
      }

      counters.forEach((counter) => {
        counter.textContent = "0";
        counter.setAttribute("aria-label", "0");
      });

      let startTime = null;
      function frame(timestamp) {
        if (startTime === null) startTime = timestamp;
        const progress = Math.min(1, (timestamp - startTime) / duration);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        counters.forEach((counter, index) => {
          const value = Math.round(targets[index] * easedProgress);
          counter.textContent = String(value);
          counter.setAttribute("aria-label", String(value));
        });

        if (progress < 1) window.requestAnimationFrame(frame);
        else setFinalValues(counters);
      }

      window.requestAnimationFrame(frame);
    }

    try {
      const observer = new IntersectionObserver((entries, currentObserver) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        currentObserver.disconnect();
        animateCounters();
      }, { threshold: 0.25 });
      observer.observe(region);
    } catch (error) {
      console.warn("品牌數字動畫無法啟用，已顯示統計數值。", error);
      setFinalValues(counters);
    }
  }

  initNumberCounters();
})();
