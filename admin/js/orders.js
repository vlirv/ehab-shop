// MODULE A4 · Owner: Mouen
if (requireAdmin() !== false) {
  const filter = findEl("select");
  const previous = findEl("#previous");
  const next = findEl("#next");
  const params = new URLSearchParams(location.search);
  filter.value = params.get("status") || "";
  let current = 1;
  let selected = "";
  previous.disabled = next.disabled = true;

  function load(page) {
    runTask(async () => {
      const query = new URLSearchParams({ page });
      if (filter.value) query.set("status", filter.value);
      let result;
      try {
        result = await api("/admin/orders?" + query);
      } catch (error) {
        filter.value = selected;
        throw error;
      }
      selected = filter.value;
      current = Number(result.current_page);
      if (location.protocol !== "file:")
        history.replaceState(null, "", "?" + query);
      const rows = findEl("tbody");
      rows.replaceChildren();
      for (const order of result.data) {
        const link = element("a", "#" + (order.order_number ?? order.id));
        link.href =
          "order.html?id=" + encodeURIComponent(order.id) + "&" + query;
        const count = order.items?.reduce(
          (sum, item) => sum + Number(item.quantity),
          0,
        );
        addRow(rows, [
          link,
          order.user?.name,
          formatDate(order.created_at),
          count ?? order.items_count,
          money(order.total),
          badge(order.status),
        ]);
      }
      findEl("#empty").textContent = result.data.length
        ? ""
        : "No orders match this view.";
      findEl("#page").textContent =
        "Page " + current + " of " + result.last_page;
      previous.disabled = current <= 1;
      next.disabled = current >= result.last_page;
    });
  }
  filter.onchange = () => load(1);
  previous.onclick = () => load(current - 1);
  next.onclick = () => load(current + 1);
  load(Math.max(1, parseInt(params.get("page"), 10) || 1));
}
