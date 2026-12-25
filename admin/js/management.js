const main = one("main"),
  actions = one("#actions"),
  drawer = one("#drawer"),
  page = document.body.dataset.page;
const query = new URLSearchParams(location.search);
const states = ["pending", "paid", "shipped", "delivered", "cancelled"];
const routes = {
  index: "Dashboard",
  products: "Products",
  categories: "Categories",
  inventory: "Inventory",
  orders: "Orders",
  customers: "Customers",
  analytics: "Analytics",
  reports: "Reports",
  notifications: "Notifications",
  settings: "Settings",
};
const icons = {
  index: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  products: "M12 2 22 7v10l-10 5-10-5V7zM2 7l10 5 10-5M12 12v10M7 4.5l10 5",
  categories: "M3 3h9l10 10-9 9L3 12zM8 7v1",
  inventory: "M3 9h18v12H3zM2 4h20v5H2zM9 13h6",
  orders: paths.bag,
  customers:
    "M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q6 4 0 7M18 14q4 2 3 7",
  analytics: "M4 21V11M12 21V3M20 21V7",
  reports: "M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6",
  notifications: "M3 18h18l-2-4V9a7 7 0 0 0-14 0v5zM10 21h4",
  settings: paths.filter,
  store: "M13 4h7v7M20 4 9 15M10 5H4v15h15v-6",
  logout: "M10 3H4v18h6M9 12h13l-5-5M22 12l-5 5",
  plus: "M4 12h16M12 4v16",
  down: "M12 3v12l-5-5M12 15l5-5M4 16v5h16v-5",
  cash: "M2 5h20v14H2zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
};
Object.assign(paths, icons);
const icon = (name) => {
  const span = el("span", "glyph");
  paint(span, name);
  return span;
};
const div = (cls, ...nodes) => el("div", cls, ...nodes);
const note = (text) => el("p", "muted", text);
const btn = (text, fn, cls = "soft") => button(text, fn, cls);
const badge = (status) => el("span", "badge " + status, status);
const panel = (title, ...nodes) =>
  el("section", "panel", el("h2", "", title), ...nodes);
const pref = (k, fallback = "") =>
  localStorage.getItem("ehab-admin-" + k) ?? fallback;
const savePref = (k, v) => localStorage.setItem("ehab-admin-" + k, v);
const orderURL = (o) => "order.html?id=" + o.id;
const editURL = (p) => "product-form.html?id=" + p.id;
const stockType = (p) =>
  p.stock < 1 ? "out" : p.stock < 5 ? "low" : "available";
const stockBadge = (p) =>
  el(
    "span",
    "badge " + stockType(p),
    { out: "Out of stock", low: "Low stock", available: "In stock" }[
      stockType(p)
    ],
  );
const paid = (o) => ["paid", "shipped", "delivered"].includes(o.status);
const sum = (rows, fn) =>
  rows.reduce((total, row) => total + Number(fn(row)), 0);
const includes = (term, ...values) =>
  values.join(" ").toLowerCase().includes(term.toLowerCase().trim());
let profile,
  toastTimer,
  loading = false;
function notify(text, error = false) {
  const box = one("#toast") || one("#message");
  if (drawer?.open) drawer.append(box);
  else if (box.id === "toast") document.body.append(box);
  box.textContent = text;
  box.classList.toggle("error", error);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (box.textContent = ""), 5500);
}
function modal(title, ...nodes) {
  one("#dialogTitle").textContent = title;
  one("#inside").replaceChildren(...nodes);
  if (!drawer.open) drawer.showModal();
  one("input:not([type=checkbox])", drawer)?.focus();
}
function message(text, error = false) {
  const box = one("#message");
  box.textContent = text;
  box.classList.toggle("error", error);
}
async function runTask(task) {
  if (loading) return;
  loading = true;
  const focus = document.activeElement;
  const area = drawer?.open ? one("#inside") : main;
  const before = area.closest("dialog")?.querySelector(".close");
  if (before) before.disabled = true;
  area.inert = true;
  message("Saving…");
  try {
    const result = await task();
    message("");
    if (result) notify(result);
  } catch (error) {
    fieldErrors(error);
    message(error.message, true);
    notify(error.message, true);
  } finally {
    loading = false;
    if (before) before.disabled = false;
    area.inert = false;
    if (focus?.isConnected && !drawer?.open)
      focus.focus({ preventScroll: true });
  }
}
const cache = new Map();
// The API paginates products and orders. Collect the full result before computing totals.
async function pages(path) {
  const records = [];
  let current = 1,
    result;
  do {
    result = await api(
      path +
        (path.includes("?") ? "&" : "?") +
        "per_page=100&page=" +
        current++,
    );
    records.push(...result.data);
  } while (current <= Number(result.last_page));
  return records;
}
function read(path) {
  if (!cache.has(path)) {
    const promise = ["/products", "/admin/orders"].includes(path)
      ? pages(path)
      : api(path);
    cache.set(
      path,
      promise.catch((error) => {
        cache.delete(path);
        throw error;
      }),
    );
  }
  return cache.get(path);
}
const products = () => read("/products"),
  orders = () => read("/admin/orders"),
  customers = () => read("/admin/customers"),
  categories = () => read("/categories");
