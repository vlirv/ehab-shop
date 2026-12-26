// MODULE A1 · Owner: Suhayib
if (requireAdmin())
  runTask(async () => {
    const stats = await api("/admin/stats");
    // The API may leave out a list, so fall back to an empty one.
    const statuses = stats.orders_by_status || {};
    const recent = stats.recent_orders || [];
    const lowStock = (stats.low_stock || []).filter((p) => p.stock < 5);
    const target = one("#stats");
    const totals = el("div", "totals");
    for (const key of ["revenue", "orders", "customers", "products"]) {
      const number = el("strong");
      totals.append(el("article", "", key, number));
      count(number, Number(stats[key] || 0), key === "revenue" ? money : String);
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
        statuses[status] ??
        statuses.find?.((s) => s.status === status)?.count ??
        0;
      const bar = el("progress");
      bar.setAttribute("aria-label", status);
      bar.max = stats.orders || 1;
      bar.value = value;
      target.append(el("div", "stat", status, bar, String(value)));
    }
    target.append(el("h2", "", "Recent orders"));
    if (!recent.length) target.append("No orders yet.");
    for (const o of recent.slice(0, 5))
      target.append(
        link(
          "#" + o.id + " · " + money(o.total) + " · " + o.status,
          "order.html?id=" + o.id,
          "record",
        ),
      );
    target.append(el("h2", "", "Low stock"));
    if (!lowStock.length) target.append("No low-stock products.");
    for (const p of lowStock)
      target.append(
        link(
          p.name + " · " + p.stock + " left",
          "product-form.html?id=" + p.id,
          "record",
        ),
      );
  });
