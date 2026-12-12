(() => {
  "use strict";

  const pageEffects = window.TurtlePageEffects;
  if (pageEffects) {
    pageEffects.initReadingProgress();
    pageEffects.revealCards("[data-scroll-reveal]");
  }

  function initChapterNavigation() {
    const navigation = document.querySelector(".chapter-nav");
    const header = document.querySelector(".site-header");
    if (!navigation || !header) return;

    const links = Array.from(navigation.querySelectorAll('a[href^="#"]'));
    const sections = links
      .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
      .filter((section) => section instanceof HTMLElement);
    if (!links.length || !sections.length) return;

    function setActiveSection(section) {
      links.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${section.id}`;
        if (isActive) {
          link.setAttribute("aria-current", "location");
          link.classList.add("is-active");
        } else {
          link.removeAttribute("aria-current");
          link.classList.remove("is-active");
        }
      });
    }

    function updateActiveSection() {
      const marker = window.scrollY + header.offsetHeight + navigation.offsetHeight + 24;
      let activeSection = sections[0];
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top + window.scrollY <= marker) activeSection = section;
      });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        activeSection = sections[sections.length - 1];
      }
      setActiveSection(activeSection);
    }

    links.forEach((link) => {
      link.addEventListener("click", () => {
        const target = document.getElementById(link.getAttribute("href").slice(1));
        if (target) setActiveSection(target);
      });
    });

    if (pageEffects) pageEffects.onScroll(updateActiveSection);
    else {
      let frameRequested = false;
      window.addEventListener("scroll", () => {
        if (frameRequested) return;
        frameRequested = true;
        window.requestAnimationFrame(() => {
          frameRequested = false;
          updateActiveSection();
        });
      }, { passive: true });
    }
  }

  function initFeedingLesson() {
    const widget = document.querySelector("#feeding-lesson-widget");
    if (!widget) return;

    const panels = Array.from(widget.querySelectorAll(".lesson-panel"));
    const previousButton = widget.querySelector("#feeding-previous");
    const nextButton = widget.querySelector("#feeding-next");
    const completeButton = widget.querySelector("#feeding-complete-button");
    const restartButton = widget.querySelector("#feeding-restart");
    const stepCount = widget.querySelector("#feeding-step-count");
    const progress = widget.querySelector("#feeding-progress");
    const progressFill = progress?.querySelector("span");
    const completionMessage = widget.querySelector("#feeding-complete");
    const liveStatus = widget.querySelector("#feeding-live-status");

    if (!panels.length || !previousButton || !nextButton || !completeButton
        || !restartButton || !stepCount || !progress || !progressFill
        || !completionMessage || !liveStatus) return;

    let activeStep = 0;
    let completed = false;

    function updateLesson(announce) {
      panels.forEach((panel, index) => {
        panel.hidden = index !== activeStep;
      });
      const stepNumber = activeStep + 1;
      stepCount.textContent = `第 ${stepNumber} 步，共 ${panels.length} 步`;
      progress.setAttribute("aria-valuenow", String(stepNumber));
      progressFill.style.transform = `scaleX(${stepNumber / panels.length})`;
      previousButton.disabled = activeStep === 0;
      nextButton.hidden = activeStep === panels.length - 1;
      completeButton.hidden = activeStep !== panels.length - 1 || completed;
      restartButton.hidden = !completed;
      completionMessage.hidden = !completed;
      if (announce) liveStatus.textContent = completed
        ? "教學完成。恭喜完成餵食教學！"
        : `目前是第 ${stepNumber} 步，共 ${panels.length} 步。`;
      if (announce) {
        const focusTarget = completed ? restartButton : panels[activeStep].querySelector("h3");
        if (focusTarget) {
          focusTarget.setAttribute("tabindex", "-1");
          focusTarget.focus();
        }
      }
    }

    previousButton.addEventListener("click", () => {
      if (activeStep === 0) return;
      activeStep = Math.max(0, activeStep - 1);
      completed = false;
      updateLesson(true);
    });

    nextButton.addEventListener("click", () => {
      if (activeStep >= panels.length - 1 || completed) return;
      activeStep = Math.min(panels.length - 1, activeStep + 1);
      updateLesson(true);
    });

    completeButton.addEventListener("click", () => {
      if (activeStep !== panels.length - 1 || completed) return;
      completed = true;
      updateLesson(true);
    });

    restartButton.addEventListener("click", () => {
      activeStep = 0;
      completed = false;
      updateLesson(true);
    });

    updateLesson(false);
  }

  function initFaqAccordion() {
    const faq = document.querySelector("#faq-list");
    if (!faq) return;

    faq.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const question = event.target.closest(".faq-question");
      if (!question || !faq.contains(question)) return;

      const answerId = question.getAttribute("aria-controls");
      const answer = answerId ? document.getElementById(answerId) : null;
      if (!answer) return;

      const shouldExpand = question.getAttribute("aria-expanded") !== "true";
      faq.querySelectorAll(".faq-question[aria-expanded='true']").forEach((openQuestion) => {
        const openAnswerId = openQuestion.getAttribute("aria-controls");
        const openAnswer = openAnswerId ? document.getElementById(openAnswerId) : null;
        openQuestion.setAttribute("aria-expanded", "false");
        if (openAnswer) openAnswer.hidden = true;
      });

      if (shouldExpand) {
        question.setAttribute("aria-expanded", "true");
        answer.hidden = false;
      }
      if (pageEffects) pageEffects.refresh();
    });
  }

  initChapterNavigation();
  initFeedingLesson();
  initFaqAccordion();
})();
