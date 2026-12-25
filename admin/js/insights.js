const dayKey = (d) => d.toISOString().slice(0, 10);
function metrics(records) {
  return div(
    "metrics",
    ...records.map(([title, value, url, symbol, format = String]) => {
      const n = el("strong");
      const card = url ? link(" ", url, "metric") : div("metric");
      card.append(div("line", title, icon(symbol)), n);
      count(n, value, format);
      return card;
    }),
  );
}
function svgNode(tag, attrs) {
  const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}
function statusChart(list) {
  const chart = svgNode("svg", { viewBox: "0 0 120 120", "aria-hidden": true });
  const legend = div("legend");
  let offset = 0;
  for (const state of states) {
    const n = list.filter((o) => o.status === state).length;
    const percent = list.length ? (n * 100) / list.length : 0;
    const arc = svgNode("circle", {
      cx: 60,
      cy: 60,
      r: 48,
      pathLength: 100,
      "stroke-dasharray": Math.max(0, percent - 0.8) + " 100",
      "stroke-dashoffset": -offset,
      class: state,
    });
    offset += percent;
    if (n) chart.append(arc);
    const row = link(
      el("span", "", state),
      "orders.html?status=" + state,
      "legendRow " + state,
    );
    row.title = n + " orders · " + Math.round(percent) + "%";
    row.append(el("b", "", n));
    legend.append(row);
  }
  const ring = div(
    "donut",
    chart,
    div("", el("strong", "", list.length), note("Orders")),
  );
  return panel("Order status", div("distribution", ring, legend));
}
function trend(list, interval = "Daily", isRevenue = true, range = []) {
  if (!list.length)
    return panel("Sales trend", note("No orders in this period."));
  const buckets = new Map();
  const keyFor = (date) => {
    const d = new Date(date);
    if (interval === "Weekly")
      d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return dayKey(d).slice(0, interval === "Monthly" ? 7 : 10);
  };
  const dates = list.map((o) => o.created_at.slice(0, 10)).sort();
  const start = new Date(range[0] || dates[0]),
    end = new Date(range[1] || dates.at(-1));
  if (end - start < 86400000 * 730)
    for (let d = start; d <= end; d.setUTCDate(d.getUTCDate() + 1))
      buckets.set(keyFor(d), 0);
  for (const o of list) {
    const k = keyFor(o.created_at);
    const amount = isRevenue ? (paid(o) ? Number(o.total) : 0) : 1;
    buckets.set(k, (buckets.get(k) || 0) + amount);
  }
  const points = [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b));
  const max = Math.max(1, ...buckets.values());
  const chart = div("chart");
  const fmt = isRevenue ? money : String;
  const hint = note("Select a column for details");
  for (const [k, v] of points) {
    const svg = svgNode("svg", {
      viewBox: "0 0 20 100",
      preserveAspectRatio: "none",
      "aria-hidden": true,
    });
    const h = Math.max(1, (v / max) * 98);
    svg.append(
      svgNode("rect", { x: 0, y: 100 - h, width: 20, height: h, rx: 1 }),
    );
    const b = btn(svg, () => show(), "column");
    const label = k + " · " + fmt(v);
    const show = () => (hint.textContent = label);
    b.setAttribute("aria-label", label);
    b.title = label;
    b.onfocus = b.onmouseenter = show;
    chart.append(div("bar", b, el("small", "", k.slice(5))));
  }
  return div(
    "stack",
    div(
      "line",
      el("strong", "big", fmt(sum(points, (p) => p[1]))),
      note(interval + " · UTC"),
    ),
    chart,
    hint,
  );
}
function ranking(list, field, value, format, limit = 5) {
  const totals = new Map();
  for (const row of list) {
    const name = field(row);
    totals.set(name, (totals.get(name) || 0) + Number(value(row)));
  }
  return [...totals]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([k, v]) => div("record line", k, el("strong", "", format(v))));
}
function best(list) {
  return ranking(
    list.filter(paid).flatMap((o) => o.items),
    (i) => i.product_name,
    (i) => i.quantity,
    (n) => n + " sold",
  );
}
function recent(list) {
  return table(
    ["Order", "Customer", "Date", "Status", "Total"],
    list
      .slice(0, 5)
      .map((o) => [
        link("#" + o.id, orderURL(o)),
        o.user?.name,
        formatDate(o.created_at),
        badge(o.status),
        money(o.total),
      ]),
  );
}
function reportRange(list, render) {
  const presets = select("Period", [
    "All time",
    "Today",
    "Last 7 days",
    "Last 30 days",
    "This month",
    "Custom",
  ]);
  const from = input("From", "date"),
    to = input("Through", "date");
  const tools = div(
    "filters",
    labeled("Period", presets),
    labeled("From", from),
    labeled("Through", to),
  );
  const update = () => {
    to.min = from.value;
    from.max = to.value;
    const rows = list.filter(
      (o) =>
        (!from.value || o.created_at.slice(0, 10) >= from.value) &&
        (!to.value || o.created_at.slice(0, 10) <= to.value),
    );
    render(rows, [from.value, to.value]);
  };
  presets.onchange = () => {
    const d = new Date();
    from.value = to.value = "";
    if (presets.selectedIndex > 0 && presets.selectedIndex < 5) {
      to.value = dayKey(d);
      if (presets.selectedIndex === 4) d.setUTCDate(1);
      else d.setUTCDate(d.getUTCDate() - [0, 0, 6, 29][presets.selectedIndex]);
      from.value = dayKey(d);
    }
    update();
  };
  from.onchange = to.onchange = () => {
    presets.value = "Custom";
    update();
  };
  update();
  return tools;
}
