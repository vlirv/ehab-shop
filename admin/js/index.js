// MODULE A1 · Owner: Suhayib
// Fetch dashboard statistics and render totals, recent orders, and low-stock products.
// Run the following action only when this condition is true.
if (requireAdmin())
  // Call runTask with the supplied arguments.
  runTask(async () => {
    // Declare stats to read the API response.
    const stats = await api("/admin/stats");
    // The API may leave out a list, so fall back to an empty one.
    // Declare statuses to hold a value used below.
    const statuses = stats.orders_by_status || {};
    // Declare recent to hold a value used below.
    const recent = stats.recent_orders || [];
    // Declare lowStock to hold a value used below.
    const lowStock = (stats.low_stock || []).filter((p) => p.stock < 5);
    // Declare target to find the matching HTML element.
    const target = one("#stats");
    // Declare totals to hold a value used below.
    const totals = el("div", "totals");
    // Repeat the following logic for each matching item or iteration.
    for (const key of ["revenue", "orders", "customers", "products"]) {
      // Declare number to hold a value used below.
      const number = el("strong");
      // Update the selected element’s child nodes.
      totals.append(el("article", "", key, number));
      // Call count with the supplied arguments.
      count(number, Number(stats[key] || 0), key === "revenue" ? money : String);
    // Close the current block, list, or call.
    }
    // Update the selected element’s child nodes.
    target.append(totals, el("h2", "", "Orders by status"));
    // Repeat the following logic for each matching item or iteration.
    for (const status of [
      // Continue the current expression, supplying this part to the surrounding statement.
      "pending",
      // Continue the current expression, supplying this part to the surrounding statement.
      "paid",
      // Continue the current expression, supplying this part to the surrounding statement.
      "shipped",
      // Continue the current expression, supplying this part to the surrounding statement.
      "delivered",
      // Continue the current expression, supplying this part to the surrounding statement.
      "cancelled",
    // Close the current block, list, or call.
    ]) {
      // Declare value to hold a value used below.
      const value =
        // Continue the current expression, supplying this part to the surrounding statement.
        statuses[status] ??
        // Continue the current expression, supplying this part to the surrounding statement.
        statuses.find?.((s) => s.status === status)?.count ??
        // Continue the current expression, supplying this part to the surrounding statement.
        0;
      // Declare bar to hold a value used below.
      const bar = el("progress");
      // Call bar.setAttribute with the supplied arguments.
      bar.setAttribute("aria-label", status);
      // Update bar.max with the value from this expression.
      bar.max = stats.orders || 1;
      // Update bar.value with the value from this expression.
      bar.value = value;
      // Update the selected element’s child nodes.
      target.append(el("div", "stat", status, bar, String(value)));
    // Close the current block, list, or call.
    }
    // Update the selected element’s child nodes.
    target.append(el("h2", "", "Recent orders"));
    // Run the following action only when this condition is true.
    if (!recent.length) target.append("No orders yet.");
    // Repeat the following logic for each matching item or iteration.
    for (const o of recent.slice(0, 5))
      // Update the selected element’s child nodes.
      target.append(
        // Call link with the supplied arguments.
        link(
          // Continue the current expression, supplying this part to the surrounding statement.
          "#" + o.id + " · " + money(o.total) + " · " + o.status,
          // Continue the current expression, supplying this part to the surrounding statement.
          "order.html?id=" + o.id,
          // Continue the current expression, supplying this part to the surrounding statement.
          "record",
        // Close the current block, list, or call.
        ),
      // Close the current block, list, or call.
      );
    // Update the selected element’s child nodes.
    target.append(el("h2", "", "Low stock"));
    // Run the following action only when this condition is true.
    if (!lowStock.length) target.append("No low-stock products.");
    // Repeat the following logic for each matching item or iteration.
    for (const p of lowStock)
      // Update the selected element’s child nodes.
      target.append(
        // Call link with the supplied arguments.
        link(
          // Continue the current expression, supplying this part to the surrounding statement.
          p.name + " · " + p.stock + " left",
          // Continue the current expression, supplying this part to the surrounding statement.
          "product-form.html?id=" + p.id,
          // Continue the current expression, supplying this part to the surrounding statement.
          "record",
        // Close the current block, list, or call.
        ),
      // Close the current block, list, or call.
      );
  // Close the current block, list, or call.
  });
