(() => {
  "use strict";

  const storageKey = "turtle-food-cart-v1";
  const maximumQuantity = 99;

  function validateItems(items) {
    if (!Array.isArray(items)) {
      throw new Error("購物車資料格式錯誤，預期為商品清單。");
    }

    return items.map((item) => {
      if (!item || typeof item.productId !== "string" || !item.productId.trim()
          || !Number.isInteger(item.quantity) || item.quantity < 1
          || item.quantity > maximumQuantity) {
        throw new Error("購物車含有無效商品資料，請檢查儲存內容。");
      }
      return { productId: item.productId, quantity: item.quantity };
    });
  }

  function read() {
    let raw;
    try {
      raw = window.localStorage.getItem(storageKey);
    } catch (error) {
      throw new Error(`無法讀取瀏覽器儲存空間：${error.message}`);
    }
    if (raw === null) return [];

    try {
      return validateItems(JSON.parse(raw));
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error("購物車儲存資料無法解析，請清除損毀的購物車資料後再試。");
      }
      throw error;
    }
  }

  function save(items) {
    const validatedItems = validateItems(items);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(validatedItems));
    } catch (error) {
      throw new Error(`無法儲存購物車：${error.message}`);
    }
    window.dispatchEvent(new CustomEvent("turtlecartchange", {
      detail: { items: validatedItems.map((item) => ({ ...item })) }
    }));
    return validatedItems;
  }

  function addMany(entries) {
    if (!Array.isArray(entries) || entries.length === 0) {
      throw new Error("沒有可加入購物車的商品。");
    }
    const additions = entries.map((entry) => {
      if (!entry || typeof entry.productId !== "string" || !entry.productId.trim()
          || !Number.isInteger(entry.quantity) || entry.quantity < 1
          || entry.quantity > maximumQuantity) {
        throw new Error("加入購物車的商品資料無效。");
      }
      return { productId: entry.productId, quantity: entry.quantity };
    });

    const nextItems = read();
    additions.forEach((addition) => {
      const existing = nextItems.find((item) => item.productId === addition.productId);
      if (existing) {
        existing.quantity += addition.quantity;
        if (existing.quantity > maximumQuantity) {
          throw new Error(`「${addition.productId}」的購物車數量上限為 ${maximumQuantity} 件。`);
        }
      } else {
        nextItems.push(addition);
      }
    });
    return save(nextItems);
  }

  function setQuantity(productId, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maximumQuantity) {
      throw new Error(`商品數量須介於 1 至 ${maximumQuantity} 件。`);
    }
    const items = read();
    const item = items.find((entry) => entry.productId === productId);
    if (!item) throw new Error("找不到要更新的購物車商品。");
    item.quantity = quantity;
    return save(items);
  }

  function remove(productId) {
    const items = read();
    if (!items.some((item) => item.productId === productId)) {
      throw new Error("找不到要移除的購物車商品。");
    }
    return save(items.filter((item) => item.productId !== productId));
  }

  window.TurtleCartStorage = Object.freeze({
    storageKey,
    maximumQuantity,
    getItems: read,
    addMany,
    setQuantity,
    remove,
    replace: save,
    clear() {
      return save([]);
    }
  });
})();
