(() => {
  "use strict";

  const menuToggle = document.querySelector(".menu-toggle");
  const primaryNav = document.querySelector("#primary-nav");
  const mobileViewport = window.matchMedia("(max-width: 767px)");

  function setMenuOpen(isOpen) {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "關閉導覽選單" : "開啟導覽選單");
    primaryNav.classList.toggle("is-open", isOpen);
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    primaryNav.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (mobileViewport.matches && menuToggle.getAttribute("aria-expanded") === "true"
          && event.target instanceof Node
          && !primaryNav.contains(event.target) && !menuToggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    mobileViewport.addEventListener("change", (event) => {
      if (!event.matches) setMenuOpen(false);
    });
  }

  const currentYear = document.querySelector("#current-year");
  if (currentYear) currentYear.textContent = String(new Date().getFullYear());

  document.querySelectorAll("[data-placeholder]").forEach((link) => {
    link.setAttribute("aria-label", `${link.textContent.trim()}（後續階段預留）`);
    link.setAttribute("title", `${link.textContent.trim()}功能將於後續階段開放`);
  });
})();
