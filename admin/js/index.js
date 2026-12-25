// MODULE A1 · Owner: Suhayib
if (requireAdmin())
  start(async () => {
    const [s, list, ps, cs] = await Promise.all([
      read("/admin/stats"),
      orders(),
      products(),
      customers(),
    ]);
    const add = btn(
      "Quick add",
      () =>
        modal(
          "Quick add",
          startTaskLink("New product", "product-form.html"),
          startTaskLink("New category", "categories.html?new=1"),
        ),
      "primary",
    );
    add.prepend(icon("plus"));
    actions.append(link("View store", "../shop/index.html", "btn soft"), add);
    const cards = metrics([
      ["Revenue", s.revenue, "analytics.html", "cash", money],
      ["Orders", s.orders, "orders.html", "orders"],
      ["Products", s.products, "products.html", "products"],
      ["Customers", s.customers, "customers.html", "customers"],
    ]);
    const chart = div("");
    const measure = select("Measure", ["Paid sales", "Orders"]);
    function update() {
      chart.replaceChildren(
        trend(list, "Daily", measure.value === "Paid sales"),
      );
    }
    measure.onchange = update;
    update();
    const low = ps.filter((p) => p.stock < 5).sort((a, b) => a.stock - b.stock);
    const inventory = panel(
      "Stock watch",
      div(
        "actions",
        link(
          low.filter((p) => p.stock === 0).length + " out of stock",
          "inventory.html?stock=out",
          "badge out",
        ),
        link(
          low.filter((p) => p.stock > 0).length + " low stock",
          "inventory.html?stock=low",
          "badge low",
        ),
      ),
      ...low
        .slice(0, 4)
        .map((p) =>
          link(
            div("productLine", picture(p), p.name, el("b", "", p.stock)),
            editURL(p),
            "record",
          ),
        ),
      link("Manage inventory →", "inventory.html"),
    );
    const top = best(list);
    main.replaceChildren(
      cards,
      div(
        "dashboardRow",
        div(
          "panel",
          div("line", el("h2", "", "Sales overview"), measure),
          chart,
        ),
        statusChart(list),
      ),
      div(
        "dashboardRow",
        div(
          "panel",
          div(
            "line",
            el("h2", "", "Recent orders"),
            link("All orders →", "orders.html"),
          ),
          recent(list),
        ),
        inventory,
      ),
      div(
        "dashboardRow",
        panel(
          "Best sellers",
          ...(top.length ? top : [note("No paid sales yet.")]),
        ),
        panel(
          "New customers",
          ...cs
            .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
            .slice(0, 4)
            .map((c) =>
              link(
                c.name + " · " + formatDate(c.created_at),
                "customers.html?id=" + c.id,
                "record",
              ),
            ),
        ),
      ),
      link(s.categories + " categories →", "categories.html", "record"),
      note(
        "Revenue is the API order value, including pending orders. Paid sales count paid, shipped and delivered orders.",
      ),
    );
  });
