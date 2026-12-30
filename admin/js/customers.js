// MODULE A3 · Owner: Mouen
// Fetch customers once, then filter the displayed rows as the search input changes.
// Run the following action only when this condition is true.
if (requireAdmin() !== false) {
  // Declare search to find the matching HTML element.
  const search = findEl("input");
  // Declare rows to find the matching HTML element.
  const rows = findEl("tbody");
  // Call runTask with the supplied arguments.
  runTask(async () => {
    // Declare customers to read the API response.
    const customers = await api("/admin/customers");
    // Define render so this behavior can be called by name.
    function render() {
      // Normalize the search text so matching ignores uppercase and lowercase.
      // Declare query to hold a value used below.
      const query = search.value.trim().toLowerCase();
      // Update the selected element’s child nodes.
      rows.replaceChildren();
      // Repeat the following logic for each matching item or iteration.
      for (const user of customers) {
        // Run the following action only when this condition is true.
        if (user.name.toLowerCase().includes(query)) {
          // Call addRow with the supplied arguments.
          addRow(rows, [
            // Continue the current expression, supplying this part to the surrounding statement.
            user.name,
            // Continue the current expression, supplying this part to the surrounding statement.
            user.email,
            // Continue the current expression, supplying this part to the surrounding statement.
            user.orders_count,
            // Call formatDate with the supplied arguments.
            formatDate(user.created_at),
          // Close the current block, list, or call.
          ]);
        // Close the current block, list, or call.
        }
      // Close the current block, list, or call.
      }
      // Read or update the visible text on the selected element.
      findEl("#empty").textContent = rows.rows.length
        // Continue the current expression, supplying this part to the surrounding statement.
        ? ""
        // Continue the current expression, supplying this part to the surrounding statement.
        : query
          // Continue the current expression, supplying this part to the surrounding statement.
          ? "No matching customers."
          // Continue the current expression, supplying this part to the surrounding statement.
          : "No customers yet.";
    // Close the current block, list, or call.
    }
    // Connect this browser event to the function that handles it.
    search.oninput = render;
    // Call render with the supplied arguments.
    render();
  // Close the current block, list, or call.
  });
// Close the current block, list, or call.
}
