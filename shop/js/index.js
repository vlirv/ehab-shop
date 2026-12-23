// MODULE S1 · Owner: Musab
const grid = one("#grid"),
  form = one("#options"),
  hero = one("#hero");
let page = 1,
  category = "",
  savedOnly = params.has("saved");
form.elements.search.value = params.get("search") || "";
one("#filters").onclick = () => {
  form.hidden = !form.hidden;
  if (!form.hidden) form.elements.search.focus();
};
const intro = one("#intro");
if (!sessionStorage.getItem("intro") && !reduced.matches) {
  sessionStorage.setItem("intro", "1");
  const mark = one("b", intro);
  mark.replaceChildren(
    ...[..."Ehab Shop"].map((letter, i) => {
      const char = el("span", "", letter);
      move(char, [{ translate: "0 100%" }, { translate: "0 0" }], 550, i * 38);
      return char;
    }),
  );
  intro.className = "show";
  intro.onanimationend = (e) => {
    if (e.target === intro) intro.remove();
  };
} else intro.remove();
function featureSlider(list) {
  const featured = list.slice(0, 3);
  let index = 0;
  function show() {
    const p = featured[index];
    hero.dataset.slide = index;
    const [first, second] = /WH-1000XM5/i.test(p.name)
      ? ["Sound in", "focus"]
      : /watch/i.test(p.name)
        ? ["Time in", "motion"]
        : /controller/i.test(p.name)
          ? ["Take", "control"]
          : ["Tech in", "focus"];
    const art = el(
      "div",
      "art",
      el("div", "disc"),
      el("div", "orbit"),
      picture(p),
    );
    one("img", art).loading = "eager";
    one("img", art).fetchPriority = "high";
    const title = el(
      "h1",
      "",
      el("span", "", el("b", "", first)),
      el("span", "", el("b", "", second, el("em", "", "."))),
    );
    const copy = el(
      "div",
      "copy",
      el("small", "eyebrow", "Featured  /  " + (p.category?.name || "Tech")),
      title,
      el("p", "", p.name),
      el(
        "div",
        "cta",
        link("Shop now", productLink(p), "btn magnetic"),
        price(p),
      ),
    );
    one("#feature").replaceChildren(copy, art);
    const arrow = el("span");
    paint(arrow, "next");
    one(".magnetic").append(arrow);
    one("#position").replaceChildren(
      "0" + (index + 1),
      ...featured.map((x, i) =>
        button(
          "",
          () => {
            index = i;
            show();
          },
          i === index ? "current" : "",
        ),
      ),
      "0" + featured.length,
    );
    all("#position button").forEach((b, i) =>
      b.setAttribute("aria-label", "Show " + featured[i].name),
    );
  }
  function step(delta) {
    index = (index + delta + featured.length) % featured.length;
    show();
  }
  one(".next").onclick = () => step(1);
  one(".prev").onclick = () => step(-1);
  hero.onkeydown = (e) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };
  let start;
  hero.ontouchstart = (e) => (start = e.touches[0].clientX);
  hero.ontouchend = (e) => {
    const dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
  };
  show();
  const p = featured[0];
  const story = one("#story");
  const [intro, ...parts] = specs(p);
  if (!parts.length) return;
  story.hidden = false;
  const photo = picture(p);
  const text = el("div", "chapters", el("h2", "", p.name), intro);
  for (const part of parts.slice(0, 4)) {
    const chapter = el(
      "article",
      "",
      el("h3", "", one("summary", part).textContent),
      one("p", part),
    );
    text.append(chapter);
    reveal(chapter);
  }
  text.append(link("View product", productLink(p), "btn"));
  story.append(el("div", "sticky", photo), text);
}
function card(p) {
  const image = picture(p);
  const open = link(image, productLink(p), "image");
  const view = button("Quick view", () => previewProduct(p, image), "view");
  const art = el("div", "media", open, favorite(p), view);
  const tile = el(
    "article",
    "tile",
    art,
    el("small", "", p.category?.name || "Tech"),
    link(p.name, productLink(p), "name"),
    price(p),
    addButton(p),
  );
  tile.dataset.id = p.id;
  return tile;
}
loadPage(async () => {
  const [products, groups] = await Promise.all([
    catalogue(),
    api("/categories").catch(() => {
      notify("Some categories may be missing. Reload to try again.");
      return [];
    }),
  ]);
  if (params.has("search") || savedOnly) one("#catalog").scrollIntoView();
  hero.hidden = !products.length;
  // Prefer showcase models when available, retaining the API order for newest.
  const models = [
    /WH-1000XM5/i,
    /apple watch/i,
    /dualsense/i,
    /macbook/i,
    /iphone/i,
  ];
  const picks = models
    .map((re) => products.find((p) => re.test(p.name)))
    .filter(Boolean);
  const featured = [...new Set([...picks, ...products])];
  if (featured.length) featureSlider(featured);
  const categories = [
    ...new Set([
      ...groups.map((group) => group.name),
      ...products.map((p) => p.category?.name).filter(Boolean),
    ]),
  ];
  const strip = one("#choices");
  for (const name of ["", ...categories]) {
    const b = button(name || "All products", () => {
      category = name;
      resetPage();
    });
    b.dataset.category = name;
    strip.append(b);
  }
  const fields = form.elements;
  function resetPage() {
    page = 1;
    const url = new URL(location.href);
    url.searchParams.delete("saved");
    url.searchParams.delete("search");
    if (savedOnly) url.searchParams.set("saved", "1");
    if (fields.search.value)
      url.searchParams.set("search", fields.search.value);
    if (location.protocol !== "file:") history.replaceState(null, "", url);
    render();
  }
  function render() {
    const term = fields.search.value.trim().toLowerCase();
    let list = (fields.sort.value ? products : featured).filter(
      (p) =>
        (!savedOnly || saved.has(p.id)) &&
        (!category || category === p.category?.name) &&
        p.name.toLowerCase().includes(term) &&
        p.price >= Number(fields.min.value) &&
        (!fields.max.value || p.price <= Number(fields.max.value)),
    );
    if (fields.sort.value === "low") list.sort((a, b) => a.price - b.price);
    if (fields.sort.value === "high") list.sort((a, b) => b.price - a.price);
    if (fields.sort.value === "name")
      list.sort((a, b) => a.name.localeCompare(b.name));
    const chips = one("#chips");
    chips.replaceChildren();
    if (savedOnly)
      chips.append(
        button("Saved ×", () => {
          savedOnly = false;
          resetPage();
        }),
      );
    for (const f of [fields.search, fields.min, fields.max, fields.sort]) {
      if (f.value)
        chips.append(
          button(
            (f.name === "sort"
              ? f.selectedOptions[0].textContent
              : f.name + " " + f.value) + " ×",
            () => {
              f.value = "";
              resetPage();
            },
          ),
        );
    }
    all("#choices button").forEach((b) =>
      b.setAttribute("aria-pressed", b.dataset.category === category),
    );
    one("sup").textContent = list.length;
    const last = Math.max(1, Math.ceil(list.length / 12));
    page = Math.min(last, page);
    const update = () => {
      grid.replaceChildren(...list.slice((page - 1) * 12, page * 12).map(card));
      if (!list.length)
        grid.append(
          el("p", "", "No products found."),
          button("Clear filters", () => form.reset()),
        );
      hearts();
      all(".tile").forEach((node, i) => {
        node.style.viewTransitionName = "product-" + node.dataset.id;
        reveal(node, i);
      });
    };
    // View transitions use each product ID to move surviving cards into their new slots.
    if (grid.children.length) transition(update);
    else update();
    const pager = one("#pages");
    pager.replaceChildren();
    function go(delta) {
      page += delta;
      render();
      one("#catalog").scrollIntoView();
    }
    if (last > 1) {
      const prev = button("Previous", () => go(-1)),
        next = button("Next", () => go(1));
      prev.disabled = page === 1;
      next.disabled = page === last;
      pager.append(prev, "Page " + page + " of " + last, next);
    }
  }
  let timer;
  form.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(resetPage, 220);
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    resetPage();
  };
  form.onreset = () => {
    category = "";
    savedOnly = false;
    setTimeout(resetPage);
  };
  document.addEventListener("savedchange", () => {
    if (savedOnly) render();
  });
  render();
  if (location.hash === "#story") one("#story").scrollIntoView();
});
