// MODULE A1 · Owner: Suhayib
if (requireAdmin())
  runTask(async () => {
    const stats = await api("/admin/stats");
    const target = one("#stats");
    const totals = el("div", "totals");
    for (const key of ["revenue", "orders", "customers", "products"]) {
      const number = el("strong");
      totals.append(el("article", "", key, number));
      count(number, Number(stats[key]), key === "revenue" ? money : String);
    }
    target.append(totals, el("h2", "", "Orders by status"));
    for (const status of [
      "pending",
      "paid",
      "shipped",
      "delivered",
      "cancelled",
    ]) {
      const value =
        stats.orders_by_status[status] ??
        stats.orders_by_status.find?.((s) => s.status === status)?.count ??
        0;
      const bar = el("progress");
      bar.setAttribute("aria-label", status);
      bar.max = stats.orders || 1;
      bar.value = value;
      target.append(el("div", "stat", status, bar, String(value)));
    }
    target.append(el("h2", "", "Recent orders"));
    if (!stats.recent_orders.length) target.append("No orders yet.");
    for (const o of stats.recent_orders.slice(0, 5))
      target.append(
        link(
          "#" + o.id + " · " + money(o.total) + " · " + o.status,
          "order.html?id=" + o.id,
          "record",
        ),
      );
    target.append(el("h2", "", "Low stock"));
    if (!stats.low_stock.length) target.append("No low-stock products.");
    for (const p of stats.low_stock)
      target.append(
        link(
          p.name + " · " + p.stock + " left",
          "product-form.html?id=" + p.id,
          "record",
        ),
      );
  });