function input(label, type = "text", value = "") {
  const field = el("input");
  field.type = type;
  field.value = value;
  field.placeholder = label;
  field.setAttribute("aria-label", label);
  if (type === "number") field.min = 0;
  return field;
}
function select(label, options, value) {
  const field = el("select");
  field.setAttribute("aria-label", label);
  for (const option of options) {
    const [v, text] = Array.isArray(option) ? option : [option, option];
    field.add(new Option(text, v));
  }
  if (value != null) field.value = value;
  return field;
}
function labeled(title, field) {
  return el("label", "", title, field);
}
function table(headers, rows, empty = "No matching records.") {
  if (!rows.length) return note(empty);
  const head = el(
    "thead",
    "",
    el("tr", "", ...headers.map((h) => el("th", "", h))),
  );
  const body = el("tbody");
  for (const row of rows)
    body.append(
      el(
        "tr",
        "",
        ...row.map((v, i) => {
          const cell = el("td", "", v ?? "—");
          cell.dataset.label = headers[i];
          return cell;
        }),
      ),
    );
  const scroll = div("scroll", el("table", "", head, body));
  scroll.tabIndex = 0;
  return scroll;
}
function pager(root, render) {
  let current =
    page === "orders" ? Math.max(1, parseInt(query.get("page"), 10) || 1) : 1;
  const size = select(
    "Rows per page",
    [5, 10, 20, 50, 100],
    pref("size", "10"),
  );
  const update = (rows, reset = false) => {
    if (reset) current = 1;
    const n = +size.value,
      last = Math.max(1, Math.ceil(rows.length / n));
    current = Math.min(last, current);
    if (page === "orders") {
      query.set("page", current);
      if (location.protocol !== "file:")
        history.replaceState(null, "", "?" + query);
    }
    const prev = btn("Previous", () => {
      current--;
      update(rows);
    });
    const next = btn("Next", () => {
      current++;
      update(rows);
    });
    prev.disabled = current === 1;
    next.disabled = current >= last;
    size.onchange = () => update(rows, true);
    root.replaceChildren(
      render(rows.slice((current - 1) * n, current * n)),
      div(
        "line pager",
        rows.length + " results",
        labeled("Rows", size),
        prev,
        current + " / " + last,
        next,
      ),
    );
  };
  return update;
}
function download(name, rows) {
  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          let s = String(value ?? "");
          if (/^[\s\u0000-\u001f]*[=+@-]|^[\t\r\n]/.test(s)) s = "'" + s;
          return '"' + s.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const a = link("", url);
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
const productCSV = (list) =>
  download("products", [
    ["ID", "Name", "Category", "Price LYD", "Stock", "Image", "Description"],
    ...list.map((p) => [
      p.id,
      p.name,
      p.category?.name,
      p.price,
      p.stock,
      p.image_url,
      p.description,
    ]),
  ]);
const orderCSV = (list) =>
  download("orders", [
    ["ID", "Customer", "Email", "Date", "Items", "Total LYD", "Status"],
    ...list.map((o) => [
      o.id,
      o.user?.name,
      o.user?.email,
      o.created_at,
      sum(o.items, (i) => i.quantity),
      o.total,
      o.status,
    ]),
  ]);
const customerCSV = (list) =>
  download("customers", [
    ["ID", "Name", "Email", "Joined", "Orders"],
    ...list.map((c) => [c.id, c.name, c.email, c.created_at, c.orders_count]),
  ]);
function copy(text) {
  navigator.clipboard
    ?.writeText(text)
    .then(() => notify("Copied"))
    .catch(() => prompt("Copy this value", text)) ??
    prompt("Copy this value", text);
}
function startTaskLink(text, href) {
  const a = link(text, href, "btn");
  a.prepend(icon("plus"));
  return a;
}
function palette() {
  const search = input("Search products, orders, people and pages", "search");
  const results = div("results");
  modal("Search store", search, results);
  let records = Object.entries(routes).map(([k, v]) => [v, k + ".html"]);
  function draw() {
    const rows = records
      .filter(([name]) => includes(search.value, name))
      .slice(0, 40);
    results.replaceChildren(
      ...rows.map(([text, url]) => link(text, url, "record")),
    );
    if (!rows.length) results.append(note("No matches."));
  }
  search.oninput = draw;
  search.onkeydown = (e) => {
    if (e.key === "Enter") one("a", results)?.click();
  };
  draw();
  const status = note("Loading store records…");
  results.before(status);
  Promise.all([products(), customers(), orders(), categories()])
    .then(([ps, cs, os, gs]) => {
      records.push(
        ...ps.map((p) => ["Product · " + p.name, editURL(p)]),
        ...cs.map((c) => [
          "Customer · " + c.name + " " + c.email,
          "customers.html?id=" + c.id,
        ]),
        ...os.map((o) => [
          "Order #" + o.id + " · " + o.user?.name,
          orderURL(o),
        ]),
        ...gs.map((g) => [
          "Category · " + g.name,
          "products.html?category=" + g.id,
        ]),
      );
      status.remove();
      draw();
    })
    .catch((e) => (status.textContent = e.message));
}
let alerts = [];
function notices() {
  const list = div("results");
  const refresh = () => {
    const seen = new Set(JSON.parse(pref("seen", "[]")));
    list.replaceChildren(
      ...alerts.map(([id, text, url]) => {
        const a = link(
          text,
          url,
          "record " + (seen.has(id) ? "muted" : "unread"),
        );
        a.onclick = () => {
          seen.add(id);
          savePref("seen", JSON.stringify([...seen]));
        };
        return a;
      }),
    );
    if (!alerts.length)
      list.append(
        note(
          pref("alerts") === "off"
            ? "Notifications are off in Settings."
            : "Nothing needs attention.",
        ),
      );
  };
  const mark = btn("Mark all as read", () => {
    savePref("seen", JSON.stringify(alerts.map((a) => a[0])));
    refresh();
    updateBell();
  });
  const clear = btn("Clear list", () => {
    savePref("hidden", JSON.stringify(alerts.map((a) => a[0])));
    alerts = [];
    refresh();
    updateBell();
  });
  refresh();
  return div("stack", div("actions", mark, clear), list);
}
function updateBell() {
  const seen = JSON.parse(pref("seen", "[]"));
  const count = alerts.filter((a) => !seen.includes(a[0])).length;
  const bell = one("#bell");
  bell.replaceChildren(icon("notifications"));
  if (count) bell.append(el("b", "dot", count));
  bell.setAttribute("aria-label", count + " unread notifications");
}
async function refreshAlerts(force = false) {
  if (pref("alerts") === "off") {
    alerts = [];
    updateBell();
    return;
  }
  if (force) {
    cache.delete("/admin/stats");
    cache.delete("/admin/orders");
  }
  const stats = await read("/admin/stats");
  const pending = cache.has("/admin/orders")
    ? (await orders()).filter((o) => o.status === "pending")
    : (await pages("/admin/orders?status=pending")).filter(
        (o) => o.status === "pending",
      );
  const hidden = JSON.parse(pref("hidden", "[]"));
  alerts = [
    ...pending.map((o) => [
      "o" + o.id,
      "Pending order #" + o.id + " · " + money(o.total),
      orderURL(o),
    ]),
    ...stats.low_stock.map((p) => [
      "p" + p.id + "-" + p.stock,
      p.name + " · " + p.stock + " left",
      editURL(p),
    ]),
  ].filter((a) => !hidden.includes(a[0]));
  updateBell();
}
function shell() {
  const aside = one("#sidebar");
  const brand = link("", "index.html", "brand");
  brand.append(el("b", "logo", el("i"), el("span", "", "Ehab Shop")));
  const active =
    page === "order" ? "orders" : page === "product-form" ? "products" : page;
  aside.append(brand);
  for (const [id, title] of Object.entries(routes)) {
    if (["index", "analytics", "notifications"].includes(id))
      aside.append(
        el(
          "small",
          "group",
          {
            index: "Workspace",
            analytics: "Insights",
            notifications: "Preferences",
          }[id],
        ),
      );
    const a = link(el("span", "", title), id + ".html", "navitem");
    a.title = title;
    a.setAttribute("aria-label", title);
    a.prepend(icon(id));
    if (active === id) a.setAttribute("aria-current", "page");
    aside.append(a);
  }
  const store = link(
    el("span", "", "View store"),
    "../shop/index.html",
    "navitem store",
  );
  store.title = "View store";
  store.prepend(icon("store"));
  const logout = btn(
    el("span", "", "Sign out"),
    () =>
      runTask(async () => {
        await api("/auth/logout", { method: "POST" });
        auth.clear();
        location.replace("login.html");
      }),
    "navitem",
  );
  logout.title = "Sign out";
  logout.prepend(icon("logout"));
  aside.append(store, logout);
  const mobile = matchMedia("(max-width:900px)");
  document.body.classList.toggle("narrow", pref("sidebar") === "small");
  one("#collapse").onclick = () => {
    if (mobile.matches) {
      const menu = aside.cloneNode(true);
      menu.removeAttribute("id");
      menu.className = "mobile";
      one("button", menu).onclick = logout.onclick;
      modal("Navigation", menu);
    } else
      savePref(
        "sidebar",
        document.body.classList.toggle("narrow") ? "small" : "wide",
      );
  };
  const quick = btn(
    icon("plus"),
    () =>
      modal(
        "Quick add",
        startTaskLink("New product", "product-form.html"),
        startTaskLink("New category", "categories.html?new=1"),
      ),
    "icon",
  );
  quick.title = "Quick add";
  quick.setAttribute("aria-label", "Quick add");
  if (page !== "index") one("#find").after(quick);
  const avatar = one("#avatar");
  avatar.textContent = profile.name.slice(0, 1).toUpperCase();
  avatar.title = profile.name;
  one("#find").onclick = palette;
  one("#bell").onclick = () => modal("Notifications", notices());
  updateBell();
  document.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    if (e.key.toLowerCase() === "k" && !drawer.open) {
      e.preventDefault();
      palette();
    }
    if (e.key.toLowerCase() === "s") {
      const form =
        one("dialog[open] form") ||
        (!drawer.open && one("main form[data-save]"));
      if (form) {
        e.preventDefault();
        form.requestSubmit();
      }
    }
  });
}
async function start(render) {
  const timer = setTimeout(
    () => message("The store may be waking up. This can take a minute."),
    4000,
  );
  try {
    profile = await read("/auth/me");
    if (profile.role !== "admin") {
      auth.clear();
      signIn();
      return;
    }
    shell();
    message("");
    await render();
    if (page !== "notifications")
      refreshAlerts().catch(
        () =>
          (one("#bell").onclick = () => location.assign("notifications.html")),
      );
    setInterval(async () => {
      if (document.hidden || loading || drawer.open) return;
      try {
        await refreshAlerts(true);
        if (page === "notifications") main.replaceChildren(notices());
      } catch {
        notify("Could not refresh notifications.", true);
      }
    }, 180000);
    const flash = sessionStorage.getItem("admin-flash");
    if (flash) {
      notify(flash);
      sessionStorage.removeItem("admin-flash");
    }
  } catch (e) {
    message("");
    main.replaceChildren(
      panel(
        "Unable to load",
        note(e.message),
        btn("Retry", () => location.reload()),
        link("Sign in", "login.html", "btn"),
      ),
    );
  } finally {
    clearTimeout(timer);
    if (one("#message").textContent.startsWith("The store")) message("");
  }
}
if (page) {
  const systemTheme = matchMedia("(prefers-color-scheme:dark)");
  systemTheme.addEventListener("change", (event) => {
    if (!localStorage.getItem("theme")) theme(event.matches ? "dark" : "light");
  });
  drawer.addEventListener("close", () => {
    const toast = one("#toast");
    document.body.append(toast);
  });
  if (pref("motion") === "reduce") doc.classList.add("still");
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
}
