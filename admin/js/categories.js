// MODULE A3 · Owner: Mouen
if (requireAdmin() !== false) {
  const form = findEl("#create");
  const rows = findEl("tbody");
  const errorBox = findEl("#name-error");

  async function loadCategories() {
    const categories = await api("/categories");
    rows.replaceChildren();
    findEl("#empty").textContent = categories.length
      ? ""
      : "No categories yet. Add the first one above.";
    for (const category of categories) {
      const buttons = element("div", "", "buttons");
      const rename = action("Rename", () =>
        edit(category, buttons.closest("tr")),
      );
      const remove = action(
        "Delete",
        () => {
          if (
            confirm(
              "Delete " +
                category.name +
                "? Its products will remain without a category.",
            )
          ) {
            save("/categories/" + category.id, "DELETE");
          }
        },
        "danger",
      );
      buttons.append(rename, remove);
      addRow(rows, [category.name, category.products_count, buttons]);
    }
  }

  function save(path, method, input) {
    errorBox.textContent = "";
    const name = input?.value.trim();
    if (input && !name) {
      errorBox.textContent = "Enter a category name.";
      input.focus();
      return;
    }
    runTask(async () => {
      await api(path, { method, body: input ? { name } : undefined });
      if (method === "POST") form.reset();
      try {
        await loadCategories();
      } catch {
        rows.replaceChildren();
        throw new Error("Change saved. Reload to see updated categories.");
      }
      return method === "DELETE" ? "Category deleted." : "Category saved.";
    });
  }

  function edit(category, row) {
    const label = element("label", "New name");
    const input = element("input");
    input.value = category.name;
    input.setAttribute("aria-describedby", "name-error");
    label.append(input);
    row.cells[0].replaceChildren(label);
    const buttons = row.cells[2].firstElementChild;
    const original = [...buttons.children];
    const cancel = () => {
      row.cells[0].textContent = category.name;
      buttons.replaceChildren(...original);
      errorBox.textContent = "";
      original[0].focus();
    };
    const update = () => save("/categories/" + category.id, "PUT", input);
    buttons.replaceChildren(action("Save", update), action("Cancel", cancel));
    input.onkeydown = (event) => {
      if (event.key === "Enter") update();
      if (event.key === "Escape") cancel();
    };
    input.select();
  }

  form.onsubmit = (event) => {
    event.preventDefault();
    save("/categories", "POST", form.elements.name);
  };
  runTask(loadCategories);
}
