(() => {
  "use strict";

  const catalog = window.TurtleFoodCatalog;
  const content = document.querySelector("#product-detail-content");
  const notFound = document.querySelector("#detail-not-found");
  const breadcrumb = document.querySelector("#breadcrumb-current");

  if (!content || !notFound || !breadcrumb) return;

  function showNotFound() {
    content.hidden = true;
    notFound.hidden = false;
    document.title = "找不到商品｜烏龜飼料行";
  }

  if (!catalog) {
    showNotFound();
    return;
  }

  const productId = new URLSearchParams(window.location.search).get("id");
  const product = catalog.getById(productId);
  if (!product) {
    showNotFound();
    return;
  }

  const category = catalog.getCategories().find((item) => item.id === product.categoryId);
  const layout = document.createElement("div");
  layout.className = "detail-layout";

  const visual = document.createElement("div");
  visual.className = "detail-visual";
  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.imageAlt;
  const badge = document.createElement("span");
  badge.className = "product-tag";
  badge.textContent = product.badge;
  visual.append(image, badge);

  const information = document.createElement("div");
  information.className = "detail-information";
  const categoryLabel = document.createElement("p");
  categoryLabel.className = "eyebrow";
  const categoryRule = document.createElement("span");
  categoryLabel.append(categoryRule, document.createTextNode(category ? category.name : "商品介紹"));

  const title = document.createElement("h1");
  title.id = "detail-page-title";
  title.textContent = product.name;
  const price = document.createElement("p");
  price.className = "detail-price";
  price.textContent = `NT$ ${product.price.toLocaleString("zh-TW")}`;
  const maximumQuantity = window.TurtleCartStorage
    ? window.TurtleCartStorage.maximumQuantity
    : 99;
  let quantity = 1;
  const quantityControls = document.createElement("div");
  quantityControls.className = "detail-quantity-control";
  const quantityLabel = document.createElement("label");
  quantityLabel.htmlFor = "detail-quantity";
  quantityLabel.textContent = `選購數量（最多 ${maximumQuantity} 件）`;
  const stepper = document.createElement("div");
  stepper.className = "detail-quantity-stepper";
  const decreaseButton = document.createElement("button");
  decreaseButton.type = "button";
  decreaseButton.textContent = "−";
  decreaseButton.setAttribute("aria-label", "減少商品數量");
  decreaseButton.disabled = true;
  const quantityOutput = document.createElement("output");
  quantityOutput.id = "detail-quantity";
  quantityOutput.setAttribute("aria-live", "polite");
  quantityOutput.setAttribute("aria-atomic", "true");
  quantityOutput.textContent = String(quantity);
  const increaseButton = document.createElement("button");
  increaseButton.type = "button";
  increaseButton.textContent = "+";
  increaseButton.setAttribute("aria-label", "增加商品數量");
  stepper.append(decreaseButton, quantityOutput, increaseButton);
  const subtotal = document.createElement("p");
  subtotal.className = "detail-subtotal";
  subtotal.append(document.createTextNode("商品小計"));
  const subtotalAmount = document.createElement("strong");
  subtotalAmount.setAttribute("aria-live", "polite");
  subtotalAmount.textContent = `NT$ ${product.price.toLocaleString("zh-TW")}`;
  subtotal.append(subtotalAmount);
  quantityControls.append(quantityLabel, stepper, subtotal);

  function updateQuantity(nextQuantity) {
    quantity = Math.max(1, nextQuantity);
    quantityOutput.textContent = String(quantity);
    subtotalAmount.textContent = `NT$ ${(product.price * quantity).toLocaleString("zh-TW")}`;
    decreaseButton.disabled = quantity === 1;
    increaseButton.disabled = quantity === maximumQuantity;
  }

  decreaseButton.addEventListener("click", () => updateQuantity(quantity - 1));
  increaseButton.addEventListener("click", () => updateQuantity(Math.min(maximumQuantity, quantity + 1)));
  const description = document.createElement("p");
  description.className = "detail-description";
  description.textContent = product.detail;
  const note = document.createElement("p");
  note.className = "catalog-demo-note detail-demo-note";
  note.textContent = "商品圖片、價格與規格皆為示意資料，正式資訊請以店家公告及商品標示為準。";

  const featureHeading = document.createElement("h2");
  featureHeading.textContent = "商品特色";
  const featureList = document.createElement("ul");
  featureList.className = "detail-features";
  product.features.forEach((feature) => {
    const item = document.createElement("li");
    item.textContent = feature;
    featureList.append(item);
  });

  const action = document.createElement("button");
  action.className = "button button-primary detail-add-button";
  action.type = "button";
  action.textContent = "加入購物車";
  action.setAttribute("aria-live", "polite");
  const cartStatus = document.createElement("p");
  cartStatus.className = "cart-action-status";
  cartStatus.setAttribute("role", "status");
  cartStatus.setAttribute("aria-live", "polite");
  action.addEventListener("click", () => {
    try {
      window.TurtleCartStorage.addMany([{ productId: product.id, quantity }]);
      action.textContent = "已加入購物車";
      cartStatus.textContent = "商品已加入購物車。";
      window.setTimeout(() => {
        if (action.isConnected) action.textContent = "加入購物車";
      }, 1200);
    } catch (error) {
      console.error(error);
      cartStatus.textContent = error.message;
    }
  });
  if (!window.TurtleCartStorage) {
    action.disabled = true;
    action.title = "購物車功能目前無法使用";
  }

  const specifications = document.createElement("section");
  specifications.className = "detail-specifications";
  const specificationHeading = document.createElement("h2");
  specificationHeading.textContent = "商品資訊";
  const specificationList = document.createElement("dl");
  product.specifications.forEach((specification) => {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    term.textContent = specification.label;
    const value = document.createElement("dd");
    value.textContent = specification.value;
    row.append(term, value);
    specificationList.append(row);
  });
  specifications.append(specificationHeading, specificationList);
  information.append(categoryLabel, title, price, quantityControls, description, note, featureHeading, featureList, action, cartStatus, specifications);
  layout.append(visual, information);
  content.replaceChildren(layout);
  breadcrumb.textContent = product.name;
  document.title = `${product.name}｜烏龜飼料行`;
})();
