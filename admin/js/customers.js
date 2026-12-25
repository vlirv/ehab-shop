// MODULE A3 · Owner: Mouen
if (requireAdmin())
  start(async () => {
    const [people, history] = await Promise.all([customers(), orders()]);
    const records = people.map((c) => {
      const list = history
        .filter((o) => String(o.user_id ?? o.user?.id) === String(c.id))
        .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
      return { ...c, list, spent: sum(list.filter(paid), (o) => o.total) };
    });
    function open(c) {
      modal(
        c.name,
        note(c.email),
        btn("Copy email", () => copy(c.email)),
        note("Joined " + formatDate(c.created_at)),
        el("h3", "", money(c.spent) + " spent"),
        ...c.list.map((o) =>
          link(
            "#" +
              o.id +
              " · " +
              formatDate(o.created_at) +
              " · " +
              money(o.total) +
              " · " +
              o.status,
            orderURL(o),
            "record",
          ),
        ),
      );
    }
    const search = input("Name or email", "search"),
      from = input("Joined from", "date"),
      until = input("Joined through", "date"),
      min = input("Minimum orders", "number"),
      sort = select("Sort", ["Newest", "Name", "Most orders", "Highest spend"]);
    const tools = div(
      "filters",
      search,
      labeled("Joined from", from),
      labeled("Through", until),
      min,
      sort,
    );
    const list = div("");
    const show = pager(list, (rows) =>
      table(
        ["ID", "Customer", "Email", "Joined", "Orders", "Spent", "Last order"],
        rows.map((c) => [
          c.id,
          btn(c.name, () => open(c), "editable"),
          c.email,
          formatDate(c.created_at),
          c.orders_count,
          money(c.spent),
          formatDate(c.list[0]?.created_at),
        ]),
        "No matching customers.",
      ),
    );
    let filtered;
    function draw() {
      filtered = records.filter(
        (c) =>
          includes(search.value, c.name, c.email) &&
          c.orders_count >= Number(min.value) &&
          (!from.value || c.created_at.slice(0, 10) >= from.value) &&
          (!until.value || c.created_at.slice(0, 10) <= until.value),
      );
      filtered.sort(
        (a, b) =>
          [
            Date.parse(b.created_at) - Date.parse(a.created_at),
            a.name.localeCompare(b.name),
            b.orders_count - a.orders_count,
            b.spent - a.spent,
          ][sort.selectedIndex],
      );
      show(filtered, true);
    }
    tools.oninput = draw;
    actions.append(btn("Export CSV", () => customerCSV(filtered)));
    main.replaceChildren(
      div(
        "panel stack",
        tools,
        note(
          "Spending includes paid, shipped and delivered orders only. Open a name for order history.",
        ),
        list,
      ),
    );
    draw();
    const c = records.find((c) => c.id === +query.get("id"));
    if (c) open(c);
  });
