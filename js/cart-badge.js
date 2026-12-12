(() => {
  "use strict";

  const badges = [...document.querySelectorAll("[data-cart-count]")];
  if (badges.length === 0) return;

  function refreshBadge() {
    const storage = window.TurtleCartStorage;
    if (!storage) {
      console.error("購物車數量無法更新：缺少共用購物車儲存功能。");
      return;
    }

    try {
      const count = storage.getItems().reduce((total, item) => total + item.quantity, 0);
      badges.forEach((badge) => {
        badge.textContent = String(count);
        const link = badge.closest(".cart-link");
        if (link) {
          link.setAttribute("aria-label", `購物車，共 ${count} 件商品`);
          link.title = `購物車，共 ${count} 件商品`;
        }
      });
    } catch (error) {
      badges.forEach((badge) => {
        badge.textContent = "!";
        const link = badge.closest(".cart-link");
        if (link) {
          link.setAttribute("aria-label", "購物車數量無法讀取");
          link.title = error.message;
        }
      });
      console.error(error);
    }
  }

  window.addEventListener("turtlecartchange", refreshBadge);
  window.addEventListener("storage", (event) => {
    if (event.key === window.TurtleCartStorage?.storageKey) refreshBadge();
  });
  refreshBadge();
})();
