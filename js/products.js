(() => {
  "use strict";

  const catalog = window.TurtleFoodCatalog;
  const filters = document.querySelector("#category-filters");
  const grid = document.querySelector("#catalog-grid");
  const count = document.querySelector("#catalog-count");
  const emptyState = document.querySelector("#catalog-empty");
  const cartStatus = document.querySelector("#product-cart-status");
  const searchInput = document.querySelector("#catalog-search");
  const sortSelect = document.querySelector("#catalog-sort");

  if (!catalog || !filters || !grid || !count || !emptyState || !searchInput || !sortSelect) {
    const message = "商品總覽初始化失敗：缺少商品資料或頁面容器。";
    document.querySelector("#catalog-count")?.replaceChildren(document.createTextNode(message));
    console.error(message);
    return;
  }

  const products = catalog.getAll();
  let activeCategory = "all";
  let searchTerm = "";
  let activeSort = "featured";

  function createCategoryButton(category, isActive) {
    const button = document.createElement("button");
    button.className = `category-button${isActive ? " is-active" : ""}`;
    button.type = "button";
    button.dataset.category = category.id;
    button.setAttribute("aria-pressed", String(isActive));
    button.textContent = category.name;
    return button;
  }

  function createProductCard(product) {
    const article = document.createElement("article");
    article.className = "catalog-card";

    const imageLink = document.createElement("a");
    imageLink.className = "catalog-card-image";
    imageLink.href = `product-detail.html?id=${encodeURIComponent(product.id)}`;
    imageLink.setAttribute("aria-label", `查看${product.name}`);

    const badge = document.createElement("span");
    badge.className = "product-tag";
    badge.textContent = product.badge;
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.imageAlt;
    imageLink.append(badge, image);

    const content = document.createElement("div");
    content.className = "catalog-card-content";
    const category = catalog.getCategories().find((item) => item.id === product.categoryId);
    const categoryLabel = document.createElement("p");
    categoryLabel.className = "catalog-card-category";
    categoryLabel.textContent = category ? category.name : "其他商品";

    const name = document.createElement("h3");
    const nameLink = document.createElement("a");
    nameLink.href = imageLink.href;
    nameLink.textContent = product.name;
    name.append(nameLink);

    const summary = document.createElement("p");
    summary.className = "catalog-card-description";
    summary.textContent = product.description;

    const footer = document.createElement("div");
    footer.className = "catalog-card-footer";
    const price = document.createElement("strong");
    price.textContent = `NT$ ${product.price.toLocaleString("zh-TW")}`;
    const detailLink = document.createElement("a");
    detailLink.className = "text-link";
    detailLink.href = imageLink.href;
    detailLink.setAttribute("aria-label", `查看${product.name}詳細介紹`);
    detailLink.append(document.createTextNode("商品介紹 "), document.createTextNode("↗"));
    footer.append(price, detailLink);
    const addButton = document.createElement("button");
    addButton.className = "button button-primary catalog-add-button";
    addButton.type = "button";
    addButton.dataset.addProduct = product.id;
    addButton.textContent = "加入購物車";
    addButton.setAttribute("aria-live", "polite");
    if (!window.TurtleCartStorage) {
      addButton.disabled = true;
      addButton.title = "購物車功能目前無法使用";
    }
    content.append(categoryLabel, name, summary, footer, addButton);
    article.append(imageLink, content);
    return article;
  }

  function render(categoryId = activeCategory) {
    activeCategory = categoryId;
    let visibleProducts = categoryId === "all"
      ? products
      : products.filter((product) => product.categoryId === categoryId);
    if (searchTerm) {
      visibleProducts = visibleProducts.filter((product) => {
        const category = catalog.getCategories().find((item) => item.id === product.categoryId);
        const searchableText = `${product.name} ${product.description} ${product.detail} ${category ? category.name : ""}`;
        return searchableText.toLocaleLowerCase("zh-Hant").includes(searchTerm);
      });
    }
    if (activeSort === "name-asc") {
      visibleProducts = [...visibleProducts].sort((a, b) => a.name.localeCompare(b.name, "zh-Hant"));
    } else if (activeSort === "price-asc") {
      visibleProducts = [...visibleProducts].sort((a, b) => a.price - b.price);
    } else if (activeSort === "price-desc") {
      visibleProducts = [...visibleProducts].sort((a, b) => b.price - a.price);
    }
    const fragment = document.createDocumentFragment();
    visibleProducts.forEach((product) => fragment.append(createProductCard(product)));

    grid.replaceChildren(fragment);
    grid.setAttribute("aria-busy", "false");
    emptyState.hidden = visibleProducts.length > 0;
    count.textContent = `共 ${visibleProducts.length} 項商品`;
    filters.querySelectorAll(".category-button").forEach((button) => {
      const isActive = button.dataset.category === activeCategory;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  const filterFragment = document.createDocumentFragment();
  [{ id: "all", name: "全部商品" }, ...catalog.getCategories()].forEach((category) => {
    filterFragment.append(createCategoryButton(category, category.id === activeCategory));
  });
  filters.replaceChildren(filterFragment);
  filters.setAttribute("aria-busy", "false");

  filters.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest(".category-button");
    if (!button || !filters.contains(button)) return;
    render(button.dataset.category || "all");
  });

  searchInput.addEventListener("input", () => {
    searchTerm = searchInput.value.trim().toLocaleLowerCase("zh-Hant");
    render();
  });

  sortSelect.addEventListener("change", () => {
    activeSort = sortSelect.value;
    render();
  });

  grid.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("[data-add-product]");
    if (!button || !grid.contains(button)) return;
    try {
      window.TurtleCartStorage.addMany([{ productId: button.dataset.addProduct, quantity: 1 }]);
      button.textContent = "已加入購物車";
      if (cartStatus) cartStatus.textContent = "商品已加入購物車。";
      window.setTimeout(() => {
        if (button.isConnected) button.textContent = "加入購物車";
      }, 1200);
    } catch (error) {
      console.error(error);
      if (cartStatus) cartStatus.textContent = error.message;
    }
  });

  render("all");
})();
