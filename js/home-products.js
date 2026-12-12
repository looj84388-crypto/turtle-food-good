(() => {
  "use strict";

  const grid = document.querySelector("#home-product-grid");
  const catalog = window.TurtleFoodCatalog;
  if (!grid || !catalog) return;

  const fragment = document.createDocumentFragment();
  catalog.getAll().forEach((product) => {
    const article = document.createElement("article");
    article.className = "product-card reveal";

    const imageLink = document.createElement("a");
    imageLink.className = "product-image";
    imageLink.href = `product-detail.html?id=${encodeURIComponent(product.id)}`;
    imageLink.setAttribute("aria-label", `查看${product.name}`);

    const tag = document.createElement("span");
    tag.className = "product-tag";
    if (product.categoryId === "adult") tag.classList.add("product-tag--gold");
    if (product.categoryId === "veggie") tag.classList.add("product-tag--sage");
    if (product.categoryId === "supplement") tag.classList.add("product-tag--clay");
    tag.textContent = product.badge;
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.imageAlt;
    imageLink.append(tag, image);

    const info = document.createElement("div");
    info.className = "product-info";
    const description = document.createElement("div");
    const name = document.createElement("h3");
    name.textContent = product.name;
    const summary = document.createElement("p");
    summary.textContent = product.description;
    description.append(name, summary);

    const price = document.createElement("strong");
    price.textContent = `NT$ ${product.price.toLocaleString("zh-TW")}`;
    info.append(description, price);

    const action = document.createElement("a");
    action.className = "product-action";
    action.href = imageLink.href;
    action.setAttribute("aria-label", `查看${product.name}`);
    const actionLabel = document.createElement("span");
    actionLabel.textContent = "→";
    actionLabel.setAttribute("aria-hidden", "true");
    action.append(document.createTextNode("查看商品"), actionLabel);
    article.append(imageLink, info, action);
    fragment.append(article);
  });

  grid.replaceChildren(fragment);
  document.dispatchEvent(new Event("products:rendered"));
})();
