// MODULE A3 · Owner: Mouen
// Load the category table and send changes from the category management controls.
// Run the following action only when this condition is true.
if (requireAdmin() !== false) {
  // Declare form to find the matching HTML element.
  const form = findEl("#create");
  // Declare rows to find the matching HTML element.
  const rows = findEl("tbody");
  // Declare errorBox to find the matching HTML element.
  const errorBox = findEl("#name-error");

  // Define loadCategories so this behavior can be called by name.
  async function loadCategories() {
    // Declare categories to read the API response.
    const categories = await api("/categories");
    // Update the selected element’s child nodes.
    rows.replaceChildren();
    // Read or update the visible text on the selected element.
    findEl("#empty").textContent = categories.length
      // Continue the current expression, supplying this part to the surrounding statement.
      ? ""
      // Continue the current expression, supplying this part to the surrounding statement.
      : "No categories yet. Add the first one above.";
    // Repeat the following logic for each matching item or iteration.
    for (const category of categories) {
      // Declare buttons to hold a value used below.
      const buttons = element("div", "", "buttons");
      // Declare rename to hold a value used below.
      const rename = action("Rename", () =>
        // Call edit with the supplied arguments.
        edit(category, buttons.closest("tr")),
      // Close the current block, list, or call.
      );
      // Declare remove to hold a value used below.
      const remove = action(
        // Continue the current expression, supplying this part to the surrounding statement.
        "Delete",
        // Continue the current expression, supplying this part to the surrounding statement.
        () => {
          // Run the following action only when this condition is true.
          if (
            // Call confirm with the supplied arguments.
            confirm(
              // Continue the current expression, supplying this part to the surrounding statement.
              "Delete " +
                // Continue the current expression, supplying this part to the surrounding statement.
                category.name +
                // Continue the current expression, supplying this part to the surrounding statement.
                "? Its products will remain without a category.",
            // Close the current block, list, or call.
            )
          // Close the current block, list, or call.
          ) {
            // Call save with the supplied arguments.
            save("/categories/" + category.id, "DELETE");
          // Close the current block, list, or call.
          }
        // Close the current block, list, or call.
        },
        // Continue the current expression, supplying this part to the surrounding statement.
        "danger",
      // Close the current block, list, or call.
      );
      // Update the selected element’s child nodes.
      buttons.append(rename, remove);
      // Call addRow with the supplied arguments.
      addRow(rows, [category.name, category.products_count, buttons]);
    // Close the current block, list, or call.
    }
  // Close the current block, list, or call.
  }

  // Define save so this behavior can be called by name.
  function save(path, method, input) {
    // Read or update the visible text on the selected element.
    errorBox.textContent = "";
    // Declare name to hold a value used below.
    const name = input?.value.trim();
    // Run the following action only when this condition is true.
    if (input && !name) {
      // Read or update the visible text on the selected element.
      errorBox.textContent = "Enter a category name.";
      // Call input.focus with the supplied arguments.
      input.focus();
      // Exit this function and pass any result back to its caller.
      return;
    // Close the current block, list, or call.
    }
    // Call runTask with the supplied arguments.
    runTask(async () => {
      // Send the selected category action. Include the name for actions with a text field.
      // Send this request through the shared API helper and wait for its response.
      await api(path, { method, body: input ? { name } : undefined });
      // Run the following action only when this condition is true.
      if (method === "POST") form.reset();
      // Run the operation here so failures can be handled below.
      try {
        // Continue the current expression, supplying this part to the surrounding statement.
        await loadCategories();
      // Close the current block or expression and continue the statement.
      } catch {
        // Update the selected element’s child nodes.
        rows.replaceChildren();
        // Stop this operation and pass the error to its caller.
        throw new Error("Change saved. Reload to see updated categories.");
      // Close the current block, list, or call.
      }
      // Exit this function and pass any result back to its caller.
      return method === "DELETE" ? "Category deleted." : "Category saved.";
    // Close the current block, list, or call.
    });
  // Close the current block, list, or call.
  }

  // Define edit so this behavior can be called by name.
  function edit(category, row) {
    // Declare label to hold a value used below.
    const label = element("label", "New name");
    // Declare input to hold a value used below.
    const input = element("input");
    // Update input.value with the value from this expression.
    input.value = category.name;
    // Call input.setAttribute with the supplied arguments.
    input.setAttribute("aria-describedby", "name-error");
    // Update the selected element’s child nodes.
    label.append(input);
    // Update the selected element’s child nodes.
    row.cells[0].replaceChildren(label);
    // Declare buttons to hold a value used below.
    const buttons = row.cells[2].firstElementChild;
    // Declare original to hold a value used below.
    const original = [...buttons.children];
    // Declare cancel to hold a value used below.
    const cancel = () => {
      // Read or update the visible text on the selected element.
      row.cells[0].textContent = category.name;
      // Update the selected element’s child nodes.
      buttons.replaceChildren(...original);
      // Read or update the visible text on the selected element.
      errorBox.textContent = "";
      // Continue the current expression, supplying this part to the surrounding statement.
      original[0].focus();
    // Close the current block, list, or call.
    };
    // Declare update to hold a value used below.
    const update = () => save("/categories/" + category.id, "PUT", input);
    // Update the selected element’s child nodes.
    buttons.replaceChildren(action("Save", update), action("Cancel", cancel));
    // Connect this browser event to the function that handles it.
    input.onkeydown = (event) => {
      // Run the following action only when this condition is true.
      if (event.key === "Enter") update();
      // Run the following action only when this condition is true.
      if (event.key === "Escape") cancel();
    // Close the current block, list, or call.
    };
    // Call input.select with the supplied arguments.
    input.select();
  // Close the current block, list, or call.
  }

  // Connect this browser event to the function that handles it.
  form.onsubmit = (event) => {
    // Prevent the browser’s default action so this handler can take over.
    event.preventDefault();
    // Call save with the supplied arguments.
    save("/categories", "POST", form.elements.name);
  // Close the current block, list, or call.
  };
  // Call runTask with the supplied arguments.
  runTask(loadCategories);
// Close the current block, list, or call.
}
