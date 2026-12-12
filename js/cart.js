(() => {
  "use strict";

  const storage = window.TurtleCartStorage;
  const catalog = window.TurtleFoodCatalog;
  const layout = document.querySelector("#cart-layout");
  const emptyState = document.querySelector("#cart-empty");
  const itemsContainer = document.querySelector("#cart-items");
  const status = document.querySelector("#cart-status");
  const errorMessage = document.querySelector("#cart-error");
  const errorText = document.querySelector("#cart-error-message");

  if (!storage || !catalog || !layout || !emptyState || !itemsContainer || !status || !errorMessage || !errorText) {
    console.error("購物車頁面初始化失敗：缺少商品資料、儲存功能或必要頁面元素。");
    return;
  }

  const productById = new Map(catalog.getAll().map((product) => [product.id, product]));
  const categoryById = new Map(catalog.getCategories().map((category) => [category.id, category.name]));
  const undoStack = [];
  const redoStack = [];
  const historyLimit = 30;
  const priceFormat = new Intl.NumberFormat("zh-TW");

  function formatPrice(amount) {
    return `NT$ ${priceFormat.format(amount)}`;
  }

  function copyItems(items) {
    return items.map((item) => ({ productId: item.productId, quantity: item.quantity }));
  }

  function createQuantityButton(label, action, productId, disabled) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action === "increase" ? "+" : "−";
    button.setAttribute("aria-label", label);
    button.dataset.action = action;
    button.dataset.productId = productId;
    button.disabled = disabled;
    return button;
  }

  function createCartItem(item) {
    const product = productById.get(item.productId);
    const article = document.createElement("article");
    article.className = "cart-item";
    article.dataset.productId = item.productId;

    if (!product) {
      const missing = document.createElement("div");
      missing.className = "cart-item-missing";
      missing.textContent = "商品資料已不存在";
      const details = document.createElement("div");
      details.className = "cart-item-copy";
      const title = document.createElement("h3");
      title.className = "cart-item-name";
      title.textContent = item.productId;
      const warning = document.createElement("p");
      warning.className = "cart-item-warning";
      warning.textContent = "此商品已不在目前目錄中，移除後才能正確計算金額。";
      details.append(title, warning);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "cart-remove-button";
      remove.dataset.action = "remove";
      remove.dataset.productId = item.productId;
      remove.textContent = "移除此項";
      article.append(missing, details, remove);
      return { element: article, subtotal: 0, quantity: item.quantity, missing: true };
    }

    const imageFrame = document.createElement("div");
    imageFrame.className = "cart-item-image";
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.imageAlt;
    imageFrame.append(image);

    const details = document.createElement("div");
    details.className = "cart-item-copy";
    const category = document.createElement("p");
    category.className = "cart-item-category";
    category.textContent = categoryById.get(product.categoryId) || "商品";
    const title = document.createElement("h3");
    title.className = "cart-item-name";
    title.textContent = product.name;
    const price = document.createElement("p");
    price.className = "cart-item-price";
    price.textContent = `單價 ${formatPrice(product.price)}`;

    const controls = document.createElement("div");
    controls.className = "cart-item-controls";
    const quantityControl = document.createElement("div");
    quantityControl.className = "quantity-control";
    quantityControl.setAttribute("aria-label", `${product.name}數量`);
    const quantityOutput = document.createElement("output");
    quantityOutput.textContent = String(item.quantity);
    quantityOutput.setAttribute("aria-label", "商品數量");
    quantityControl.append(
      createQuantityButton(`減少${product.name}數量`, "decrease", product.id, item.quantity <= 1),
      quantityOutput,
      createQuantityButton(`增加${product.name}數量`, "increase", product.id, item.quantity >= storage.maximumQuantity)
    );
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "cart-remove-button";
    remove.dataset.action = "remove";
    remove.dataset.productId = product.id;
    remove.textContent = "刪除";
    controls.append(quantityControl, remove);

    const subtotal = document.createElement("strong");
    subtotal.className = "cart-item-subtotal";
    subtotal.textContent = formatPrice(product.price * item.quantity);
    article.append(imageFrame, details, subtotal);
    details.append(category, title, price, controls);
    return { element: article, subtotal: product.price * item.quantity, quantity: item.quantity, missing: false };
  }

  function updateHistoryButtons() {
    const undoButtons = [document.querySelector("#undo-cart"), document.querySelector("#undo-empty-cart")];
    const redoButtons = [document.querySelector("#redo-cart"), document.querySelector("#redo-empty-cart")];
    undoButtons.forEach((button) => {
      if (button) button.disabled = undoStack.length === 0;
    });
    redoButtons.forEach((button) => {
      if (button) button.disabled = redoStack.length === 0;
    });
  }

  function focusAfterRender(target) {
    if (!target) return;
    if (!target.productId) {
      const selector = target.selector === "#empty-continue-shopping"
        ? (emptyState.hidden ? "#continue-shopping" : "#empty-continue-shopping")
        : target.selector;
      document.querySelector(selector)?.focus();
      return;
    }
    const row = [...itemsContainer.querySelectorAll(".cart-item")]
      .find((element) => element.dataset.productId === target.productId);
    const button = row?.querySelector(`[data-action="${target.action}"]`);
    (button || document.querySelector("#empty-continue-shopping"))?.focus();
  }

  function render(focusTarget) {
    errorMessage.hidden = true;
    errorText.textContent = "";
    let items;
    try {
      items = storage.getItems();
    } catch (error) {
      layout.hidden = true;
      emptyState.hidden = true;
      errorText.textContent = error.message;
      errorMessage.hidden = false;
      updateHistoryButtons();
      return;
    }

    const rows = items.map(createCartItem);
    const fragment = document.createDocumentFragment();
    rows.forEach((row) => fragment.append(row.element));
    itemsContainer.replaceChildren(fragment);

    const knownRows = rows.filter((row) => !row.missing);
    const itemQuantity = rows.reduce((total, row) => total + row.quantity, 0);
    const total = knownRows.reduce((sum, row) => sum + row.subtotal, 0);
    const containsMissing = rows.some((row) => row.missing);
    document.querySelector("#cart-total-quantity").textContent = `${itemQuantity} 件`;
    document.querySelector("#cart-subtotal").textContent = formatPrice(total);
    document.querySelector("#cart-grand-total").textContent = formatPrice(total);

    const hasItems = items.length > 0;
    layout.hidden = !hasItems;
    emptyState.hidden = hasItems;
    if (containsMissing) {
      status.textContent = "部分購物車商品已不在目前商品目錄中；這些項目未計入金額，請移除後再確認。";
    }
    updateHistoryButtons();
    focusAfterRender(focusTarget);
  }

  function reportError(error) {
    errorText.textContent = error.message;
    errorMessage.hidden = false;
    status.textContent = "";
    console.error(error);
  }

  function recordMutation(label, operation, focusTarget) {
    let previous;
    try {
      previous = copyItems(storage.getItems());
      operation();
    } catch (error) {
      reportError(error);
      return;
    }

    undoStack.push(previous);
    if (undoStack.length > historyLimit) undoStack.shift();
    redoStack.length = 0;
    render(focusTarget);
    status.textContent = label;
  }

  function restoreFrom(sourceStack, destinationStack, actionName) {
    if (sourceStack.length === 0) return;
    let current;
    const target = sourceStack.pop();
    try {
      current = copyItems(storage.getItems());
      storage.replace(target);
    } catch (error) {
      sourceStack.push(target);
      reportError(error);
      return;
    }

    destinationStack.push(current);
    if (destinationStack.length > historyLimit) destinationStack.shift();
    render({ selector: layout.hidden ? "#undo-empty-cart" : "#undo-cart" });
    status.textContent = `已${actionName}購物車操作。操作歷史僅保留於此頁工作階段。`;
  }

  function handleCartAction(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("[data-action]");
    if (!button || !itemsContainer.contains(button)) return;
    const productId = button.dataset.productId;
    const action = button.dataset.action;

    if (action === "increase" || action === "decrease") {
      let item;
      try {
        item = storage.getItems().find((entry) => entry.productId === productId);
      } catch (error) {
        reportError(error);
        return;
      }
      if (!item) return;
      const nextQuantity = item.quantity + (action === "increase" ? 1 : -1);
      recordMutation(action === "increase" ? "商品數量已增加。" : "商品數量已減少。", () => {
        storage.setQuantity(productId, nextQuantity);
      }, { action, productId });
      return;
    }

    if (action === "remove") {
      recordMutation("商品已從購物車移除；可使用「復原上一步」恢復。", () => {
        storage.remove(productId);
      }, { selector: "#empty-continue-shopping" });
    }
  }

  itemsContainer.addEventListener("click", handleCartAction);
  document.querySelector("#undo-cart")?.addEventListener("click", () => {
    restoreFrom(undoStack, redoStack, "復原");
  });
  document.querySelector("#undo-empty-cart")?.addEventListener("click", () => {
    restoreFrom(undoStack, redoStack, "復原");
  });
  document.querySelector("#redo-cart")?.addEventListener("click", () => {
    restoreFrom(redoStack, undoStack, "重做");
  });
  document.querySelector("#redo-empty-cart")?.addEventListener("click", () => {
    restoreFrom(redoStack, undoStack, "重做");
  });
  document.querySelector("#clear-cart")?.addEventListener("click", () => {
    let items;
    try {
      items = storage.getItems();
    } catch (error) {
      reportError(error);
      return;
    }
    if (items.length === 0 || !window.confirm("確定要清空購物車中的所有商品嗎？")) return;
    recordMutation("購物車已清空；可使用「復原上一步」恢復。", () => {
      storage.clear();
    }, { selector: "#empty-continue-shopping" });
  });
  document.querySelector("#reset-cart-data")?.addEventListener("click", () => {
    if (!window.confirm("這會移除目前瀏覽器中無法讀取的購物車資料，確定要重設嗎？")) return;
    try {
      storage.clear();
      undoStack.length = 0;
      redoStack.length = 0;
      status.textContent = "購物車資料已重設。";
      render();
    } catch (error) {
      reportError(error);
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === storage.storageKey) {
      undoStack.length = 0;
      redoStack.length = 0;
      status.textContent = "購物車已在其他分頁更新，操作歷史已重設。";
      render();
    }
  });
  window.addEventListener("turtlecartchange", () => render());

  render();
})();
