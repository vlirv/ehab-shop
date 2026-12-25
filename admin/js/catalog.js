async function catalog(inventory) {
  const [items, groups] = await Promise.all([products(), categories()]);
  const chosen = new Set();
  const fields = () => [
    ["", "All categories"],
    ["none", "Uncategorized"],
    ...groups.map((c) => [c.id, c.name]),
  ];
  const category = select("Category", fields(), query.get("category") || "");
  const search = input("Search name or ID", "search");
  const stock = select(
    "Stock",
    [
      ["", "All stock"],
      ["available", "In stock"],
      ["low", "Low stock"],
      ["out", "Out of stock"],
    ],
    query.get("stock") || "",
  );
  const sort = select("Sort", [
    ["-created_at", "Newest"],
    ["created_at", "Oldest"],
    ["name", "Name A–Z"],
    ["-name", "Name Z–A"],
    ["price", "Lowest price"],
    ["-price", "Highest price"],
    ["stock", "Lowest stock"],
    ["-stock", "Highest stock"],
  ]);
  const min = input("Min price", "number"),
    max = input("Max price", "number");
  const toggler = btn("Grid", () => {
    grid = !grid;
    toggler.textContent = grid ? "Table" : "Grid";
    refresh();
  });
  const tools = div(
    "filters",
    search,
    category,
    stock,
    sort,
    min,
    max,
    toggler,
  );
  const output = div(""),
    bulk = div("actions");
  let grid = false,
    filtered = [];
  const summary = div("metrics");
  function totals() {
    if (!inventory) return;
    const data = [
      ["Products", items.length],
      ["Total units", sum(items, (p) => p.stock)],
      ["In stock", items.filter((p) => p.stock >= 5).length],
      ["Low stock", items.filter((p) => p.stock > 0 && p.stock < 5).length],
      ["Out of stock", items.filter((p) => p.stock === 0).length],
      ["Selling value", money(sum(items, (p) => p.price * p.stock))],
    ];
    summary.replaceChildren(
      ...data.map(([k, v]) => div("metric", note(k), el("strong", "", v))),
    );
  }
  const selected = () => items.filter((p) => chosen.has(p.id));
  function selection() {
    bulk.replaceChildren(
      note(filtered.length + " products · " + chosen.size + " selected"),
      btn("Select results", () => {
        filtered.forEach((p) => chosen.add(p.id));
        refresh();
      }),
    );
    if (chosen.size)
      bulk.append(
        btn("Clear selection", () => {
          chosen.clear();
          refresh();
        }),
        btn("Adjust stock", adjust),
        btn("Export selected", () => productCSV(selected())),
      );
  }
  async function update(p, patch) {
    // A one-field patch prevents a price edit from overwriting stock or description.
    const response = await api("/products/" + p.id, {
      method: "PUT",
      body: patch,
    });
    Object.assign(p, patch, response?.id ? response : {});
    p.category = groups.find((g) => g.id === p.category_id) ?? null;
  }
  function adjust() {
    const group = selected();
    const mode = select("Operation", [
      "Set quantity",
      "Increase by",
      "Decrease by",
    ]);
    const amount = input("Units", "number");
    amount.required = true;
    const form = el(
      "form",
      "stack",
      labeled("Operation", mode),
      labeled("Units", amount),
      el("button", "", "Apply to " + group.length + " products"),
    );
    modal("Adjust inventory", form);
    form.onsubmit = (e) => {
      e.preventDefault();
      const targets = group.map((p) =>
        mode.selectedIndex === 0
          ? +amount.value
          : +p.stock +
            (mode.selectedIndex === 1 ? 1 : -1) * Number(amount.value),
      );
      if (targets.some((v) => !Number.isSafeInteger(v) || v < 0))
        return notify("Choose a valid amount. Stock cannot be negative.", true);
      if (
        !confirm(
          mode.value +
            " " +
            amount.value +
            " for " +
            group.length +
            " products?",
        )
      )
        return;
      runTask(async () => {
        const failed = [];
        for (const [i, p] of group.entries()) {
          try {
            await update(p, { stock: targets[i] });
            chosen.delete(p.id);
          } catch (e) {
            failed.push(p.name + " — " + e.message);
          }
        }
        drawer.close();
        refresh();
        if (failed.length)
          modal(
            "Updated " + (group.length - failed.length) + " of " + group.length,
            ...failed.map((s) => note(s)),
          );
        else return "Stock updated.";
      });
    };
  }
  function editor(p, key, caption) {
    const wrap = div("cell");
    const edit = btn(
      caption,
      () => {
        const field =
          key === "category_id"
            ? select(
                "Category",
                [["", "Uncategorized"], ...groups.map((c) => [c.id, c.name])],
                p.category_id ?? "",
              )
            : input(key, key === "name" ? "text" : "number", p[key]);
        field.required = key !== "category_id";
        if (key === "price") field.step = ".01";
        const cancel = () => {
          wrap.replaceChildren(edit);
          edit.focus();
        };
        const form = el(
          "form",
          "inline",
          field,
          el("button", "", "Save"),
          btn("Cancel", cancel),
        );
        wrap.replaceChildren(form);
        field.focus();
        field.select?.();
        form.onkeydown = (e) => {
          if (e.key === "Escape") cancel();
        };
        form.onsubmit = (e) => {
          e.preventDefault();
          const v =
            key === "name"
              ? field.value.trim()
              : field.value === ""
                ? null
                : Number(field.value);
          if (v === "") return notify("Name cannot be blank.", true);
          if (v === p[key]) return cancel();
          runTask(async () => {
            try {
              await update(p, { [key]: v });
            } catch (error) {
              cancel();
              throw error;
            }
            refresh();
            return "Product updated.";
          });
        };
      },
      "editable",
    );
    edit.title = "Edit " + key.replace("_id", "");
    wrap.append(edit);
    return wrap;
  }
  function row(p) {
    const check = input("Select " + p.name, "checkbox");
    check.checked = chosen.has(p.id);
    check.onchange = () => {
      if (check.checked) chosen.add(p.id);
      else chosen.delete(p.id);
      selection();
    };
    const remove = btn(
      "Delete",
      () => {
        if (confirm("Delete " + p.name + " permanently?"))
          runTask(async () => {
            await api("/products/" + p.id, { method: "DELETE" });
            items.splice(items.indexOf(p), 1);
            chosen.delete(p.id);
            cache.delete("/admin/stats");
            refresh();
            return "Product deleted.";
          });
      },
      "danger",
    );
    const menu = btn("Manage", () =>
      modal(
        p.name,
        picture(p),
        note(
          "Created " +
            formatDate(p.created_at) +
            " · Updated " +
            formatDate(p.updated_at),
        ),
        div(
          "actions",
          link("Full edit", editURL(p), "btn"),
          link("Duplicate", "product-form.html?copy=" + p.id, "btn soft"),
          link("View product", "../shop/product.html?id=" + p.id, "btn soft"),
          remove,
        ),
      ),
    );
    const stockEdit = editor(p, "stock", String(p.stock));
    if (inventory)
      for (const delta of [-1, 1]) {
        const b = btn(delta > 0 ? "+" : "−", () =>
          runTask(async () => {
            await update(p, { stock: Number(p.stock) + delta });
            refresh();
            return "Inventory updated.";
          }),
        );
        b.disabled = delta < 0 && !Number(p.stock);
        b.setAttribute(
          "aria-label",
          delta > 0 ? "Increase stock" : "Decrease stock",
        );
        stockEdit.append(b);
      }
    return [
      check,
      picture(p),
      div("stack", editor(p, "name", p.name), note("#" + p.id)),
      editor(p, "category_id", p.category?.name || "Uncategorized"),
      editor(p, "price", money(p.price)),
      stockEdit,
      stockBadge(p),
      div(
        "stack",
        formatDate(p.created_at),
        note("Updated " + formatDate(p.updated_at)),
      ),
      div("actions", link("Edit", editURL(p)), menu),
    ];
  }
  const render = pager(output, (list) =>
    grid && list.length
      ? div(
          "cards",
          ...list.map((p) =>
            el(
              "article",
              "panel stack",
              ...row(p).map((value, i) =>
                [3, 4, 5].includes(i)
                  ? div("line", ["Category", "Price", "Stock"][i - 3], value)
                  : value,
              ),
            ),
          ),
        )
      : table(
          [
            "",
            "Image",
            "Product",
            "Category",
            "Price",
            "Stock",
            "Status",
            "Created",
            "Actions",
          ],
          list.map(row),
        ),
  );
  function refresh(reset = false) {
    filtered = items.filter(
      (p) =>
        includes(search.value, p.name, p.id) &&
        (!category.value ||
          category.value === String(p.category_id ?? "none")) &&
        (!stock.value || stockType(p) === stock.value) &&
        (!min.value || p.price >= +min.value) &&
        (!max.value || p.price <= +max.value),
    );
    const key = sort.value.replace("-", "");
    filtered.sort(
      (a, b) =>
        (sort.value.startsWith("-") ? -1 : 1) *
        String(a[key]).localeCompare(String(b[key]), "en", { numeric: true }),
    );
    if (["price", "stock"].includes(key))
      filtered.sort(
        (a, b) => (sort.value.startsWith("-") ? -1 : 1) * (a[key] - b[key]),
      );
    totals();
    selection();
    render(filtered, reset);
  }
  tools.oninput = () => refresh(true);
  tools.append(
    btn("Reset", () => {
      search.value = min.value = max.value = category.value = stock.value = "";
      sort.selectedIndex = 0;
      refresh(true);
    }),
  );
  actions.append(
    btn("Export CSV", () => productCSV(filtered)),
    startTaskLink("Add product", "product-form.html"),
  );
  main.replaceChildren(
    ...(inventory ? [summary] : []),
    div(
      "panel stack",
      tools,
      note(
        "Click a name, category, price or stock value to edit it. Enter saves and Escape cancels.",
      ),
      bulk,
      output,
    ),
  );
  refresh();
}
