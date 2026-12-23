const filters = document.querySelectorAll("[data-filter]");
const products = document.querySelectorAll("[data-blend]");
const count = document.querySelector("#filter-count");

filters.forEach((button) => {
  button.addEventListener("click", () => {
    const blend = button.dataset.filter;
    filters.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    let shown = 0;
    products.forEach((product) => {
      product.hidden = blend !== "all" && blend !== product.dataset.blend;
      if (!product.hidden) shown += 1;
    });
    if(count) count.textContent = shown === 1 ? "Showing 1 blend." : "Showing " + shown + " blends.";
  });
});

const planner = document.querySelector("#trade-planner");
const summary = document.querySelector("#trade-result");
let summaryText = "";
if (planner && summary) {
  planner.addEventListener("submit", (event) => {
    event.preventDefault();
    const blend = planner.elements.blend.value;
    const pack = planner.elements.format.value;
    const quantity = planner.elements.units.valueAsNumber;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9999) return;
    const cans = pack === "four-pack cartons" ? quantity * 4 : quantity;
    summaryText = "Vesperwold sample plan: " + blend + "\n" + quantity + " " + pack + " / " + cans + (cans === 1 ? " can total." : " cans total.") + "\nPortfolio demonstration. Nothing was sent or ordered.";
    summary.querySelector("p").textContent = quantity + " " + pack + " of " + blend + " would use " + cans + (cans === 1 ? " can." : " cans.");
    summary.hidden = false;
  });
  planner.addEventListener("input", () => {
    summary.hidden = true;
    summaryText = "";
  });
  summary.querySelector("button").addEventListener("click", () => {
    if (!summaryText) return;
    const url = URL.createObjectURL(new Blob([summaryText], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "vesperwold-sample-plan.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
