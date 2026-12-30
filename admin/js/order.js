// MODULE A4 · Owner: Mouen
// Read the order ID from the URL, show its details, and handle status changes.
// Run the following action only when this condition is true.
if (requireAdmin() !== false) {
  // Declare params to hold a value used below.
  const params = new URLSearchParams(location.search);
  // Declare id to hold a value used below.
  const id = params.get("id");
  // Call params.delete with the supplied arguments.
  params.delete("id");
  // Call findEl with the supplied arguments.
  findEl("#back").href = "orders.html?" + params;
  // Declare path to hold a value used below.
  const path = "/admin/orders/" + id;
  // Map each current status to the next step offered by the admin page.
  // Declare steps to hold a value used below.
  const steps = { pending: "paid", paid: "shipped", shipped: "delivered" };

  // Define loadOrder so this behavior can be called by name.
  async function loadOrder() {
    // Run the following action only when this condition is true.
    if (!/^[1-9]\d*$/.test(id)) throw new Error("Order not found.");
    // Declare order to read the API response.
    const order = await api(path);
    // Read or update the visible text on the selected element.
    findEl("h1").textContent = "Order #" + (order.order_number ?? order.id);
    // Update the selected element’s child nodes.
    findEl("#summary").replaceChildren(
      // Call element with the supplied arguments.
      element("h2", order.user?.name || "Customer"),
      // Call element with the supplied arguments.
      element("p", order.user?.email),
      // Call element with the supplied arguments.
      element("p", "Ship to: " + order.shipping_address),
      // Call element with the supplied arguments.
      element("p", formatDate(order.created_at)),
      // Call badge with the supplied arguments.
      badge(order.status),
    // Close the current block, list, or call.
    );
    // Declare rows to find the matching HTML element.
    const rows = findEl("tbody");
    // Update the selected element’s child nodes.
    rows.replaceChildren();
    // Repeat the following logic for each matching item or iteration.
    for (const item of order.items) {
      // Declare price to hold a value used below.
      const price = item.price ?? item.unit_price;
      // Call addRow with the supplied arguments.
      addRow(rows, [
        // Continue the current expression, supplying this part to the surrounding statement.
        item.product_name ?? item.name ?? item.product?.name,
        // Call money with the supplied arguments.
        money(price),
        // Continue the current expression, supplying this part to the surrounding statement.
        item.quantity,
        // Call money with the supplied arguments.
        money(price * item.quantity),
      // Close the current block, list, or call.
      ]);
    // Close the current block, list, or call.
    }
    // Read or update the visible text on the selected element.
    findEl("#empty").textContent = order.items.length
      // Continue the current expression, supplying this part to the surrounding statement.
      ? ""
      // Continue the current expression, supplying this part to the surrounding statement.
      : "No items in this order.";
    // Read or update the visible text on the selected element.
    findEl("#total").textContent = "Total: " + money(order.total);
    // Declare buttons to find the matching HTML element.
    const buttons = findEl("#actions");
    // Update the selected element’s child nodes.
    buttons.replaceChildren();
    // Declare next to hold a value used below.
    const next = steps[order.status];
    // Run the following action only when this condition is true.
    if (next) {
      // Update the selected element’s child nodes.
      buttons.append(
        // Call action with the supplied arguments.
        action("Mark as " + next, () => update(next), "primary"),
        // Call action with the supplied arguments.
        action("Cancel order", () => update("cancelled"), "danger"),
      // Close the current block, list, or call.
      );
    // Close the current block, list, or call.
    }
    // Call findEl with the supplied arguments.
    findEl("section").hidden = false;
  // Close the current block, list, or call.
  }

  // Define update so this behavior can be called by name.
  function update(status) {
    // Run the following action only when this condition is true.
    if (
      // Update status with the value from this expression.
      status === "cancelled" &&
      // Continue the current expression, supplying this part to the surrounding statement.
      !confirm("Cancel this order and return its items to stock?")
    // Close the current block, list, or call.
    )
      // Exit this function and pass any result back to its caller.
      return;
    // Read or update the visible text on the selected element.
    findEl("#status-error").textContent = "";
    // Call runTask with the supplied arguments.
    runTask(async () => {
      // PATCH sends the new status for this order.
      // Send this request through the shared API helper and wait for its response.
      await api(path, { method: "PATCH", body: { status } });
      // Call findEl with the supplied arguments.
      findEl("section").hidden = true;
      // Run the operation here so failures can be handled below.
      try {
        // Continue the current expression, supplying this part to the surrounding statement.
        await loadOrder();
      // Close the current block or expression and continue the statement.
      } catch {
        // Stop this operation and pass the error to its caller.
        throw new Error("Status saved. Reload to see the updated order.");
      // Close the current block, list, or call.
      }
      // Exit this function and pass any result back to its caller.
      return "Order updated.";
    // Close the current block, list, or call.
    });
  // Close the current block, list, or call.
  }
  // Call runTask with the supplied arguments.
  runTask(loadOrder);
// Close the current block, list, or call.
}
