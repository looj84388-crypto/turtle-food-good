(() => {
  "use strict";

  const categories = [
    { id: "juvenile", name: "幼龜配方" },
    { id: "adult", name: "成龜日常" },
    { id: "veggie", name: "蔬果配方" },
    { id: "supplement", name: "營養補給" }
  ];

  const sharedProductImage = "images/AF%C2%AE%20Schildkr%C3%B6ten%20Futter%20Erwachsene%2C%205L%20Schwimmende%20Pellets%205mm%2C%2028%25%20Protein%20f%C3%BCr%20Starken%20Panzer%2C%20Sauberes%20Wasser%20Ohne%20Geruch%2C%20Wasserschildkr%C3%B6ten%20Futter.jfif";

  const products = [
    {
      id: "juvenile-growth",
      name: "幼龜成長配方飼料",
      categoryId: "juvenile",
      growthStage: "juvenile",
      budgetNeed: "juvenile-growth",
      speciesApplicability: "not-specified",
      description: "為成長中的日常補給設計",
      detail: "以幼龜成長階段為靈感的日常配方示意，選購與餵食前請依龜龜種類、年齡及正式商品標示確認適用方式。",
      price: 280,
      badge: "成長日常",
      image: sharedProductImage,
      imageAlt: "AF® 水龜浮水飼料包裝照片，四項商品共用圖片",
      features: ["以幼龜日常需求為設計方向（示意）", "商品配方及餵食方式待正式資訊確認", "請依龜龜實際狀況與專業建議調整"],
      specifications: [{ label: "適用分類", value: "幼龜配方（示意）" }, { label: "包裝規格", value: "待正式商品資訊確認" }, { label: "商品價格", value: "示意價格，非實際售價" }]
    },
    {
      id: "adult-balance",
      name: "成龜均衡營養飼料",
      categoryId: "adult",
      growthStage: "adult",
      budgetNeed: "adult-daily",
      speciesApplicability: "not-specified",
      description: "陪伴成龜的每日均衡選擇",
      detail: "以成龜日常飲食為主題的商品展示資料，營養成分、建議餵食量與適用龜種，請以正式包裝標示及專業建議為準。",
      price: 320,
      badge: "日常推薦",
      image: sharedProductImage,
      imageAlt: "AF® 水龜浮水飼料包裝照片，四項商品共用圖片",
      features: ["以成龜日常飲食為設計方向（示意）", "配方內容與營養標示待正式資訊確認", "餵食份量請依龜龜種類及狀況調整"],
      specifications: [{ label: "適用分類", value: "成龜日常（示意）" }, { label: "包裝規格", value: "待正式商品資訊確認" }, { label: "商品價格", value: "示意價格，非實際售價" }]
    },
    {
      id: "veggie-fiber",
      name: "高纖蔬果營養飼料",
      categoryId: "veggie",
      growthStage: "not-specified",
      budgetNeed: "plant-based",
      speciesApplicability: "not-specified",
      description: "蔬果靈感的多元日常搭配",
      detail: "以蔬果配方概念呈現的商品示意。實際原料、營養成分與適用對象，請依正式標示確認，並按照龜龜個別飲食需求安排。",
      price: 300,
      badge: "蔬果配方",
      image: sharedProductImage,
      imageAlt: "AF® 水龜浮水飼料包裝照片，四項商品共用圖片",
      features: ["以蔬果搭配概念呈現（示意）", "實際原料及成分待正式商品資訊確認", "請依龜龜種類及飲食需求選擇"],
      specifications: [{ label: "適用分類", value: "蔬果配方（示意）" }, { label: "包裝規格", value: "待正式商品資訊確認" }, { label: "商品價格", value: "示意價格，非實際售價" }]
    },
    {
      id: "daily-nutrients",
      name: "綜合營養補充飼料",
      categoryId: "supplement",
      growthStage: "not-specified",
      budgetNeed: "supplement",
      speciesApplicability: "not-specified",
      description: "豐富日常餐食的營養提案",
      detail: "綜合營養補充品項的商品展示示意，並非獸醫或營養建議。請先確認產品適用性與正式標示，再依照專業建議使用。",
      price: 350,
      badge: "營養補給",
      image: sharedProductImage,
      imageAlt: "AF® 水龜浮水飼料包裝照片，四項商品共用圖片",
      features: ["作為日常營養補給的選購提案（示意）", "產品成分與使用方式待正式資訊確認", "有照護疑問時請先諮詢爬蟲獸醫"],
      specifications: [{ label: "適用分類", value: "營養補給（示意）" }, { label: "包裝規格", value: "待正式商品資訊確認" }, { label: "商品價格", value: "示意價格，非實際售價" }]
    }
  ];

  function copyProduct(product) {
    if (!product) return null;
    return {
      ...product,
      features: [...product.features],
      specifications: product.specifications.map((specification) => ({ ...specification }))
    };
  }

  window.TurtleFoodCatalog = Object.freeze({
    getCategories() {
      return categories.map((category) => ({ ...category }));
    },
    getAll() {
      return products.map(copyProduct);
    },
    getById(id) {
      return copyProduct(products.find((product) => product.id === id));
    }
  });
})();
