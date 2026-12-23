// MODULE S4 · Owner: Wael
protectedPage(async () => {
  const orders = await api("/orders");
  const historyBox = one("#history");
  const placed = sessionStorage.getItem("placed");
  if (placed) {
    historyBox.append(
      el("h3", "", "Thank you! Order #" + placed + " was placed."),
    );
    sessionStorage.removeItem("placed");
  }
  if (!orders.length)
    historyBox.append(
      link("No orders yet · Start shopping", "index.html#catalog"),
    );
  const newestFirst = [...orders].sort((a, b) => {
    const byDate = (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0);
    return byDate || Number(b.id) - Number(a.id);
  });
  for (const o of newestFirst) {
    const status = String(o.status || "unknown");
    const badge = el("span", "badge " + status, status);
    badge.setAttribute("aria-label", "Order status: " + status);
    const summary = el(
      "summary",
      "",
      "#" + o.id + " · " + formatDate(o.created_at) + " · " + money(o.total),
      badge,
    );
    const details = el("details", "", summary);
    for (const i of o.items || []) {
      const name = i.product_name ?? i.name ?? i.product?.name ?? "Product";
      const unitPrice = Number(i.price ?? i.unit_price ?? i.product?.price ?? 0);
      details.append(
        el(
          "p",
          "",
          i.quantity +
            " × " +
            name +
            " · " +
            money(unitPrice * Number(i.quantity)),
        ),
      );
    }
    historyBox.append(details);
  }
});
