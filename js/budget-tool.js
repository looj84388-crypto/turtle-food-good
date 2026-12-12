(() => {
  "use strict";

  const catalog = window.TurtleFoodCatalog;
  const form = document.querySelector("#budget-form");
  const results = document.querySelector("#budget-results");
  const error = document.querySelector("#budget-error");

  if (!catalog || !form || !results || !error) {
    console.error("預算配對初始化失敗：缺少商品資料或必要表單元素。");
    return;
  }

  const products = catalog.getAll();
  const categoryNames = new Map(catalog.getCategories().map((category) => [category.id, category.name]));
  const budgetInput = document.querySelector("#budget-amount");
  const speciesInput = document.querySelector("#turtle-type");
  const stageInput = document.querySelector("#growth-stage");
  const needInput = document.querySelector("#product-need");
  const productList = document.querySelector("#budget-product-list");
  const resultNote = document.querySelector("#budget-result-note");
  const resultMessage = document.querySelector("#budget-result-message");
  const noMatch = document.querySelector("#budget-no-match");
  const totalCard = document.querySelector("#budget-total-card");
  const addButton = document.querySelector("#add-match-to-cart");
  const cartLink = document.querySelector("#go-to-cart");
  const maxBudget = 100000;
  const maxStartingQuantity = 3;
  const maxStartingUnits = 6;
  const currency = new Intl.NumberFormat("zh-TW");
  let activeBudget = 0;
  let matchedItems = [];

  function formatPrice(amount) {
    return `NT$ ${currency.format(amount)}`;
  }

  function formatSpecies(value) {
    const labels = {
      water: "水龜",
      "semi-aquatic": "半水棲龜",
      land: "陸龜",
      unknown: "尚未確定"
    };
    return labels[value] || "尚未選擇";
  }

  function isValidProduct(product) {
    return product && typeof product.id === "string"
      && Number.isSafeInteger(product.price) && product.price > 0
      && typeof product.categoryId === "string"
      && typeof product.growthStage === "string"
      && typeof product.budgetNeed === "string";
  }

  function filterProducts(stage, need) {
    return products.filter((product) => {
      if (!isValidProduct(product)) return false;
      const matchesStage = stage === "unknown" || product.growthStage === stage;
      const matchesNeed = need === "any" || product.budgetNeed === need;
      return matchesStage && matchesNeed;
    });
  }

  function findBestCombination(eligibleProducts, budget) {
    // Enumerate a bounded set (up to 3 of each item and 6 total); maximize spend under budget,
    // then prefer variety and fewer units. This avoids large-budget memory costs and runaway repeats.
    let best = null;
    const quantities = Array(eligibleProducts.length).fill(0);

    function consider(total, units) {
      if (units === 0) return;
      const distinct = quantities.filter((quantity) => quantity > 0).length;
      const candidate = {
        total,
        units,
        distinct,
        items: eligibleProducts
          .map((product, index) => ({ product, quantity: quantities[index] }))
          .filter((item) => item.quantity > 0)
      };
      if (!best || candidate.total > best.total
          || (candidate.total === best.total && candidate.distinct > best.distinct)
          || (candidate.total === best.total && candidate.distinct === best.distinct && candidate.units < best.units)) {
        best = candidate;
      }
    }

    function search(index, total, units) {
      if (index === eligibleProducts.length) {
        consider(total, units);
        return;
      }
      const product = eligibleProducts[index];
      const maxQuantity = Math.min(maxStartingQuantity, maxStartingUnits - units,
        Math.floor((budget - total) / product.price));
      for (let quantity = 0; quantity <= maxQuantity; quantity += 1) {
        quantities[index] = quantity;
        search(index + 1, total + product.price * quantity, units + quantity);
      }
      quantities[index] = 0;
    }

    search(0, 0, 0);
    return best;
  }

  function createQuantityButton(label, action, productId, disabled) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action === "increase" ? "+" : "−";
    button.setAttribute("aria-label", label);
    button.dataset.quantityAction = action;
    button.dataset.productId = productId;
    button.disabled = disabled;
    return button;
  }

  function createProductCard(item) {
    const { product, quantity } = item;
    const article = document.createElement("article");
    article.className = "budget-product-card";
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.imageAlt;

    const copy = document.createElement("div");
    copy.className = "budget-product-copy";
    const category = document.createElement("p");
    category.className = "budget-product-category";
    category.textContent = categoryNames.get(product.categoryId) || "商品";
    const title = document.createElement("h3");
    title.textContent = product.name;
    const description = document.createElement("p");
    description.textContent = `${formatPrice(product.price)}／件`;
    const controls = document.createElement("div");
    controls.className = "budget-product-controls";
    const quantityControl = document.createElement("div");
    quantityControl.className = "quantity-control";
    quantityControl.setAttribute("aria-label", `${product.name}推薦數量`);
    const output = document.createElement("output");
    output.textContent = String(quantity);
    output.setAttribute("aria-label", "推薦商品數量");
    quantityControl.append(
      createQuantityButton(`減少${product.name}推薦數量`, "decrease", product.id, quantity <= 1),
      output,
      createQuantityButton(`增加${product.name}推薦數量`, "increase", product.id, quantity >= 99)
    );
    const lineTotal = document.createElement("strong");
    lineTotal.className = "budget-line-total";
    lineTotal.textContent = formatPrice(product.price * quantity);
    controls.append(quantityControl, lineTotal);
    copy.append(category, title, description, controls);
    article.append(image, copy);
    return article;
  }

  function calculateTotals() {
    return matchedItems.reduce((totals, item) => ({
      quantity: totals.quantity + item.quantity,
      amount: totals.amount + item.product.price * item.quantity
    }), { quantity: 0, amount: 0 });
  }

  function updateRecommendation() {
    const totals = calculateTotals();
    const overBudget = totals.amount > activeBudget;
    productList.replaceChildren(...matchedItems.map(createProductCard));
    document.querySelector("#budget-total-quantity").textContent = `${totals.quantity} 件`;
    document.querySelector("#budget-total-price").textContent = formatPrice(totals.amount);
    document.querySelector("#budget-remaining").textContent = overBudget
      ? `超出 ${formatPrice(totals.amount - activeBudget)}`
      : formatPrice(activeBudget - totals.amount);
    totalCard.classList.toggle("is-over-budget", overBudget);
    addButton.disabled = overBudget || matchedItems.length === 0;
    addButton.textContent = "加入購物車";
    resultMessage.classList.toggle("is-error", overBudget);
    resultMessage.textContent = overBudget
      ? "目前組合超出預算，請減少商品數量後再加入購物車。"
      : `組合在預算內，尚餘 ${formatPrice(activeBudget - totals.amount)}。`;
    cartLink.hidden = true;
  }

  function showNoMatch() {
    matchedItems = [];
    productList.replaceChildren();
    totalCard.hidden = true;
    noMatch.hidden = false;
    addButton.disabled = true;
    cartLink.hidden = true;
    resultMessage.textContent = "";
    resultNote.textContent = `所選類型：${formatSpecies(speciesInput.value)}。商品資料未標示適用龜種；已依有標示的成長階段、商品需求分類及預算篩選，但目前沒有符合的品項。`;
  }

  function showMatches(combination) {
    matchedItems = combination.items.map(({ product, quantity }) => ({ product, quantity }));
    noMatch.hidden = true;
    totalCard.hidden = false;
    resultNote.textContent = `所選類型：${formatSpecies(speciesInput.value)}；配對依商品資料有標示的成長階段、需求分類及示意價格計算。目錄未提供龜種適用資料，請核對正式商品標示，勿將此結果視為物種相容性確認。`;
    updateRecommendation();
  }

  function clearValidation() {
    error.textContent = "";
    [budgetInput, speciesInput, stageInput, needInput].forEach((input) => {
      input.removeAttribute("aria-invalid");
    });
  }

  function showValidationError(message, input) {
    results.hidden = true;
    error.textContent = message;
    if (input) {
      input.setAttribute("aria-invalid", "true");
      input.focus();
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearValidation();
    results.hidden = true;

    const budget = budgetInput.valueAsNumber;
    if (!Number.isFinite(budget) || !Number.isInteger(budget) || budget <= 0) {
      showValidationError("請輸入大於 0 的新臺幣整數預算。", budgetInput);
      return;
    }
    if (budget > maxBudget) {
      showValidationError(`預算不可超過 NT$ ${currency.format(maxBudget)}。`, budgetInput);
      return;
    }
    if (!speciesInput.value) {
      showValidationError("請選擇烏龜類型，或選擇「尚未確定」。", speciesInput);
      return;
    }
    if (!stageInput.value) {
      showValidationError("請選擇成長階段，或選擇「尚未確定」。", stageInput);
      return;
    }
    if (!needInput.value) {
      showValidationError("請選擇一項商品需求。", needInput);
      return;
    }
    if (products.some((product) => !isValidProduct(product))) {
      showValidationError("商品資料缺少有效的價格或配對分類，請檢查商品目錄。");
      console.error("預算配對取消：商品目錄包含無效資料。");
      return;
    }

    activeBudget = budget;
    const eligibleProducts = filterProducts(stageInput.value, needInput.value);
    const combination = findBestCombination(eligibleProducts, budget);
    results.hidden = false;
    if (!combination) {
      showNoMatch();
    } else {
      showMatches(combination);
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    results.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  });

  document.querySelectorAll("[data-budget-preset]").forEach((button) => {
    button.addEventListener("click", () => {
      budgetInput.value = button.dataset.budgetPreset;
      budgetInput.removeAttribute("aria-invalid");
      error.textContent = "";
      budgetInput.focus();
    });
  });

  productList.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("[data-quantity-action]");
    if (!button || !productList.contains(button)) return;
    const item = matchedItems.find((entry) => entry.product.id === button.dataset.productId);
    if (!item) return;
    const adjustment = button.dataset.quantityAction === "increase" ? 1 : -1;
    item.quantity = Math.max(1, Math.min(99, item.quantity + adjustment));
    updateRecommendation();
    const refreshedButton = [...productList.querySelectorAll("[data-quantity-action]")]
      .find((element) => element.dataset.productId === item.product.id
        && element.dataset.quantityAction === button.dataset.quantityAction);
    refreshedButton?.focus();
  });

  addButton.addEventListener("click", () => {
    const totals = calculateTotals();
    if (totals.amount > activeBudget || matchedItems.length === 0) {
      updateRecommendation();
      return;
    }
    const cartStorage = window.TurtleCartStorage;
    if (!cartStorage) {
      resultMessage.classList.add("is-error");
      resultMessage.textContent = "購物車功能目前無法使用，請重新載入頁面後再試。";
      console.error("無法加入商品：缺少共用購物車儲存功能。");
      return;
    }
    try {
      cartStorage.addMany(matchedItems.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity
      })));
      resultMessage.classList.remove("is-error");
      resultMessage.textContent = "配對商品已加入購物車。";
      cartLink.hidden = false;
      addButton.textContent = "已加入購物車";
      addButton.disabled = true;
    } catch (storageError) {
      resultMessage.classList.add("is-error");
      resultMessage.textContent = storageError.message;
      console.error(storageError);
    }
  });

  document.querySelector("#restart-matching")?.addEventListener("click", () => {
    results.hidden = true;
    clearValidation();
    budgetInput.focus();
  });

  document.querySelector("#adjust-budget")?.addEventListener("click", () => {
    results.hidden = true;
    budgetInput.focus();
  });
})();
