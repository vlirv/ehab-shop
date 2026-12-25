// MODULE A1 · Owner: Suhayib
if (requireAdmin())
  start(async () => {
    const [list, ps, cs] = await Promise.all([
      orders(),
      products(),
      customers(),
    ]);
    const output = div("panel stack");
    const tools = reportRange(list, (rows, [from, to]) => {
      const sales = rows.filter(paid);
      output.replaceChildren(
        el("h2", "", "Ehab Shop · Sales report"),
        note(
          (from || "First order") + " – " + (to || "Latest order") + " · UTC",
        ),
        el("strong", "big", money(sum(sales, (o) => o.total))),
        note("Paid, shipped and delivered orders only."),
        div(
          "actions",
          btn("Sales CSV", () => orderCSV(sales)),
          btn("All orders in range CSV", () => orderCSV(rows)),
        ),
        table(
          ["Order", "Date", "Customer", "Status", "Total"],
          sales.map((o) => [
            o.id,
            formatDate(o.created_at),
            o.user?.name,
            o.status,
            money(o.total),
          ]),
        ),
      );
    });
    actions.append(btn("Print / Save PDF", () => window.print()));
    main.replaceChildren(
      tools,
      output,
      panel(
        "Current data exports",
        div(
          "actions",
          btn("Products CSV", () => productCSV(ps)),
          btn("Customers CSV", () => customerCSV(cs)),
          btn("Inventory CSV", () =>
            download("inventory", [
              ["ID", "Product", "Stock", "Selling value"],
              ...ps.map((p) => [p.id, p.name, p.stock, p.price * p.stock]),
            ]),
          ),
        ),
      ),
    );
  });
