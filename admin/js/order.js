// MODULE A4 · Owner: Mouen
if (requireAdmin())
  start(async () => {
    const id = query.get("id");
    query.delete("id");
    if (!/^[1-9]\d*$/.test(id)) throw new Error("Order not found.");
    const path = "/admin/orders/" + id;
    const [order, items] = await Promise.all([
      api(path),
      products().catch(() => []),
    ]);
    function draw(o) {
      const next = { pending: "paid", paid: "shipped", shipped: "delivered" }[
        o.status
      ];
      one("h1").textContent = "Order #" + id;
      document.title = "Ehab Shop · Invoice #" + id;
      const update = (status) => {
        if (
          status === "cancelled" &&
          !confirm(
            "Cancel this order? The server will return its items to stock.",
          )
        )
          return;
        runTask(async () => {
          await api(path, { method: "PATCH", body: { status } });
          try {
            draw(await api(path));
          } catch {
            main.replaceChildren(
              btn("Status saved. Reload order", () => location.reload()),
            );
          }
          return "Status updated.";
        });
      };
      const progress = div("steps");
      if (o.status !== "cancelled")
        states
          .slice(0, 4)
          .forEach((s, i) =>
            progress.append(
              el("span", i <= states.indexOf(o.status) ? "done" : "", s),
            ),
          );
      const controls = div("actions");
      if (next)
        controls.append(
          btn("Mark as " + next, () => update(next), "primary"),
          btn("Cancel order", () => update("cancelled"), "danger"),
        );
      const invoice = div(
        "panel stack invoice",
        div(
          "line",
          el("h2", "", "Ehab Shop · Invoice #" + id),
          badge(o.status),
        ),
        note(formatDate(o.created_at)),
        el("h3", "", o.user?.name || "Customer"),
        note(o.user?.email || "Email unavailable"),
        el("p", "", "Ship to: " + o.shipping_address),
        table(
          ["", "Product", "Unit price", "Quantity", "Subtotal"],
          o.items.map((i) => {
            const price = i.price ?? i.unit_price;
            const product = items.find((p) => p.id === i.product_id);
            return [
              product ? picture(product) : "",
              i.product_name ?? i.name ?? product?.name,
              money(price),
              i.quantity,
              money(price * i.quantity),
            ];
          }),
        ),
        el("h2", "", "Total · " + money(o.total)),
      );
      const print = (label) =>
        btn(label, () => {
          document.body.classList.toggle(
            "invoiceOnly",
            label === "Print invoice",
          );
          window.print();
        });
      actions.replaceChildren(
        link("All orders", "orders.html?" + query),
        btn("Refresh", () => location.reload()),
        print("Print order"),
        print("Print invoice"),
        btn("Export CSV", () =>
          download("order-" + id, [
            ["Order", "Product", "Unit price", "Quantity", "Total"],
            ...o.items.map((i) => [
              id,
              i.product_name,
              i.price,
              i.quantity,
              i.price * i.quantity,
            ]),
          ]),
        ),
      );
      main.replaceChildren(
        progress,
        controls,
        invoice,
        div(
          "actions",
          btn("Copy order number", () => copy(String(id))),
          btn("Copy shipping address", () => copy(o.shipping_address)),
        ),
      );
    }
    draw(order);
  });
