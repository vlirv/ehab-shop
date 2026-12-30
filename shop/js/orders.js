// MODULE S4 · Owner: Wael
// Fetch the signed-in customer’s order history and show the confirmation after checkout.
// Call protectedPage with the supplied arguments.
protectedPage(async () => {
  // Declare orders to read the API response.
  const orders = await api("/orders");
  // Declare historyBox to find the matching HTML element.
  const historyBox = one("#history");
  // Use the saved order ID once to confirm a successful checkout.
  // Declare placed to hold a value used below.
  const placed = sessionStorage.getItem("placed");
  // Run the following action only when this condition is true.
  if (placed) {
    // Update the selected element’s child nodes.
    historyBox.append(
      // Call el with the supplied arguments.
      el("h3", "", "Thank you! Order #" + placed + " was placed."),
    // Close the current block, list, or call.
    );
    // Read or change a value stored for this browser tab.
    sessionStorage.removeItem("placed");
  // Close the current block, list, or call.
  }
  // Run the following action only when this condition is true.
  if (!orders.length)
    // Update the selected element’s child nodes.
    historyBox.append(
      // Call link with the supplied arguments.
      link("No orders yet · Start shopping", "index.html#catalog"),
    // Close the current block, list, or call.
    );
  // Declare newestFirst to hold a value used below.
  const newestFirst = [...orders].sort((a, b) => {
    // Declare byDate to hold a value used below.
    const byDate = (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0);
    // Exit this function and pass any result back to its caller.
    return byDate || Number(b.id) - Number(a.id);
  // Close the current block, list, or call.
  });
  // Repeat the following logic for each matching item or iteration.
  for (const o of newestFirst) {
    // Declare status to hold a value used below.
    const status = String(o.status || "unknown");
    // Declare badge to hold a value used below.
    const badge = el("span", "badge " + status, status);
    // Call badge.setAttribute with the supplied arguments.
    badge.setAttribute("aria-label", "Order status: " + status);
    // Declare summary to hold a value used below.
    const summary = el(
      // Continue the current expression, supplying this part to the surrounding statement.
      "summary",
      // Continue the current expression, supplying this part to the surrounding statement.
      "",
      // Continue the current expression, supplying this part to the surrounding statement.
      "#" + o.id + " · " + formatDate(o.created_at) + " · " + money(o.total),
      // Continue the current expression, supplying this part to the surrounding statement.
      badge,
    // Close the current block, list, or call.
    );
    // Declare details to hold a value used below.
    const details = el("details", "", summary);
    // Repeat the following logic for each matching item or iteration.
    for (const i of o.items || []) {
      // Declare name to hold a value used below.
      const name = i.product_name ?? i.name ?? i.product?.name ?? "Product";
      // Declare unitPrice to hold a value used below.
      const unitPrice = Number(i.price ?? i.unit_price ?? i.product?.price ?? 0);
      // Update the selected element’s child nodes.
      details.append(
        // Call el with the supplied arguments.
        el(
          // Continue the current expression, supplying this part to the surrounding statement.
          "p",
          // Continue the current expression, supplying this part to the surrounding statement.
          "",
          // Continue the current expression, supplying this part to the surrounding statement.
          i.quantity +
            // Continue the current expression, supplying this part to the surrounding statement.
            " × " +
            // Continue the current expression, supplying this part to the surrounding statement.
            name +
            // Continue the current expression, supplying this part to the surrounding statement.
            " · " +
            // Call money with the supplied arguments.
            money(unitPrice * Number(i.quantity)),
        // Close the current block, list, or call.
        ),
      // Close the current block, list, or call.
      );
    // Close the current block, list, or call.
    }
    // Update the selected element’s child nodes.
    historyBox.append(details);
  // Close the current block, list, or call.
  }
// Close the current block, list, or call.
});
