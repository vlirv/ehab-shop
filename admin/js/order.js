// MODULE A4 · Owner: Mouen
if (requireAdmin() !== false) {
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  params.delete("id");
  findEl("#back").href = "orders.html?" + params;
  const path = "/admin/orders/" + id;
  const steps = { pending: "paid", paid: "shipped", shipped: "delivered" };

  async function loadOrder() {
    if (!/^[1-9]\d*$/.test(id)) throw new Error("Order not found.");
    const order = await api(path);
    findEl("h1").textContent = "Order #" + (order.order_number ?? order.id);
    findEl("#summary").replaceChildren(
      element("h2", order.user?.name || "Customer"),
      element("p", order.user?.email),
      element("p", "Ship to: " + order.shipping_address),
      element("p", formatDate(order.created_at)),
      badge(order.status),
    );
    const rows = findEl("tbody");
    rows.replaceChildren();
    for (const item of order.items) {
      const price = item.price ?? item.unit_price;
      addRow(rows, [
        item.product_name ?? item.name ?? item.product?.name,
        money(price),
        item.quantity,
        money(price * item.quantity),
      ]);
    }
    findEl("#empty").textContent = order.items.length
      ? ""
      : "No items in this order.";
    findEl("#total").textContent = "Total: " + money(order.total);
    const buttons = findEl("#actions");
    buttons.replaceChildren();
    const next = steps[order.status];
    if (next) {
      buttons.append(
        action("Mark as " + next, () => update(next), "primary"),
        action("Cancel order", () => update("cancelled"), "danger"),
      );
    }
    findEl("section").hidden = false;
  }

  function update(status) {
    if (
      status === "cancelled" &&
      !confirm("Cancel this order and return its items to stock?")
    )
      return;
    findEl("#status-error").textContent = "";
    runTask(async () => {
      await api(path, { method: "PATCH", body: { status } });
      findEl("section").hidden = true;
      try {
        await loadOrder();
      } catch {
        throw new Error("Status saved. Reload to see the updated order.");
      }
      return "Order updated.";
    });
  }
  runTask(loadOrder);
}
