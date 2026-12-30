// MODULE A4 · Owner: Mouen
// Load a page of orders using the selected status and keep the pagination controls in sync.
// Run the following action only when this condition is true.
if (requireAdmin() !== false) {
  // Declare filter to find the matching HTML element.
  const filter = findEl("select");
  // Declare previous to find the matching HTML element.
  const previous = findEl("#previous");
  // Declare next to find the matching HTML element.
  const next = findEl("#next");
  // Declare params to hold a value used below.
  const params = new URLSearchParams(location.search);
  // Update filter.value with the value from this expression.
  filter.value = params.get("status") || "";
  // Initialize current to hold a value used below.
  let current = 1;
  // Initialize selected to hold a value used below.
  let selected = "";
  // Update previous.disabled with the value from this expression.
  previous.disabled = next.disabled = true;

  // Define load so this behavior can be called by name.
  function load(page) {
    // Call runTask with the supplied arguments.
    runTask(async () => {
      // Declare query to hold a value used below.
      const query = new URLSearchParams({ page });
      // Run the following action only when this condition is true.
      if (filter.value) query.set("status", filter.value);
      // Initialize result to hold a value used below.
      let result;
      // Run the operation here so failures can be handled below.
      try {
        // Pass the built query string so the API applies the requested page and status.
        // Send this request through the shared API helper and wait for its response.
        result = await api("/admin/orders?" + query);
      // Close the current block or expression and continue the statement.
      } catch (error) {
        // Update filter.value with the value from this expression.
        filter.value = selected;
        // Stop this operation and pass the error to its caller.
        throw error;
      // Close the current block, list, or call.
      }
      // Update selected with the value from this expression.
      selected = filter.value;
      // Update current with the value from this expression.
      current = Number(result.current_page);
      // Run the following action only when this condition is true.
      if (location.protocol !== "file:")
        // Call history.replaceState with the supplied arguments.
        history.replaceState(null, "", "?" + query);
      // Declare rows to find the matching HTML element.
      const rows = findEl("tbody");
      // Update the selected element’s child nodes.
      rows.replaceChildren();
      // Repeat the following logic for each matching item or iteration.
      for (const order of result.data) {
        // Declare link to hold a value used below.
        const link = element("a", "#" + (order.order_number ?? order.id));
        // Update link.href with the value from this expression.
        link.href =
          // Continue the current expression, supplying this part to the surrounding statement.
          "order.html?id=" + encodeURIComponent(order.id) + "&" + query;
        // Declare count to hold a value used below.
        const count = order.items?.reduce(
          // Continue the current expression, supplying this part to the surrounding statement.
          (sum, item) => sum + Number(item.quantity),
          // Continue the current expression, supplying this part to the surrounding statement.
          0,
        // Close the current block, list, or call.
        );
        // Call addRow with the supplied arguments.
        addRow(rows, [
          // Continue the current expression, supplying this part to the surrounding statement.
          link,
          // Continue the current expression, supplying this part to the surrounding statement.
          order.user?.name,
          // Call formatDate with the supplied arguments.
          formatDate(order.created_at),
          // Continue the current expression, supplying this part to the surrounding statement.
          count ?? order.items_count,
          // Call money with the supplied arguments.
          money(order.total),
          // Call badge with the supplied arguments.
          badge(order.status),
        // Close the current block, list, or call.
        ]);
      // Close the current block, list, or call.
      }
      // Read or update the visible text on the selected element.
      findEl("#empty").textContent = result.data.length
        // Continue the current expression, supplying this part to the surrounding statement.
        ? ""
        // Continue the current expression, supplying this part to the surrounding statement.
        : "No orders match this view.";
      // Read or update the visible text on the selected element.
      findEl("#page").textContent =
        // Continue the current expression, supplying this part to the surrounding statement.
        "Page " + current + " of " + result.last_page;
      // Update previous.disabled with the value from this expression.
      previous.disabled = current <= 1;
      // Update next.disabled with the value from this expression.
      next.disabled = current >= result.last_page;
    // Close the current block, list, or call.
    });
  // Close the current block, list, or call.
  }
  // Connect this browser event to the function that handles it.
  filter.onchange = () => load(1);
  // Connect this browser event to the function that handles it.
  previous.onclick = () => load(current - 1);
  // Connect this browser event to the function that handles it.
  next.onclick = () => load(current + 1);
  // Call load with the supplied arguments.
  load(Math.max(1, parseInt(params.get("page"), 10) || 1));
// Close the current block, list, or call.
}
