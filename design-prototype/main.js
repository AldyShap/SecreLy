const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");
const demoTabs = [...document.querySelectorAll("[data-demo-tab]")];
const demoPanels = [...document.querySelectorAll("[data-demo-panel]")];

function closeMenu({ restoreFocus = false } = {}) {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Открыть меню");
  navigation.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  if (restoreFocus) menuButton.focus();
}

menuButton?.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Открыть меню" : "Закрыть меню");
  navigation?.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

navigation?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => closeMenu());
});

function activateDemoTab(name, moveFocus = false) {
  demoTabs.forEach((tab) => {
    const isActive = tab.dataset.demoTab === name;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
    if (isActive && moveFocus) tab.focus();
  });

  demoPanels.forEach((panel) => {
    panel.hidden = panel.dataset.demoPanel !== name;
  });
}

demoTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateDemoTab(tab.dataset.demoTab));
  tab.addEventListener("keydown", (event) => {
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % demoTabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + demoTabs.length) % demoTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = demoTabs.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    activateDemoTab(demoTabs[nextIndex].dataset.demoTab, true);
  });
});

const countdownRoot = document.querySelector("#new-year-countdown");
const countdownGrid = countdownRoot?.querySelector(".countdown-grid");
const newYearMessage = countdownRoot?.querySelector(".countdown-celebration");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (countdownRoot && countdownGrid && newYearMessage) {
  const timeZone = "Asia/Almaty";
  const zoneFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const countdownValues = new Map(
    [...countdownGrid.querySelectorAll("[data-countdown-unit]")]
      .map((element) => [element.dataset.countdownUnit, element]),
  );

  function getZoneOffset(epochMilliseconds) {
    const instant = Math.floor(epochMilliseconds / 1000) * 1000;
    const parts = Object.fromEntries(
      zoneFormatter.formatToParts(new Date(instant))
        .filter((part) => part.type !== "literal")
        .map((part) => [part.type, Number(part.value)]),
    );
    const localClockAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    return localClockAsUtc - instant;
  }

  function zonedTimeToEpoch(year, month, day, hour, minute, second) {
    const wallClockAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);
    let guess = wallClockAsUtc;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const nextGuess = wallClockAsUtc - getZoneOffset(guess);
      if (nextGuess === guess) break;
      guess = nextGuess;
    }
    return guess;
  }

  const newYearEpoch = zonedTimeToEpoch(2027, 1, 1, 0, 0, 0);
  let countdownInterval = null;

  function setCountdownValue(unit, value) {
    const element = countdownValues.get(unit);
    const text = String(value).padStart(2, "0");
    if (!element || element.textContent === text) return;
    element.textContent = text;
    if (prefersReducedMotion.matches) return;
    element.classList.remove("is-ticking");
    void element.offsetWidth;
    element.classList.add("is-ticking");
  }

  function updateCountdown() {
    const remaining = newYearEpoch - Date.now();
    if (remaining <= 0) {
      countdownGrid.hidden = true;
      newYearMessage.hidden = false;
      window.clearInterval(countdownInterval);
      return;
    }

    const totalSeconds = Math.ceil(remaining / 1000);
    setCountdownValue("days", Math.floor(totalSeconds / 86400));
    setCountdownValue("hours", Math.floor((totalSeconds % 86400) / 3600));
    setCountdownValue("minutes", Math.floor((totalSeconds % 3600) / 60));
    setCountdownValue("seconds", totalSeconds % 60);
  }

  updateCountdown();
  if (!countdownGrid.hidden) countdownInterval = window.setInterval(updateCountdown, 1000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateCountdown();
  });
  window.addEventListener("pagehide", () => window.clearInterval(countdownInterval), { once: true });
}

if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
  const revealTargets = document.querySelectorAll(
    ".hero-copy, .hero-room-card, .section-heading, .feature-story, .capability-card, .how-intro, .step-item, .final-panel",
  );
  revealTargets.forEach((element) => element.classList.add("will-reveal"));
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
  revealTargets.forEach((element) => revealObserver.observe(element));
  window.addEventListener("pagehide", () => revealObserver.disconnect(), { once: true });
}

document.querySelectorAll("[data-select-demo]").forEach((link) => {
  link.addEventListener("click", () => activateDemoTab(link.dataset.selectDemo));
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) closeMenu();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") {
    closeMenu({ restoreFocus: true });
  }
});
