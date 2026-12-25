// MODULE A3 · Owner: Mouen
if (requireAdmin())
  start(async () => {
    let groups = await categories();
    const name = input("Category name"),
      search = input("Search categories", "search"),
      sort = select("Sort", ["Name", "Most products", "Fewest products"]);
    const error = el("small", "error");
    error.id = "name-error";
    name.required = true;
    name.name = "name";
    const create = el(
      "form",
      "filters",
      labeled("New category", name),
      el("button", "", "Add category"),
      error,
    );
    const list = div("");
    async function mutate(method, id = "", field) {
      error.textContent = "";
      const value = field?.value.trim();
      if (field && !value) {
        error.textContent = "Enter a category name.";
        return;
      }
      await runTask(async () => {
        await api("/categories" + (id ? "/" + id : ""), {
          method,
          body: field ? { name: value } : undefined,
        });
        if (!id) name.value = "";
        try {
          groups = await api("/categories");
          cache.set("/categories", Promise.resolve(groups));
          render();
        } catch {
          list.replaceChildren(
            btn("Saved. Reload categories", () => location.reload()),
          );
          return;
        }
        return method === "DELETE" ? "Category deleted." : "Category saved.";
      });
    }
    create.onsubmit = (e) => {
      e.preventDefault();
      mutate("POST", "", name);
    };
    function render() {
      const filtered = groups.filter((c) =>
        includes(search.value, c.name, c.slug),
      );
      filtered.sort((a, b) =>
        sort.selectedIndex
          ? (sort.selectedIndex === 1 ? -1 : 1) *
            (a.products_count - b.products_count)
          : a.name.localeCompare(b.name),
      );
      list.replaceChildren(
        table(
          ["ID", "Category", "Slug", "Products", "Created", "Actions"],
          filtered.map((c) => {
            const title = div("", c.name);
            const controls = div("actions");
            const rename = btn("Rename", () => {
              const editor = input("New category name", "text", c.name);
              const form = el(
                "form",
                "inline",
                editor,
                el("button", "", "Save"),
                btn("Cancel", render),
              );
              form.onsubmit = (e) => {
                e.preventDefault();
                mutate("PUT", c.id, editor);
              };
              editor.onkeydown = (e) => {
                if (e.key === "Escape") render();
              };
              title.replaceChildren(form);
              controls.hidden = true;
              editor.select();
            });
            controls.append(
              rename,
              btn(
                "Delete",
                () => {
                  if (
                    confirm(
                      "Delete " +
                        c.name +
                        "? Products remain in the store without a category.",
                    )
                  )
                    mutate("DELETE", c.id);
                },
                "danger",
              ),
            );
            return [
              c.id,
              title,
              c.slug,
              link(
                String(c.products_count) + " products",
                "products.html?category=" + c.id,
              ),
              formatDate(c.created_at),
              controls,
            ];
          }),
        ),
      );
    }
    search.oninput = sort.onchange = render;
    main.replaceChildren(
      div("panel stack", create, div("filters", search, sort), list),
    );
    render();
    if (query.has("new")) name.focus();
  });
