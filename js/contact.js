(() => {
  "use strict";

  const form = document.querySelector("#contact-form");
  const faq = document.querySelector("#contact-faq-list");
  if (!form) return;

  const fields = {
    name: form.elements.namedItem("name"),
    email: form.elements.namedItem("email"),
    subject: form.elements.namedItem("subject"),
    type: form.elements.namedItem("type"),
    message: form.elements.namedItem("message"),
    privacy: form.elements.namedItem("privacy")
  };
  const errorIds = {
    name: "name-error",
    email: "email-error",
    subject: "subject-error",
    type: "type-error",
    message: "message-error",
    privacy: "privacy-error"
  };
  const touched = new Set();
  const submitButton = document.querySelector("#contact-submit");
  const resetButton = document.querySelector("#contact-reset");
  const status = document.querySelector("#contact-form-status");
  const success = document.querySelector("#contact-form-success");
  const messageCount = document.querySelector("#message-count");
  let hasValidated = false;

  if (Object.values(fields).some((field) => !field)
      || !submitButton || !resetButton || !status || !success || !messageCount) {
    console.error("聯絡表單初始化失敗：缺少必要欄位或狀態元件。");
    return;
  }

  function characterCount(value) {
    return Array.from(value).length;
  }

  function getError(name) {
    const field = fields[name];
    if (name === "name" && !field.value.trim()) return "請填寫姓名。";
    if (name === "email") {
      const email = field.value.trim();
      if (!email) return "請填寫電子郵件。";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return "請輸入有效的電子郵件格式。";
    }
    if (name === "subject") {
      const subject = field.value.trim();
      if (!subject) return "請填寫聯絡主旨。";
      if (characterCount(subject) > 100) return "聯絡主旨不可超過 100 字。";
    }
    if (name === "type" && !field.value) return "請選擇問題類型。";
    if (name === "message") {
      const length = characterCount(field.value.trim());
      if (length < 10) return "訊息內容至少需要 10 字。";
      if (length > 1000) return "訊息內容不可超過 1,000 字。";
    }
    if (name === "privacy" && !field.checked) return "送出前請先閱讀並勾選隱私權告知。";
    return "";
  }

  function validateField(name) {
    const field = fields[name];
    const errorElement = document.getElementById(errorIds[name]);
    const message = getError(name);
    field.setAttribute("aria-invalid", String(Boolean(message)));
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.hidden = !message;
    }
    return !message;
  }

  function clearSuccessOnEdit() {
    if (hasValidated) {
      hasValidated = false;
      success.hidden = true;
      submitButton.disabled = false;
      submitButton.textContent = "驗證並送出表單";
    }
    status.textContent = "";
    success.hidden = true;
  }

  Object.entries(fields).forEach(([name, field]) => {
    const eventName = name === "type" || name === "privacy" ? "change" : "input";
    field.addEventListener(eventName, () => {
      clearSuccessOnEdit();
      if (name === "message") {
        messageCount.textContent = `${characterCount(field.value)} / 1,000`;
      }
      if (touched.has(name)) validateField(name);
    });
    field.addEventListener("blur", () => {
      touched.add(name);
      validateField(name);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (hasValidated) return;
    status.textContent = "";
    success.hidden = true;
    const invalidFields = Object.keys(fields).filter((name) => {
      touched.add(name);
      return !validateField(name);
    });
    if (invalidFields.length > 0) {
      status.textContent = "請檢查標示的欄位並修正後再送出。";
      fields[invalidFields[0]].focus();
      return;
    }

    submitButton.disabled = true;
    hasValidated = true;
    status.textContent = "";
    success.hidden = false;
    submitButton.textContent = "已完成表單驗證";
  });

  resetButton.addEventListener("click", () => {
    if (!window.confirm("確定要清除目前填寫的表單內容嗎？")) return;
    form.reset();
    touched.clear();
    hasValidated = false;
    Object.keys(fields).forEach((name) => {
      fields[name].removeAttribute("aria-invalid");
      const errorElement = document.getElementById(errorIds[name]);
      if (errorElement) {
        errorElement.textContent = "";
        errorElement.hidden = true;
      }
    });
    messageCount.textContent = "0 / 1,000";
    status.textContent = "";
    success.hidden = true;
    submitButton.disabled = false;
    submitButton.textContent = "驗證並送出表單";
    fields.name.focus();
  });

  if (faq) {
    faq.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest(".contact-faq-question");
      if (!button || !faq.contains(button)) return;
      const panelId = button.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      const shouldExpand = button.getAttribute("aria-expanded") !== "true";
      faq.querySelectorAll(".contact-faq-question[aria-expanded='true']").forEach((openButton) => {
        const openPanel = document.getElementById(openButton.getAttribute("aria-controls"));
        openButton.setAttribute("aria-expanded", "false");
        if (openPanel) openPanel.hidden = true;
      });
      if (shouldExpand) {
        button.setAttribute("aria-expanded", "true");
        panel.hidden = false;
      }
    });
  }
})();
