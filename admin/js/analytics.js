// MODULE A1 · Owner: Suhayib
if (requireAdmin())
  start(async () => {
    const [list, ps] = await Promise.all([orders(), products()]);
    const output = div("stack"),
      interval = select("Interval", ["Daily", "Weekly", "Monthly"]);
    function draw(rows, range) {
      const sales = rows.filter(paid),
        value = sum(sales, (o) => o.total);
      const stats = metrics([
        ["Paid sales", value, null, "cash", money],
        ["Orders", rows.length, null, "orders"],
        [
          "Avg. paid order",
          sales.length ? value / sales.length : 0,
          null,
          "cash",
          (v) => (sales.length ? money(v) : "—"),
        ],
        [
          "Cancellation rate",
          rows.length
            ? (100 * rows.filter((o) => o.status === "cancelled").length) /
              rows.length
            : 0,
          null,
          "analytics",
          (v) => (rows.length ? v.toFixed(1) + "%" : "—"),
        ],
      ]);
      const people = ranking(
        sales,
        (o) => o.user?.name + " #" + o.user_id,
        (o) => o.total,
        money,
      );
      output.replaceChildren(
        stats,
        div(
          "split",
          panel("Paid sales", trend(rows, interval.value, true, range)),
          panel("Order volume", trend(rows, interval.value, false, range)),
        ),
        div(
          "split",
          statusChart(rows),
          panel(
            "Top customers",
            ...(people.length ? people : [note("No paid sales.")]),
          ),
        ),
        div(
          "split",
          panel(
            "Best sellers",
            ...(sales.length ? best(rows) : [note("No sales in this period.")]),
          ),
          panel(
            "Current inventory",
            note("Selling value · " + money(sum(ps, (p) => p.stock * p.price))),
            link(
              ps.filter((p) => p.stock < 5).length +
                " products below five units",
              "inventory.html",
            ),
            ...ranking(
              ps,
              (p) => p.category?.name || "Uncategorized",
              () => 1,
              (v) => v + " products",
              Infinity,
            ),
          ),
        ),
      );
      interval.onchange = () => draw(rows, range);
    }
    const tools = reportRange(list, draw);
    tools.append(labeled("Group by", interval));
    main.replaceChildren(
      tools,
      note(
        "Dates use UTC. Sales include paid, shipped and delivered orders. Inventory is current.",
      ),
      output,
    );
  });
