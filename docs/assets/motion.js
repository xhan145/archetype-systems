"use strict";
(() => {
  if (typeof window.matchMedia !== "function") return;
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const running = new Set();
  let observer = null;
  let updates = null;
  const art = document.querySelector(".system-figure[data-art-playing]");
  const replay = document.getElementById("replay-motion");
  const easing = "cubic-bezier(.2,.7,.2,1)";
  function play(element, frames, options) {
    if (preference.matches || typeof element.animate !== "function") return;
    const animation = element.animate(frames, options);
    running.add(animation);
    const clear = () => running.delete(animation);
    animation.addEventListener("finish", clear, { once: true });
    animation.addEventListener("cancel", clear, { once: true });
  }
  function stop() {
    if (observer) { observer.disconnect(); observer = null; }
    if (updates) { updates.disconnect(); updates = null; }
    for (const animation of running) animation.cancel();
    running.clear();
  }
  function configure() {
    stop();
    if (replay) replay.hidden = preference.matches;
    if (preference.matches) return;
    if (typeof IntersectionObserver === "function") {
      const targets = document.querySelectorAll(".block > .section-heading, .block.split > div, .solution, .project, .process-grid > article, .market-board, .demo-controls, .dashboard, .calculator, .assessment-panel");
      const seen = new WeakSet();
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting || seen.has(entry.target)) continue;
          const element = entry.target;
          seen.add(element);
          if (observer) observer.unobserve(element);
          if (element.contains(document.activeElement)) continue;
          // Animate from a visible state, never hide content while waiting for script.
          const siblings = element.parentElement ? Array.from(element.parentElement.children) : [];
          const stagger = Math.min(Math.max(siblings.indexOf(element), 0), 3) * 65;
          play(element, [{ opacity: .65, transform: "translateY(13px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 520, delay: stagger, easing, fill: "none" });
        }
      }, { threshold: 0.08 });
      for (const element of targets) observer.observe(element);
    }
    if (typeof MutationObserver === "function") {
      const metrics = document.querySelectorAll(".metrics strong, .calc-results output, #inquiry-title, #assessment-result");
      const values = new WeakMap();
      updates = new MutationObserver(records => {
        const changed = new Set();
        for (const record of records) {
          const node = record.target.nodeType === 1 ? record.target : record.target.parentElement;
          if (!node) continue;
          const element = node.closest(".metrics strong, .calc-results output, #inquiry-title, #assessment-result");
          if (element && values.has(element) && values.get(element) !== element.textContent) {
            values.set(element, element.textContent);
            changed.add(element);
          }
        }
        for (const element of changed) {
          if (typeof element.getAnimations === "function") for (const animation of element.getAnimations()) if (running.has(animation)) animation.cancel();
          play(element, [{ opacity: .62, transform: "translateY(3px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 280, easing });
        }
      });
      for (const element of metrics) {
        values.set(element, element.textContent);
        updates.observe(element, { childList: true, characterData: true, subtree: true });
      }
    }
  }
  if (replay && art) replay.addEventListener("click", () => {
    if (preference.matches) return;
    art.removeAttribute("data-art-playing");
    void art.getBoundingClientRect();
    art.setAttribute("data-art-playing", "true");
  });
  configure();
  if (typeof preference.addEventListener === "function") preference.addEventListener("change", configure);
  else if (typeof preference.addListener === "function") preference.addListener(configure);
})();
