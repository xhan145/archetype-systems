"use strict";
(() => {
  const ids = ["sales", "attributed", "ads", "costs"];
  const outputs = ["contribution", "margin", "acos", "tacos", "room"];
  const get = id => document.getElementById(id);
  const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const percent = (n, d) => d > 0 ? (n / d * 100).toFixed(1) + "%" : "N/A";
  function update() {
    const inputs = ids.map(get);
    if (inputs.some(input => input.value === "" || !input.validity.valid || !Number.isFinite(input.valueAsNumber))) {
      outputs.forEach(id => { get(id).textContent = "—"; });
      return;
    }
    const [sales, attributed, ads, costs] = inputs.map(input => input.valueAsNumber);
    const contribution = sales - ads - costs;
    get("contribution").textContent = currency.format(contribution);
    get("margin").textContent = percent(contribution, sales);
    get("acos").textContent = percent(ads, attributed);
    get("tacos").textContent = percent(ads, sales);
    get("room").textContent = percent(Math.max(0, sales - costs), sales);
  }
  ids.forEach(id => get(id).addEventListener("input", update));
  update();
})();
