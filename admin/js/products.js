// MODULE A2 · Owner: Suhayib
// Load the product table with server-side search and pagination and handle product actions.
// Run the following action only when this condition is true.
if (requireAdmin()) {
  // Declare search to find the matching HTML element.
  const search = one("main input");
  // Declare rows to find the matching HTML element.
  const rows = one("tbody");
  // Initialize timer to hold a value used below.
  let timer;
  // Define list so this behavior can be called by name.
  async function list(page = 1) {
    // Declare result to read the API response.
    const result = await api(
      // Continue the current expression, supplying this part to the surrounding statement.
      "/products?" + new URLSearchParams({ page, search: search.value.trim() }),
    // Close the current block, list, or call.
    );
    // Run the following action only when this condition is true.
    if (!result.data.length && page > 1) return list(page - 1);
    // Update the selected element’s child nodes.
    rows.replaceChildren();
    // Repeat the following logic for each matching item or iteration.
    for (const p of result.data) {
      // Declare edit to hold a value used below.
      const edit = link("Edit", "product-form.html?id=" + p.id);
      // Declare remove to hold a value used below.
      const remove = action(
        // Continue the current expression, supplying this part to the surrounding statement.
        "Delete",
        // Continue the current expression, supplying this part to the surrounding statement.
        () => {
          // Run the following action only when this condition is true.
          if (confirm("Delete " + p.name + "?"))
            // Call runTask with the supplied arguments.
            runTask(async () => {
              // Send DELETE for the selected product ID.
              // Send this request through the shared API helper and wait for its response.
              await api("/products/" + p.id, { method: "DELETE" });
              // Continue the current expression, supplying this part to the surrounding statement.
              await list(page);
              // Exit this function and pass any result back to its caller.
              return "Product deleted.";
            // Close the current block, list, or call.
            });
        // Close the current block, list, or call.
        },
        // Continue the current expression, supplying this part to the surrounding statement.
        "danger",
      // Close the current block, list, or call.
      );
      // Call addRow with the supplied arguments.
      addRow(rows, [
        // Call picture with the supplied arguments.
        picture(p),
        // Continue the current expression, supplying this part to the surrounding statement.
        p.name,
        // Continue the current expression, supplying this part to the surrounding statement.
        p.category?.name || "—",
        // Call money with the supplied arguments.
        money(p.price),
        // Call el with the supplied arguments.
        el("span", p.stock < 5 ? "error" : "", p.stock < 5 ? p.stock + " (low)" : p.stock),
        // Call el with the supplied arguments.
        el("div", "buttons", edit, remove),
      // Close the current block, list, or call.
      ]);
    // Close the current block, list, or call.
    }
    // Declare prev to hold a value used below.
    const prev = action("Previous", () => runTask(() => list(page - 1)));
    // Declare next to hold a value used below.
    const next = action("Next", () => runTask(() => list(page + 1)));
    // Update prev.disabled with the value from this expression.
    prev.disabled = page === 1;
    // Update next.disabled with the value from this expression.
    next.disabled = page >= result.last_page;
    // Update the selected element’s child nodes.
    one("#pager").replaceChildren(
      // Continue the current expression, supplying this part to the surrounding statement.
      prev,
      // Continue the current expression, supplying this part to the surrounding statement.
      "Page " + page + " of " + result.last_page,
      // Continue the current expression, supplying this part to the surrounding statement.
      next,
    // Close the current block, list, or call.
    );
    // Run the following action only when this condition is true.
    if (!result.data.length) return "No products found.";
  // Close the current block, list, or call.
  }
  // Delay the search briefly so typing several characters does not issue a request for each one.
  // Connect this browser event to the function that handles it.
  search.oninput = () => {
    // Call clearTimeout with the supplied arguments.
    clearTimeout(timer);
    // Update timer with the value from this expression.
    timer = setTimeout(
      // Continue the current expression, supplying this part to the surrounding statement.
      () =>
        // Call runTask with the supplied arguments.
        runTask(async () => {
          // Continue the current expression, supplying this part to the surrounding statement.
          await list();
          // Run the following action only when this condition is true.
          if (!rows.rows.length) return "No products found.";
        // Close the current block, list, or call.
        }),
      // Continue the current expression, supplying this part to the surrounding statement.
      350,
    // Close the current block, list, or call.
    );
  // Close the current block, list, or call.
  };
  // Call runTask with the supplied arguments.
  runTask(async () => {
    // Continue the current expression, supplying this part to the surrounding statement.
    await list();
    // Run the following action only when this condition is true.
    if (!rows.rows.length) return "No products found.";
    // Run the following action only when this condition is true.
    if (location.search === "?saved") return "Product saved.";
  // Close the current block, list, or call.
  });
// Close the current block, list, or call.
}
