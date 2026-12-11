"use strict";
(() => {
  const mode = document.getElementById("motion-mode");
  if (!mode) return;
  const preference = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  const running = new Set();
  let observer = null;
  let updates = null;
  const seen = new WeakSet();
  const metricSelector = ".metrics strong, .calc-results output, #inquiry-title, #assessment-result";
  const allowed = () => mode.value === "on" || (mode.value === "auto" && !preference.matches);
  function play(element, distance, duration, delay = 0) {
    if (!allowed() || typeof element.animate !== "function") return;
    const animation = element.animate([{ opacity: .75, transform: "translateY(" + distance + "px)" }, { opacity: 1, transform: "translateY(0)" }], { duration, delay, easing: "cubic-bezier(.2,.7,.2,1)" });
    running.add(animation);
    const clear = () => running.delete(animation);
    animation.addEventListener("finish", clear, { once: true });
    animation.addEventListener("cancel", clear, { once: true });
  }
  function configure() {
    document.body.dataset.motion = mode.value;
    if (observer) observer.disconnect();
    if (updates) updates.disconnect();
    for (const animation of running) animation.cancel();
    running.clear();
    if (!allowed()) return;
    if (typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
          if (!isIntersecting || seen.has(target)) continue;
          seen.add(target);
          observer.unobserve(target);
          if (!target.contains(document.activeElement)) play(target, 10, 480);
        }
      }, { threshold: .08 });
      document.querySelectorAll(".section-heading, .solution, .project, .process-grid > article, .market-board").forEach(element => { if (!seen.has(element)) observer.observe(element); });
    }
    if (typeof MutationObserver === "function") {
      const values = new WeakMap();
      updates = new MutationObserver(records => {
        const changed = new Set();
        for (const {target} of records) {
          const node = target.nodeType === 1 ? target : target.parentElement;
          const element = node && node.closest(metricSelector);
          if (element && values.has(element) && values.get(element) !== element.textContent) {
            values.set(element, element.textContent);
            changed.add(element);
          }
        }
        for (const element of changed) {
          if (typeof element.getAnimations === "function") for (const animation of element.getAnimations()) if (running.has(animation)) animation.cancel();
          play(element, 3, 240);
        }
      });
      document.querySelectorAll(metricSelector).forEach(element => { values.set(element, element.textContent); updates.observe(element, {childList:true,characterData:true,subtree:true}); });
    }
  }
  mode.addEventListener("change", configure);
  if (typeof preference.addEventListener === "function") preference.addEventListener("change", configure);
  else if (typeof preference.addListener === "function") preference.addListener(configure);
  configure();
})();
