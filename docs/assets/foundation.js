"use strict";
(() => {
  const byId = (id) => document.getElementById(id);
  const samples = {
    irrigation: { category: "Service / repair", title: "Sprinkler repair request", body: "A customer needs help with a sprinkler that has stopped working.", draft: "Thanks for reaching out. We received your repair request. Please tell us which part of your irrigation system is affected so we can review next steps." },
    rental: { category: "Rental / availability", title: "Equipment availability request", body: "A customer asks whether a kayak is available next Saturday.", draft: "Thanks for your inquiry. We will check equipment availability and follow up. This message does not confirm a reservation." },
    contractor: { category: "Sales / estimate", title: "Estimate request", body: "A customer wants an estimate for replacing a damaged fence.", draft: "Thanks for your estimate request. We received it and will review the project details before arranging next steps." }
  };
  const scenario = byId("scenario"), sample = byId("sample"), capture = byId("capture"), approve = byId("approve"), reset = byId("reset"), draft = byId("draft");
  let state = "empty";
  function metrics() {
    byId("count").textContent = state === "empty" ? "0" : "1";
    byId("pending").textContent = state === "review" ? "1" : "0";
    byId("resolved").textContent = state === "resolved" ? "1" : "0";
    capture.disabled = state !== "empty";
    approve.disabled = state !== "review" || !draft.value.trim();
    reset.disabled = false;
    draft.disabled = state !== "review";
    scenario.disabled = state !== "empty";
  }
  scenario.addEventListener("change", () => { sample.textContent = samples[scenario.value].body; });
  capture.addEventListener("click", () => {
    if (state !== "empty") return;
    const data = samples[scenario.value];
    byId("category").textContent = data.category;
    byId("inquiry-title").textContent = data.title;
    byId("inquiry-body").textContent = data.body;
    draft.value = data.draft;
    state = "review";
    byId("demo-status").textContent = "Sample categorized. Review or edit the draft before resolving.";
    metrics();
    draft.focus();
  });
  draft.addEventListener("input", metrics);
  approve.addEventListener("click", () => {
    if (state !== "review" || !draft.value.trim()) return;
    state = "resolved";
    byId("demo-status").textContent = "Sample resolved locally. No message was sent.";
    metrics();
    reset.focus();
  });
  reset.addEventListener("click", () => {
    state = "empty";
    draft.value = "";
    byId("category").textContent = "No inquiry yet";
    byId("inquiry-title").textContent = "Ready to capture";
    byId("inquiry-body").textContent = "Select a sample to begin.";
    byId("demo-status").textContent = "Nothing has been sent. This is a fictional workflow.";
    metrics();
    scenario.focus();
  });
  metrics();
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const numericIds = ["hours", "rate", "reduction", "build", "monthly"];
  function calculate() {
    const inputs = numericIds.map(byId);
    if (inputs.some((el) => el.value === "" || !el.validity.valid || !Number.isFinite(el.valueAsNumber))) {
      for (const id of ["net", "recovered", "payback", "year", "gross"]) byId(id).textContent = "—";
      return;
    }
    const [hours, rate, reduction, build, monthly] = inputs.map((el) => el.valueAsNumber);
    const recovered = hours * 52 / 12 * reduction / 100;
    const gross = recovered * rate;
    const net = gross - monthly;
    byId("recovered").textContent = recovered.toFixed(1);
    byId("gross").textContent = money.format(gross);
    byId("net").textContent = money.format(net);
    byId("year").textContent = money.format(net * 12 - build);
    byId("payback").textContent = net <= 0 ? "No payback" : (build / net).toFixed(1) + " months";
  }
  for (const id of numericIds) byId(id).addEventListener("input", calculate);
  calculate();
  const recommendations = {
    inquiries: ["Inquiry management", "Map the current intake channels, response responsibilities and follow-up process. Test a review-first workflow."],
    web: ["Website modernization", "Check mobile usability, accessibility, navigation and inquiry paths before scoping updates."],
    booking: ["Booking workflow", "Identify the existing scheduling tools, availability rules and approval steps. Verify integration support."],
    admin: ["Administrative automation", "Document one repeatable task, its inputs and outputs, and where human review remains necessary."],
    tools: ["Internal business tool", "Map current spreadsheets and systems, define data ownership and prototype one shared view."]
  };
  const assess = byId("assess");
  assess.disabled = false;
  assess.addEventListener("click", () => {
    const rec = recommendations[byId("problem").value];
    byId("assessment-result").textContent = "Suggested starting point: " + rec[0] + "\nBusiness: " + byId("industry").value + "\nWeekly effort: " + byId("effort").value + "\n" + rec[1] + "\nThis is a local planning summary, not a submitted request or quote.";
  });
})();
