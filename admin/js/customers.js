// MODULE A3 · Owner: Mouen
if (requireAdmin() !== false) {
  const search = findEl("input");
  const rows = findEl("tbody");
  runTask(async () => {
    const customers = await api("/admin/customers");
    function render() {
      const query = search.value.trim().toLowerCase();
      rows.replaceChildren();
      for (const user of customers) {
        if (user.name.toLowerCase().includes(query)) {
          addRow(rows, [
            user.name,
            user.email,
            user.orders_count,
            formatDate(user.created_at),
          ]);
        }
      }
      findEl("#empty").textContent = rows.rows.length
        ? ""
        : query
          ? "No matching customers."
          : "No customers yet.";
    }
    search.oninput = render;
    render();
  });
}
