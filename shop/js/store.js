// Shared shop controls and customer session
const params = new URLSearchParams(location.search);
const statusBox = one("#status");
const quick = one("#quick"),
  bag = one("#bag"),
  finder = one("#finder");
let noticeTimer;
function notify(text, undo) {
  const bar = one("#notice");
  const parent = one("dialog[open]") || document.body;
  parent.append(bar);
  bar.replaceChildren(text);
  if (undo)
    bar.append(
      button("Undo", () => {
        bar.replaceChildren();
        undo();
      }),
    );
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => bar.replaceChildren(), 6000);
}
async function busy(node, work) {
  if (node.disabled) return;
  const old = node.textContent;
  node.disabled = true;
  node.textContent = "Working…";
  try {
    await work();
  } catch (error) {
    fieldErrors(error);
    notify(error.message);
  } finally {
    node.disabled = false;
    node.textContent = old;
  }
}
function loadPage(work) {
  statusBox.textContent = "Loading…";
  work()
    .then(() => statusBox.replaceChildren())
    .catch((error) =>
      statusBox.replaceChildren(
        error.status === 404 ? "Product not found" : error.message,
        button("Retry", () => loadPage(work)),
      ),
    );
}
function protectedPage(work) {
  if (auth.token()) loadPage(work);
  else signIn();
}
function accountForm(register) {
  const form = one("main form");
  const toggle = one(".toggle", form);
  toggle.setAttribute("aria-pressed", "false");
  toggle.onclick = (e) => {
    const show = form.elements.password.type === "password";
    all("input[name^=password]", form).forEach(
      (input) => (input.type = show ? "text" : "password"),
    );
    e.currentTarget.textContent = show ? "Hide password" : "Show password";
    e.currentTarget.setAttribute("aria-pressed", String(show));
  };
  all("input", form).forEach((input) =>
    input.addEventListener("input", () => {
      const hint = document.getElementById(input.name + "-error");
      if (hint) hint.textContent = "";
      input.removeAttribute("aria-invalid");
    }),
  );
  form.onsubmit = (e) => {
    e.preventDefault();
    all("small", form).forEach((n) => (n.textContent = ""));
    all("input", form).forEach((input) => input.removeAttribute("aria-invalid"));
    if (
      register &&
      form.elements.password.value !== form.elements.password_confirmation.value
    ) {
      const confirmation = form.elements.password_confirmation;
      const hint = document.getElementById("password_confirmation-error");
      confirmation.setAttribute("aria-invalid", "true");
      if (hint) hint.textContent = "Passwords do not match.";
      confirmation.focus();
      return;
    }
    busy(one("button:not(.toggle)", form), async () => {
      const data = await api(register ? "/auth/register" : "/auth/login", {
        method: "POST",
        body: Object.fromEntries(new FormData(form)),
      });
      sessionStorage.setItem(key, data.token);
      sessionStorage.setItem(key + "-name", data.user.name);
      const dest = sessionStorage.getItem("return");
      sessionStorage.removeItem("return");
      location.replace(
        /^(index|product|orders|checkout|cart)\.html([?#]|$)/.test(dest)
          ? dest
          : "index.html",
      );
    });
  };
}
if (auth.token()) {
  for (const a of all(".account")) {
    a.textContent =
      "Hi, " +
      (sessionStorage.getItem(key + "-name") || "there").split(" ")[0] +
      " · Log out";
    a.onclick = (e) => {
      e.preventDefault();
      busy(a, async () => {
        await api("/auth/logout", { method: "POST" });
        auth.clear();
        location.replace("index.html");
      });
    };
  }
}
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
one(".menu").onclick = () => one("#mobile").showModal();
for (const a of all("#mobile a"))
  a.addEventListener("click", () => one("#mobile").close());
const saved = new Set(JSON.parse(localStorage.getItem("saved") || "[]"));
function hearts() {
  for (const n of all("[data-save]")) {
    const on = saved.has(+n.dataset.save);
    n.setAttribute("aria-pressed", on);
    n.setAttribute("aria-label", on ? "Remove from saved" : "Save product");
  }
  one("header .heart").classList.toggle("filled", !!saved.size);
}
function favorite(p) {
  const heart = button(
    "",
    () => {
      if (saved.has(p.id)) saved.delete(p.id);
      else saved.add(p.id);
      localStorage.setItem("saved", JSON.stringify([...saved]));
      hearts();
      move(heart, { scale: [1, 1.35, 1] }, 300);
      if (saved.has(p.id) && !reduced.matches)
        for (let i = 0; i < 7; i++) {
          const dot = el("i", "spark");
          heart.append(dot);
          const a = (i * 2 * Math.PI) / 7;
          const anim = move(
            dot,
            [
              { transform: "translate(0,0)" },
              {
                transform:
                  "translate(" +
                  Math.cos(a) * 30 +
                  "px," +
                  Math.sin(a) * 30 +
                  "px)",
                opacity: 0,
              },
            ],
            500,
          );
          if (anim) anim.onfinish = () => dot.remove();
          else dot.remove();
        }
      document.dispatchEvent(new Event("savedchange"));
    },
    "icon favorite",
  );
  heart.dataset.save = p.id;
  paint(heart, "heart");
  return heart;
}
one("header .heart").onclick = () =>
  location.assign("index.html?saved=1#catalog");
hearts();
// Cache this small group catalogue for filters and suggestions on the current page.
let collection;
function catalogue() {
  if (!collection)
    collection = (async () => {
      const first = await api("/products?per_page=100");
      const list = first.data;
      for (let page = 2; page <= first.last_page; page++)
        list.push(...(await api("/products?per_page=100&page=" + page)).data);
      return list;
    })().catch((err) => {
      collection = null;
      throw err;
    });
  return collection;
}
function productLink(p) {
  return "product.html?id=" + p.id;
}
function price(p) {
  const wrap = el("strong", "price", money(p.price));
  const was = p.description?.match(/@was ([\d.]+)/)?.[1];
  if (+was > p.price) wrap.append(el("del", "", money(was)));
  return wrap;
}
const query = one("input", finder);
let searchTimer;
function suggest() {
  const results = one("div", finder);
  results.textContent = "Searching…";
  clearTimeout(searchTimer);
  searchTimer = setTimeout(async () => {
    try {
      const term = query.value.trim().toLowerCase();
      const matches = (await catalogue())
        .filter((p) => p.name.toLowerCase().includes(term))
        .slice(0, 6);
      if (term !== query.value.trim().toLowerCase()) return;
      results.replaceChildren(
        ...matches.map((p) => {
          const row = link(p.name, productLink(p), "suggest");
          row.prepend(picture(p));
          return row;
        }),
      );
      if (!matches.length) results.textContent = "No products found.";
      else
        results.append(
          link(
            "Show results →",
            "index.html?search=" + encodeURIComponent(term) + "#catalog",
            "btn",
          ),
        );
    } catch (e) {
      results.textContent = e.message;
    }
  }, 200);
}
one("header .search").onclick = () => {
  finder.showModal();
  query.focus();
  suggest();
};
query.oninput = suggest;
query.onkeydown = (e) => {
  if (e.key === "Escape") {
    e.preventDefault();
    finder.close();
  }
  if (e.key === "Enter")
    location.assign(
      "index.html?search=" + encodeURIComponent(query.value) + "#catalog",
    );
};
function quantity(initial, max, change) {
  const limit = Math.max(0, Number(max) || 0);
  let n = change ? Number(initial) : Math.min(limit, Math.max(1, Number(initial) || 1));
  const output = el("output", "", n);
  output.setAttribute("aria-live", "polite");
  const minus = button("−", () => set(n - 1)),
    plus = button("+", () => set(n + 1));
  minus.setAttribute("aria-label", "Decrease quantity");
  plus.setAttribute("aria-label", "Increase quantity");
  function set(value) {
    value = Math.min(limit, Math.max(1, Number(value) || 1));
    if (value === n) return;
    if (change) return change(value);
    n = value;
    output.textContent = n;
    move(
      output,
      [{ transform: "translateY(6px)" }, { transform: "none" }],
      180,
    );
    limits();
  }
  function limits() {
    minus.disabled = n <= 1 || limit === 0;
    plus.disabled = n >= limit;
  }
  limits();
  return el("div", "qty", minus, output, plus);
}
let cartState,
  writing = false;
function hasStockConflict(cart) {
  return cart.items.some((item) => Number(item.quantity) > Number(item.product.stock));
}
function renderBag(cart) {
  if (!cart || !Array.isArray(cart.items))
    throw new Error("The shop returned an invalid bag. Please retry.");
  const before = cartState;
  cartState = cart;
  document.dispatchEvent(new Event("bagchange"));
  const badge = one(".cart b");
  badge.textContent = cart.items.reduce((sum, i) => sum + Number(i.quantity), 0);
  badge.parentElement.setAttribute(
    "aria-label",
    "Shopping bag " + badge.textContent,
  );
  move(badge, { scale: [1, 1.45, 1] }, 350);
  for (const container of all(".basket")) {
    container.replaceChildren();
    if (!cart.items.length) {
      const symbol = el("div", "empty");
      paint(symbol, "bag");
      container.append(
        symbol,
        el("h3", "", "Your bag is empty"),
        link("Continue shopping", "index.html#catalog", "btn"),
      );
      continue;
    }
    cart.items.forEach((i, index) => {
      const p = i.product,
        path = "/cart/" + i.product_id;
      const step = quantity(i.quantity, p.stock, (n) =>
        changeCart(path, "PATCH", { quantity: n }),
      );
      const old = before?.items.find(
        (item) => item.product_id === i.product_id,
      );
      if (old && old.quantity !== i.quantity)
        move(
          one("output", step),
          [{ translate: "0 10px" }, { translate: "0 0" }],
          260,
        );
      const row = el(
        "article",
        "bagrow",
        picture(p),
        el(
          "div",
          "",
          link(p.name, productLink(p)),
          el("p", "", money(p.price)),
          step,
        ),
        el(
          "div",
          "",
          money(i.subtotal),
          button(
            "Remove",
            () => changeCart(path, "DELETE", null, row, i),
            "plain",
          ),
        ),
      );
      if (Number(i.quantity) > Number(p.stock)) {
        const warning = Number(p.stock) > 0
          ? "Only " + p.stock + " available. Reduce the quantity to continue."
          : "Out of stock. Remove this item to continue.";
        step.after(el("p", "", warning));
      }
      container.append(row);
      move(
        row,
        [
          { opacity: 0, transform: "translateX(16px)" },
          { opacity: 1, transform: "none" },
        ],
        300,
        index * 35,
      );
    });
    const total = el("strong");
    container.append(
      el("div", "line", "Subtotal", total),
      hasStockConflict(cart)
        ? el("p", "", "Resolve stock issues before checkout.")
        : link("Checkout →", "checkout.html", "btn"),
      link("View bag", "cart.html", "plain"),
      button(
        "Empty cart",
        () => {
          if (confirm("Remove all items?")) changeCart("/cart", "DELETE");
        },
        "plain",
      ),
    );
    if (location.pathname.endsWith("/cart.html") && container.closest("main"))
      one("a.plain", container).replaceWith(
        link("Continue shopping", "index.html#catalog", "plain"),
      );
    count(total, cart.total, money, before?.total ?? cart.total);
  }
}
async function changeCart(path, method, body, row, removed) {
  if (writing) return false;
  writing = true;
  const controls = all(".basket button");
  const disabled = controls.map((control) => control.disabled);
  controls.forEach((control) => (control.disabled = true));
  try {
    const result = await api(path, { method, body: body || undefined });
    if (row) {
      const height = row.offsetHeight;
      await move(
        row,
        [
          { opacity: 1, height: height + "px" },
          {
            transform: "translateX(60px)",
            opacity: 0,
            height: height + "px",
            offset: 0.55,
          },
          { opacity: 0, height: "0px" },
        ],
        360,
      )?.finished;
    }
    const updated = Array.isArray(result?.items) ? result : await api("/cart");
    renderBag(updated);
    if (removed)
      notify("Removed from bag", () =>
        changeCart("/cart", "POST", {
          product_id: removed.product_id,
          quantity: removed.quantity,
        }),
      );
    return true;
  } catch (e) {
    notify(e.message);
    return false;
  } finally {
    controls.forEach((control, index) => (control.disabled = disabled[index]));
    writing = false;
  }
}
const cartButton = one(".cart");
cartButton.onclick = () => {
  bag.showModal();
  if (!auth.token())
    one(".basket", bag).replaceChildren(
      button("Log in to view your bag", signIn),
    );
  else if (!cartState) loadBag();
};
let pendingBag;
function loadBag() {
  if (pendingBag) return pendingBag;
  all(".basket").forEach((n) => (n.textContent = "Loading…"));
  pendingBag = api("/cart")
    .then((cart) => {
      renderBag(cart);
      return true;
    })
    .catch((e) => {
      all(".basket").forEach((n) =>
        n.replaceChildren(e.message, button("Retry", loadBag)),
      );
      return false;
    })
    .finally(() => (pendingBag = null));
  return pendingBag;
}
if (auth.token() && !location.pathname.endsWith("/checkout.html")) loadBag();
function addButton(p, qty) {
  const add = button(
    p.stock ? "Add to bag" : "Out of stock",
    async () => {
      if (!auth.token()) {
        signIn();
        return;
      }
      if (writing) return;
      const src = add.closest(".tile,.details")?.querySelector("img");
      const start = src?.getBoundingClientRect();
      await busy(add, async () => {
        if (!cartState && !(await loadBag())) return;
        if (
          !(await changeCart("/cart", "POST", {
            product_id: p.id,
            quantity: qty ? Number(one("output", qty).textContent) : 1,
          }))
        )
          return;
        if (quick.open) quick.close();
        if (start && !reduced.matches) {
          const end = cartButton.getBoundingClientRect(),
            fly = src.cloneNode();
          fly.className = "fly";
          document.body.append(fly);
          const animation = move(
            fly,
            [
              { transform: "translate(" + start.x + "px," + start.y + "px)" },
              {
                transform:
                  "translate(" + end.x + "px," + end.y + "px) scale(.18)",
                opacity: 0,
              },
            ],
            680,
          );
          if (animation) animation.onfinish = () => fly.remove();
          else fly.remove();
        }
        notify("✓ Added to your bag");
        add.textContent = "✓ Added";
        await move(add, { scale: [0.94, 1.04, 1] }, 480)?.finished;
      });
    },
    "add",
  );
  add.disabled = !p.stock;
  return add;
}
function specs(p) {
  const sections = (p.description || "").split("@was")[0].trim().split("## ");
  const intro = sections.shift();
  return [
    el("p", "", intro),
    ...sections.map((s) => {
      const [title, ...lines] = s.trim().split("\n");
      return el(
        "details",
        "",
        el("summary", "", title),
        el("p", "", lines.join("\n")),
      );
    }),
  ];
}
function showProduct(p, container, preview = false) {
  const qty = quantity(1, p.stock);
  const photo = picture(p);
  photo.loading = "eager";
  const zoom = button(photo, () => zoom.classList.toggle("zoomed"), "zoom");
  zoom.setAttribute("aria-label", "Toggle image zoom");
  const [intro, ...more] = specs(p);
  const info = el(
    "div",
    "info",
    el("small", "", p.category?.name || "Tech"),
    el(preview ? "h2" : "h1", "", p.name),
    price(p),
    intro,
    el("p", "", p.stock ? p.stock + " in stock" : "Out of stock"),
    el("div", "buy", ...(p.stock ? [qty] : []), addButton(p, qty), favorite(p)),
    ...(preview ? [link("Full product details →", productLink(p))] : more),
  );
  container.replaceChildren(el("article", "details", zoom, info));
  hearts();
  all(".info>*", container).forEach((n, i) =>
    move(
      n,
      [
        { opacity: 0, translate: "0 8px" },
        { opacity: 1, translate: "0 0" },
      ],
      350,
      Math.min(i, 6) * 35,
    ),
  );
}
function previewProduct(p, img) {
  const before = img.getBoundingClientRect();
  showProduct(p, one("div", quick), true);
  quick.showModal();
  const target = one("img", quick),
    after = target.getBoundingClientRect();
  move(
    target,
    [
      {
        transform:
          "translate(" +
          (before.left - after.left) +
          "px," +
          (before.top - after.top) +
          "px) scale(" +
          before.width / after.width +
          ")",
        transformOrigin: "top left",
      },
      { transform: "none", transformOrigin: "top left" },
    ],
    480,
  );
}
