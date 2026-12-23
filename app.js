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


// Keep the links useful without JavaScript; enhance them into a manual tasting sequence.
const tasting = document.querySelector("[data-tasting]");
if (tasting) {
  const tablist = tasting.querySelector("[data-tabs]");
  const tabs = Array.from(tablist.querySelectorAll("[data-chapter-link]"));
  const panels = new Map(
    Array.from(tasting.querySelectorAll("[data-panel]"), (panel) => [panel.dataset.panel, panel])
  );

  function selectChapter(index, focus = false) {
    const selected = tabs[index];
    tasting.dataset.chapter = selected.dataset.chapterLink;
    tabs.forEach((tab, tabIndex) => {
      const key = tab.dataset.chapterLink;
      const panel = panels.get(key);
      const active = tabIndex === index;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panel.inert = !active;
      panel.tabIndex = active ? 0 : -1;
      if (active) panel.removeAttribute("aria-hidden");
      else panel.setAttribute("aria-hidden", "true");
    });
    if (focus) selected.focus();
  }

  tablist.setAttribute("role", "tablist");
  tablist.setAttribute("aria-label", "Choose a sparkling tea blend");
  tabs.forEach((tab, index) => {
    const panel = panels.get(tab.dataset.chapterLink);
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", (event) => {
      if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      selectChapter(index, true);
    });
    tab.addEventListener("keydown", (event) => {
      const next = {
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
        " ": index
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectChapter(next, true);
    });
  });
  selectChapter(0);
}



// Add one restrained change of focus as each scene enters the reader's view.
if (typeof IntersectionObserver === "function" && typeof matchMedia === "function") {
  const calmMotion = matchMedia("(prefers-reduced-motion: reduce)");
  if (!calmMotion.matches) {
    const shots = Array.from(document.querySelectorAll("main > section, .project-guide-body > section"));
    const visibleArea = document.documentElement.clientHeight || window.innerHeight;
    const firstLook = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.dataset.shot = "clear";
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.03, rootMargin: "0px 0px -3% 0px" });
    shots.forEach((shot) => {
      if (shot.getBoundingClientRect().top < visibleArea) return;
      shot.dataset.shot = "verge";
      firstLook.observe(shot);
    });
    const stopMotion = (event) => {
      if (!event.matches) return;
      firstLook.disconnect();
      shots.forEach((shot) => { delete shot.dataset.shot; });
    };
    if (typeof calmMotion.addEventListener === "function") calmMotion.addEventListener("change", stopMotion);
  }
}

