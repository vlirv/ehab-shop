// MODULE S1 · Owner: Musab
// Connect store filters and pagination to catalogue requests and render the product cards.
// Declare grid to find the matching HTML element.
const grid = one("#grid"),
  // Update form with the value from this expression.
  form = one("#options"),
  // Update hero with the value from this expression.
  hero = one("#hero");
// Initialize page to hold a value used below.
let page = 1,
  // Update category with the value from this expression.
  category = "",
  // Update savedOnly with the value from this expression.
  savedOnly = params.has("saved");
// Update form.elements.search.value with the value from this expression.
form.elements.search.value = params.get("search") || "";
// Connect this browser event to the function that handles it.
one("#filters").onclick = () => {
  // Update form.hidden with the value from this expression.
  form.hidden = !form.hidden;
  // Run the following action only when this condition is true.
  if (!form.hidden) form.elements.search.focus();
// Close the current block, list, or call.
};
// Declare intro to find the matching HTML element.
const intro = one("#intro");
// Run the following action only when this condition is true.
if (!sessionStorage.getItem("intro") && !reduced.matches) {
  // Read or change a value stored for this browser tab.
  sessionStorage.setItem("intro", "1");
  // Declare mark to find the matching HTML element.
  const mark = one("b", intro);
  // Update the selected element’s child nodes.
  mark.replaceChildren(
    // Continue the current expression, supplying this part to the surrounding statement.
    ...[..."Ehab Shop"].map((letter, i) => {
      // Declare char to hold a value used below.
      const char = el("span", "", letter);
      // Call move with the supplied arguments.
      move(char, [{ translate: "0 100%" }, { translate: "0 0" }], 550, i * 38);
      // Exit this function and pass any result back to its caller.
      return char;
    // Close the current block, list, or call.
    }),
  // Close the current block, list, or call.
  );
  // Update intro.className with the value from this expression.
  intro.className = "show";
  // Connect this browser event to the function that handles it.
  intro.onanimationend = (e) => {
    // Run the following action only when this condition is true.
    if (e.target === intro) intro.remove();
  // Close the current block, list, or call.
  };
// Close the current block or expression and continue the statement.
} else intro.remove();
// Define featureSlider so this behavior can be called by name.
function featureSlider(list) {
  // Declare featured to hold a value used below.
  const featured = list.slice(0, 3);
  // Initialize index to hold a value used below.
  let index = 0;
  // Define show so this behavior can be called by name.
  function show() {
    // Declare p to hold a value used below.
    const p = featured[index];
    // Update hero.dataset.slide with the value from this expression.
    hero.dataset.slide = index;
    // Continue the current expression, supplying this part to the surrounding statement.
    const [first, second] = /WH-1000XM5/i.test(p.name)
      // Continue the current expression, supplying this part to the surrounding statement.
      ? ["Sound in", "focus"]
      // Continue the current expression, supplying this part to the surrounding statement.
      : /watch/i.test(p.name)
        // Continue the current expression, supplying this part to the surrounding statement.
        ? ["Time in", "motion"]
        // Continue the current expression, supplying this part to the surrounding statement.
        : /controller/i.test(p.name)
          // Continue the current expression, supplying this part to the surrounding statement.
          ? ["Take", "control"]
          // Continue the current expression, supplying this part to the surrounding statement.
          : ["Tech in", "focus"];
    // Declare art to hold a value used below.
    const art = el(
      // Continue the current expression, supplying this part to the surrounding statement.
      "div",
      // Continue the current expression, supplying this part to the surrounding statement.
      "art",
      // Call el with the supplied arguments.
      el("div", "disc"),
      // Call el with the supplied arguments.
      el("div", "orbit"),
      // Call picture with the supplied arguments.
      picture(p),
    // Close the current block, list, or call.
    );
    // Call one with the supplied arguments.
    one("img", art).loading = "eager";
    // Call one with the supplied arguments.
    one("img", art).fetchPriority = "high";
    // Declare title to hold a value used below.
    const title = el(
      // Continue the current expression, supplying this part to the surrounding statement.
      "h1",
      // Continue the current expression, supplying this part to the surrounding statement.
      "",
      // Call el with the supplied arguments.
      el("span", "", el("b", "", first)),
      // Call el with the supplied arguments.
      el("span", "", el("b", "", second, el("em", "", "."))),
    // Close the current block, list, or call.
    );
    // Declare copy to hold a value used below.
    const copy = el(
      // Continue the current expression, supplying this part to the surrounding statement.
      "div",
      // Continue the current expression, supplying this part to the surrounding statement.
      "copy",
      // Call el with the supplied arguments.
      el("small", "eyebrow", "Featured  /  " + (p.category?.name || "Tech")),
      // Continue the current expression, supplying this part to the surrounding statement.
      title,
      // Call el with the supplied arguments.
      el("p", "", p.name),
      // Call el with the supplied arguments.
      el(
        // Continue the current expression, supplying this part to the surrounding statement.
        "div",
        // Continue the current expression, supplying this part to the surrounding statement.
        "cta",
        // Call link with the supplied arguments.
        link("Shop now", productLink(p), "btn magnetic"),
        // Call price with the supplied arguments.
        price(p),
      // Close the current block, list, or call.
      ),
    // Close the current block, list, or call.
    );
    // Update the selected element’s child nodes.
    one("#feature").replaceChildren(copy, art);
    // Declare arrow to hold a value used below.
    const arrow = el("span");
    // Call paint with the supplied arguments.
    paint(arrow, "next");
    // Update the selected element’s child nodes.
    one(".magnetic").append(arrow);
    // Update the selected element’s child nodes.
    one("#position").replaceChildren(
      // Continue the current expression, supplying this part to the surrounding statement.
      "0" + (index + 1),
      // Call ...featured.map with the supplied arguments.
      ...featured.map((x, i) =>
        // Call button with the supplied arguments.
        button(
          // Continue the current expression, supplying this part to the surrounding statement.
          "",
          // Continue the current expression, supplying this part to the surrounding statement.
          () => {
            // Update index with the value from this expression.
            index = i;
            // Call show with the supplied arguments.
            show();
          // Close the current block, list, or call.
          },
          // Update i with the value from this expression.
          i === index ? "current" : "",
        // Close the current block, list, or call.
        ),
      // Close the current block, list, or call.
      ),
      // Continue the current expression, supplying this part to the surrounding statement.
      "0" + featured.length,
    // Close the current block, list, or call.
    );
    // Call all with the supplied arguments.
    all("#position button").forEach((b, i) =>
      // Call b.setAttribute with the supplied arguments.
      b.setAttribute("aria-label", "Show " + featured[i].name),
    // Close the current block, list, or call.
    );
  // Close the current block, list, or call.
  }
  // Define step so this behavior can be called by name.
  function step(delta) {
    // Update index with the value from this expression.
    index = (index + delta + featured.length) % featured.length;
    // Call show with the supplied arguments.
    show();
  // Close the current block, list, or call.
  }
  // Connect this browser event to the function that handles it.
  one(".next").onclick = () => step(1);
  // Connect this browser event to the function that handles it.
  one(".prev").onclick = () => step(-1);
  // Connect this browser event to the function that handles it.
  hero.onkeydown = (e) => {
    // Run the following action only when this condition is true.
    if (e.key === "ArrowLeft") step(-1);
    // Run the following action only when this condition is true.
    if (e.key === "ArrowRight") step(1);
  // Close the current block, list, or call.
  };
  // Initialize start to hold a value used below.
  let start;
  // Connect this browser event to the function that handles it.
  hero.ontouchstart = (e) => (start = e.touches[0].clientX);
  // Connect this browser event to the function that handles it.
  hero.ontouchend = (e) => {
    // Declare dx to hold a value used below.
    const dx = e.changedTouches[0].clientX - start;
    // Run the following action only when this condition is true.
    if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
  // Close the current block, list, or call.
  };
  // Call show with the supplied arguments.
  show();
  // Declare p to hold a value used below.
  const p = featured[0];
  // Declare story to find the matching HTML element.
  const story = one("#story");
  // Continue the current expression, supplying this part to the surrounding statement.
  const [intro, ...parts] = specs(p);
  // Run the following action only when this condition is true.
  if (!parts.length) return;
  // Update story.hidden with the value from this expression.
  story.hidden = false;
  // Declare photo to hold a value used below.
  const photo = picture(p);
  // Declare text to hold a value used below.
  const text = el("div", "chapters", el("h2", "", p.name), intro);
  // Repeat the following logic for each matching item or iteration.
  for (const part of parts.slice(0, 4)) {
    // Declare chapter to hold a value used below.
    const chapter = el(
      // Continue the current expression, supplying this part to the surrounding statement.
      "article",
      // Continue the current expression, supplying this part to the surrounding statement.
      "",
      // Read or update the visible text on the selected element.
      el("h3", "", one("summary", part).textContent),
      // Call one with the supplied arguments.
      one("p", part),
    // Close the current block, list, or call.
    );
    // Update the selected element’s child nodes.
    text.append(chapter);
    // Call reveal with the supplied arguments.
    reveal(chapter);
  // Close the current block, list, or call.
  }
  // Update the selected element’s child nodes.
  text.append(link("View product", productLink(p), "btn"));
  // Update the selected element’s child nodes.
  story.append(el("div", "sticky", photo), text);
// Close the current block, list, or call.
}
// Define card so this behavior can be called by name.
function card(p) {
  // Declare image to hold a value used below.
  const image = picture(p);
  // Declare open to hold a value used below.
  const open = link(image, productLink(p), "image");
  // Declare view to hold a value used below.
  const view = button("Quick view", () => previewProduct(p, image), "view");
  // Declare art to hold a value used below.
  const art = el("div", "media", open, favorite(p), view);
  // Declare tile to hold a value used below.
  const tile = el(
    // Continue the current expression, supplying this part to the surrounding statement.
    "article",
    // Continue the current expression, supplying this part to the surrounding statement.
    "tile",
    // Continue the current expression, supplying this part to the surrounding statement.
    art,
    // Call el with the supplied arguments.
    el("small", "", p.category?.name || "Tech"),
    // Call link with the supplied arguments.
    link(p.name, productLink(p), "name"),
    // Call price with the supplied arguments.
    price(p),
    // Call addButton with the supplied arguments.
    addButton(p),
  // Close the current block, list, or call.
  );
  // Update tile.dataset.id with the value from this expression.
  tile.dataset.id = p.id;
  // Exit this function and pass any result back to its caller.
  return tile;
// Close the current block, list, or call.
}
// Call loadPage with the supplied arguments.
loadPage(async () => {
  // Continue the current expression, supplying this part to the surrounding statement.
  const [products, groups] = await Promise.all([
    // Call catalogue with the supplied arguments.
    catalogue(),
    // Call api with the supplied arguments.
    api("/categories").catch(() => {
      // Call notify with the supplied arguments.
      notify("Some categories may be missing. Reload to try again.");
      // Exit this function and pass any result back to its caller.
      return [];
    // Close the current block, list, or call.
    }),
  // Close the current block, list, or call.
  ]);
  // Run the following action only when this condition is true.
  if (params.has("search") || savedOnly) one("#catalog").scrollIntoView();
  // Update hero.hidden with the value from this expression.
  hero.hidden = !products.length;
  // Prefer showcase models when available, retaining the API order for newest.
  // Declare models to hold a value used below.
  const models = [
    // Continue the current expression, supplying this part to the surrounding statement.
    /WH-1000XM5/i,
    // Continue the current expression, supplying this part to the surrounding statement.
    /apple watch/i,
    // Continue the current expression, supplying this part to the surrounding statement.
    /dualsense/i,
    // Continue the current expression, supplying this part to the surrounding statement.
    /macbook/i,
    // Continue the current expression, supplying this part to the surrounding statement.
    /iphone/i,
  // Close the current block, list, or call.
  ];
  // Declare picks to hold a value used below.
  const picks = models
    // Call .map with the supplied arguments.
    .map((re) => products.find((p) => re.test(p.name)))
    // Call .filter with the supplied arguments.
    .filter(Boolean);
  // Declare featured to hold a value used below.
  const featured = [...new Set([...picks, ...products])];
  // Run the following action only when this condition is true.
  if (featured.length) featureSlider(featured);
  // Declare categories to hold a value used below.
  const categories = [
    // Continue the current expression, supplying this part to the surrounding statement.
    ...new Set([
      // Call ...groups.map with the supplied arguments.
      ...groups.map((group) => group.name),
      // Call ...products.map with the supplied arguments.
      ...products.map((p) => p.category?.name).filter(Boolean),
    // Close the current block, list, or call.
    ]),
  // Close the current block, list, or call.
  ];
  // Declare strip to find the matching HTML element.
  const strip = one("#choices");
  // Repeat the following logic for each matching item or iteration.
  for (const name of ["", ...categories]) {
    // Declare b to hold a value used below.
    const b = button(name || "All products", () => {
      // Update category with the value from this expression.
      category = name;
      // Call resetPage with the supplied arguments.
      resetPage();
    // Close the current block, list, or call.
    });
    // Update b.dataset.category with the value from this expression.
    b.dataset.category = name;
    // Update the selected element’s child nodes.
    strip.append(b);
  // Close the current block, list, or call.
  }
  // Declare fields to hold a value used below.
  const fields = form.elements;
  // Define resetPage so this behavior can be called by name.
  function resetPage() {
    // Update page with the value from this expression.
    page = 1;
    // Declare url to hold a value used below.
    const url = new URL(location.href);
    // Call url.searchParams.delete with the supplied arguments.
    url.searchParams.delete("saved");
    // Call url.searchParams.delete with the supplied arguments.
    url.searchParams.delete("search");
    // Run the following action only when this condition is true.
    if (savedOnly) url.searchParams.set("saved", "1");
    // Run the following action only when this condition is true.
    if (fields.search.value)
      // Call url.searchParams.set with the supplied arguments.
      url.searchParams.set("search", fields.search.value);
    // Run the following action only when this condition is true.
    if (location.protocol !== "file:") history.replaceState(null, "", url);
    // Call render with the supplied arguments.
    render();
  // Close the current block, list, or call.
  }
  // Define render so this behavior can be called by name.
  function render() {
    // Declare term to hold a value used below.
    const term = fields.search.value.trim().toLowerCase();
    // Initialize list to hold a value used below.
    let list = (fields.sort.value ? products : featured).filter(
      // Continue the current expression, supplying this part to the surrounding statement.
      (p) =>
        // Continue the current expression, supplying this part to the surrounding statement.
        (!savedOnly || saved.has(p.id)) &&
        // Continue the current expression, supplying this part to the surrounding statement.
        (!category || category === p.category?.name) &&
        // Call p.name.toLowerCase with the supplied arguments.
        p.name.toLowerCase().includes(term) &&
        // Continue the current expression, supplying this part to the surrounding statement.
        p.price >= Number(fields.min.value) &&
        // Continue the current expression, supplying this part to the surrounding statement.
        (!fields.max.value || p.price <= Number(fields.max.value)),
    // Close the current block, list, or call.
    );
    // Run the following action only when this condition is true.
    if (fields.sort.value === "low") list.sort((a, b) => a.price - b.price);
    // Run the following action only when this condition is true.
    if (fields.sort.value === "high") list.sort((a, b) => b.price - a.price);
    // Run the following action only when this condition is true.
    if (fields.sort.value === "name")
      // Call list.sort with the supplied arguments.
      list.sort((a, b) => a.name.localeCompare(b.name));
    // Declare chips to find the matching HTML element.
    const chips = one("#chips");
    // Update the selected element’s child nodes.
    chips.replaceChildren();
    // Run the following action only when this condition is true.
    if (savedOnly)
      // Update the selected element’s child nodes.
      chips.append(
        // Call button with the supplied arguments.
        button("Saved ×", () => {
          // Update savedOnly with the value from this expression.
          savedOnly = false;
          // Call resetPage with the supplied arguments.
          resetPage();
        // Close the current block, list, or call.
        }),
      // Close the current block, list, or call.
      );
    // Repeat the following logic for each matching item or iteration.
    for (const f of [fields.search, fields.min, fields.max, fields.sort]) {
      // Run the following action only when this condition is true.
      if (f.value)
        // Update the selected element’s child nodes.
        chips.append(
          // Call button with the supplied arguments.
          button(
            // Continue the current expression, supplying this part to the surrounding statement.
            (f.name === "sort"
              // Read or update the visible text on the selected element.
              ? f.selectedOptions[0].textContent
              // Continue the current expression, supplying this part to the surrounding statement.
              : f.name + " " + f.value) + " ×",
            // Continue the current expression, supplying this part to the surrounding statement.
            () => {
              // Update f.value with the value from this expression.
              f.value = "";
              // Call resetPage with the supplied arguments.
              resetPage();
            // Close the current block, list, or call.
            },
          // Close the current block, list, or call.
          ),
        // Close the current block, list, or call.
        );
    // Close the current block, list, or call.
    }
    // Call all with the supplied arguments.
    all("#choices button").forEach((b) =>
      // Call b.setAttribute with the supplied arguments.
      b.setAttribute("aria-pressed", b.dataset.category === category),
    // Close the current block, list, or call.
    );
    // Read or update the visible text on the selected element.
    one("sup").textContent = list.length;
    // Declare last to hold a value used below.
    const last = Math.max(1, Math.ceil(list.length / 12));
    // Update page with the value from this expression.
    page = Math.min(last, page);
    // Declare update to hold a value used below.
    const update = () => {
      // Update the selected element’s child nodes.
      grid.replaceChildren(...list.slice((page - 1) * 12, page * 12).map(card));
      // Run the following action only when this condition is true.
      if (!list.length)
        // Update the selected element’s child nodes.
        grid.append(
          // Call el with the supplied arguments.
          el("p", "", "No products found."),
          // Call button with the supplied arguments.
          button("Clear filters", () => form.reset()),
        // Close the current block, list, or call.
        );
      // Call hearts with the supplied arguments.
      hearts();
      // Call all with the supplied arguments.
      all(".tile").forEach((node, i) => {
        // Update node.style.viewTransitionName with the value from this expression.
        node.style.viewTransitionName = "product-" + node.dataset.id;
        // Call reveal with the supplied arguments.
        reveal(node, i);
      // Close the current block, list, or call.
      });
    // Close the current block, list, or call.
    };
    // View transitions use each product ID to move surviving cards into their new slots.
    // Run the following action only when this condition is true.
    if (grid.children.length) transition(update);
    // Handle the alternative when the preceding condition is false.
    else update();
    // Declare pager to find the matching HTML element.
    const pager = one("#pages");
    // Update the selected element’s child nodes.
    pager.replaceChildren();
    // Define go so this behavior can be called by name.
    function go(delta) {
      // Continue the current expression, supplying this part to the surrounding statement.
      page += delta;
      // Call render with the supplied arguments.
      render();
      // Call one with the supplied arguments.
      one("#catalog").scrollIntoView();
    // Close the current block, list, or call.
    }
    // Run the following action only when this condition is true.
    if (last > 1) {
      // Declare prev to hold a value used below.
      const prev = button("Previous", () => go(-1)),
        // Update next with the value from this expression.
        next = button("Next", () => go(1));
      // Update prev.disabled with the value from this expression.
      prev.disabled = page === 1;
      // Update next.disabled with the value from this expression.
      next.disabled = page === last;
      // Update the selected element’s child nodes.
      pager.append(prev, "Page " + page + " of " + last, next);
    // Close the current block, list, or call.
    }
  // Close the current block, list, or call.
  }
  // Initialize timer to hold a value used below.
  let timer;
  // Connect this browser event to the function that handles it.
  form.oninput = () => {
    // Call clearTimeout with the supplied arguments.
    clearTimeout(timer);
    // Update timer with the value from this expression.
    timer = setTimeout(resetPage, 220);
  // Close the current block, list, or call.
  };
  // Connect this browser event to the function that handles it.
  form.onsubmit = (e) => {
    // Prevent the browser’s default action so this handler can take over.
    e.preventDefault();
    // Call resetPage with the supplied arguments.
    resetPage();
  // Close the current block, list, or call.
  };
  // Connect this browser event to the function that handles it.
  form.onreset = () => {
    // Update category with the value from this expression.
    category = "";
    // Update savedOnly with the value from this expression.
    savedOnly = false;
    // Call setTimeout with the supplied arguments.
    setTimeout(resetPage);
  // Close the current block, list, or call.
  };
  // Connect this browser event to the function that handles it.
  document.addEventListener("savedchange", () => {
    // Run the following action only when this condition is true.
    if (savedOnly) render();
  // Close the current block, list, or call.
  });
  // Call render with the supplied arguments.
  render();
  // Run the following action only when this condition is true.
  if (location.hash === "#story") one("#story").scrollIntoView();
// Close the current block, list, or call.
});
