// MODULE A2 · Owner: Suhayib
if (requireAdmin()) {
  const search = one("main input");
  const rows = one("tbody");
  let timer;
  async function list(page = 1) {
    const result = await api(
      "/products?" + new URLSearchParams({ page, search: search.value.trim() }),
    );
    if (!result.data.length && page > 1) return list(page - 1);
    rows.replaceChildren();
    for (const p of result.data) {
      const edit = link("Edit", "product-form.html?id=" + p.id);
      const remove = action(
        "Delete",
        () => {
          if (confirm("Delete " + p.name + "?"))
            runTask(async () => {
              await api("/products/" + p.id, { method: "DELETE" });
              await list(page);
              return "Product deleted.";
            });
        },
        "danger",
      );
      addRow(rows, [
        picture(p),
        p.name,
        p.category?.name || "—",
        money(p.price),
        el("span", p.stock < 5 ? "error" : "", p.stock < 5 ? p.stock + " (low)" : p.stock),
        el("div", "buttons", edit, remove),
      ]);
    }
    const prev = action("Previous", () => runTask(() => list(page - 1)));
    const next = action("Next", () => runTask(() => list(page + 1)));
    prev.disabled = page === 1;
    next.disabled = page >= result.last_page;
    one("#pager").replaceChildren(
      prev,
      "Page " + page + " of " + result.last_page,
      next,
    );
    if (!result.data.length) return "No products found.";
  }
  search.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(
      () =>
        runTask(async () => {
          await list();
          if (!rows.rows.length) return "No products found.";
        }),
      350,
    );
  };
  runTask(async () => {
    await list();
    if (!rows.rows.length) return "No products found.";
    if (location.search === "?saved") return "Product saved.";
  });
}
