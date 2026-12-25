// MODULE A4 · Owner: Mouen
if (requireAdmin())
  start(async () => {
    const list = await orders();
    const status = select(
      "Status",
      [["", "All statuses"], ...states],
      query.get("status") || "",
    );
    const search = input(
        "Order ID or customer",
        "search",
        query.get("q") || "",
      ),
      from = input("From", "date", query.get("from") || ""),
      until = input("Through", "date", query.get("until") || "");
    const filters = div(
      "filters",
      search,
      status,
      labeled("From", from),
      labeled("Through", until),
    );
    const box = div("");
    let filtered;
    const show = pager(box, (rows) =>
      table(
        ["Order", "Customer", "Email", "Date", "Items", "Total", "Status", ""],
        rows.map((o) => [
          link("#" + o.id, orderURL(o) + "&" + query),
          o.user?.name,
          o.user?.email,
          formatDate(o.created_at),
          sum(o.items, (i) => i.quantity),
          money(o.total),
          badge(o.status),
          link("Manage", orderURL(o) + "&" + query, "btn soft"),
        ]),
      ),
    );
    function draw(reset = true) {
      for (const [k, v] of Object.entries({
        status: status.value,
        q: search.value,
        from: from.value,
        until: until.value,
      }))
        query.set(k, v);
      if (location.protocol !== "file:")
        history.replaceState(null, "", "?" + query);
      filtered = list.filter(
        (o) =>
          (!status.value || status.value === o.status) &&
          includes(search.value, "#" + o.id, o.user?.name, o.user?.email) &&
          (!from.value || o.created_at.slice(0, 10) >= from.value) &&
          (!until.value || o.created_at.slice(0, 10) <= until.value),
      );
      show(filtered, reset);
    }
    filters.oninput = () => draw();
    actions.append(btn("Export CSV", () => orderCSV(filtered)));
    main.replaceChildren(div("panel stack", filters, box));
    draw(false);
  });
