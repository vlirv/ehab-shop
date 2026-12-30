// Shared shop controls and customer session
// Share account, search, product preview, and cart behavior across the customer pages.
// Declare params to hold a value used below.
const params = new URLSearchParams(location.search);
// Declare statusBox to find the matching HTML element.
const statusBox = one("#status");
// Declare quick to find the matching HTML element.
const quick = one("#quick"),
  // Update bag with the value from this expression.
  bag = one("#bag"),
  // Update finder with the value from this expression.
  finder = one("#finder");
// Initialize noticeTimer to hold a value used below.
let noticeTimer;
// Show brief feedback and offer an undo action when supplied.
// Define notify so this behavior can be called by name.
function notify(text, undo) {
  // Declare bar to find the matching HTML element.
  const bar = one("#notice");
  // Declare parent to find the matching HTML element.
  const parent = one("dialog[open]") || document.body;
  // Update the selected element’s child nodes.
  parent.append(bar);
  // Update the selected element’s child nodes.
  bar.replaceChildren(text);
  // Run the following action only when this condition is true.
  if (undo)
    // Update the selected element’s child nodes.
    bar.append(
      // Call button with the supplied arguments.
      button("Undo", () => {
        // Update the selected element’s child nodes.
        bar.replaceChildren();
        // Call undo with the supplied arguments.
        undo();
      // Close the current block, list, or call.
      }),
    // Close the current block, list, or call.
    );
  // Call clearTimeout with the supplied arguments.
  clearTimeout(noticeTimer);
  // Update the selected element’s child nodes.
  noticeTimer = setTimeout(() => bar.replaceChildren(), 6000);
// Close the current block, list, or call.
}
// Define busy so this behavior can be called by name.
async function busy(node, work) {
  // Run the following action only when this condition is true.
  if (node.disabled) return;
  // Declare old to hold a value used below.
  const old = node.textContent;
  // Update node.disabled with the value from this expression.
  node.disabled = true;
  // Read or update the visible text on the selected element.
  node.textContent = "Working…";
  // Run the operation here so failures can be handled below.
  try {
    // Continue the current expression, supplying this part to the surrounding statement.
    await work();
  // Close the current block or expression and continue the statement.
  } catch (error) {
    // Call fieldErrors with the supplied arguments.
    fieldErrors(error);
    // Call notify with the supplied arguments.
    notify(error.message);
  // Close the current block or expression and continue the statement.
  } finally {
    // Update node.disabled with the value from this expression.
    node.disabled = false;
    // Read or update the visible text on the selected element.
    node.textContent = old;
  // Close the current block, list, or call.
  }
// Close the current block, list, or call.
}
// Run a page task and show an error in the page status area if it fails.
// Define loadPage so this behavior can be called by name.
function loadPage(work) {
  // Read or update the visible text on the selected element.
  statusBox.textContent = "Loading…";
  // Call work with the supplied arguments.
  work()
    // Update the selected element’s child nodes.
    .then(() => statusBox.replaceChildren())
    // Handle a failure from the preceding operation.
    .catch((error) =>
      // Update the selected element’s child nodes.
      statusBox.replaceChildren(
        // Update error.status with the value from this expression.
        error.status === 404 ? "Product not found" : error.message,
        // Call button with the supplied arguments.
        button("Retry", () => loadPage(work)),
      // Close the current block, list, or call.
      ),
    // Close the current block, list, or call.
    );
// Close the current block, list, or call.
}
// Check the customer session before loading a page that requires login.
// Define protectedPage so this behavior can be called by name.
function protectedPage(work) {
  // Run the following action only when this condition is true.
  if (auth.token()) loadPage(work);
  // Handle the alternative when the preceding condition is false.
  else signIn();
// Close the current block, list, or call.
}
// Reuse one form workflow for registration and login.
// Define accountForm so this behavior can be called by name.
function accountForm(register) {
  // Declare form to find the matching HTML element.
  const form = one("main form");
  // Declare toggle to find the matching HTML element.
  const toggle = one(".toggle", form);
  // Call toggle.setAttribute with the supplied arguments.
  toggle.setAttribute("aria-pressed", "false");
  // Connect this browser event to the function that handles it.
  toggle.onclick = (e) => {
    // Declare show to hold a value used below.
    const show = form.elements.password.type === "password";
    // Call all with the supplied arguments.
    all("input[name^=password]", form).forEach(
      // Continue the current expression, supplying this part to the surrounding statement.
      (input) => (input.type = show ? "text" : "password"),
    // Close the current block, list, or call.
    );
    // Read or update the visible text on the selected element.
    e.currentTarget.textContent = show ? "Hide password" : "Show password";
    // Call e.currentTarget.setAttribute with the supplied arguments.
    e.currentTarget.setAttribute("aria-pressed", String(show));
  // Close the current block, list, or call.
  };
  // Call all with the supplied arguments.
  all("input", form).forEach((input) =>
    // Connect this browser event to the function that handles it.
    input.addEventListener("input", () => {
      // Declare hint to hold a value used below.
      const hint = document.getElementById(input.name + "-error");
      // Run the following action only when this condition is true.
      if (hint) hint.textContent = "";
      // Call input.removeAttribute with the supplied arguments.
      input.removeAttribute("aria-invalid");
    // Close the current block, list, or call.
    }),
  // Close the current block, list, or call.
  );
  // Connect this browser event to the function that handles it.
  form.onsubmit = (e) => {
    // Prevent the browser’s default action so this handler can take over.
    e.preventDefault();
    // Read or update the visible text on the selected element.
    all("small", form).forEach((n) => (n.textContent = ""));
    // Call all with the supplied arguments.
    all("input", form).forEach((input) => input.removeAttribute("aria-invalid"));
    // Run the following action only when this condition is true.
    if (
      // Continue the current expression, supplying this part to the surrounding statement.
      register &&
      // Continue the current expression, supplying this part to the surrounding statement.
      form.elements.password.value !== form.elements.password_confirmation.value
    // Close the current block, list, or call.
    ) {
      // Declare confirmation to hold a value used below.
      const confirmation = form.elements.password_confirmation;
      // Declare hint to hold a value used below.
      const hint = document.getElementById("password_confirmation-error");
      // Call confirmation.setAttribute with the supplied arguments.
      confirmation.setAttribute("aria-invalid", "true");
      // Run the following action only when this condition is true.
      if (hint) hint.textContent = "Passwords do not match.";
      // Call confirmation.focus with the supplied arguments.
      confirmation.focus();
      // Exit this function and pass any result back to its caller.
      return;
    // Close the current block, list, or call.
    }
    // Call busy with the supplied arguments.
    busy(one("button:not(.toggle)", form), async () => {
      // Choose the authentication endpoint based on which form opened this workflow.
      // Declare data to read the API response.
      const data = await api(register ? "/auth/register" : "/auth/login", {
        // Set the method property on the current object.
        method: "POST",
        // Set the body property on the current object.
        body: Object.fromEntries(new FormData(form)),
      // Close the current block, list, or call.
      });
      // Read or change a value stored for this browser tab.
      sessionStorage.setItem(key, data.token);
      // Read or change a value stored for this browser tab.
      sessionStorage.setItem(key + "-name", data.user.name);
      // Declare dest to hold a value used below.
      const dest = sessionStorage.getItem("return");
      // Read or change a value stored for this browser tab.
      sessionStorage.removeItem("return");
      // Call location.replace with the supplied arguments.
      location.replace(
        // Continue the current expression, supplying this part to the surrounding statement.
        /^(index|product|orders|checkout|cart)\.html([?#]|$)/.test(dest)
          // Continue the current expression, supplying this part to the surrounding statement.
          ? dest
          // Continue the current expression, supplying this part to the surrounding statement.
          : "index.html",
      // Close the current block, list, or call.
      );
    // Close the current block, list, or call.
    });
  // Close the current block, list, or call.
  };
// Close the current block, list, or call.
}
// Run the following action only when this condition is true.
if (auth.token()) {
  // Repeat the following logic for each matching item or iteration.
  for (const a of all(".account")) {
    // Read or update the visible text on the selected element.
    a.textContent =
      // Continue the current expression, supplying this part to the surrounding statement.
      "Hi, " +
      // Read or change a value stored for this browser tab.
      (sessionStorage.getItem(key + "-name") || "there").split(" ")[0] +
      // Continue the current expression, supplying this part to the surrounding statement.
      " · Log out";
    // Connect this browser event to the function that handles it.
    a.onclick = (e) => {
      // Prevent the browser’s default action so this handler can take over.
      e.preventDefault();
      // Call busy with the supplied arguments.
      busy(a, async () => {
        // Send this request through the shared API helper and wait for its response.
        await api("/auth/logout", { method: "POST" });
        // Call auth.clear with the supplied arguments.
        auth.clear();
        // Call location.replace with the supplied arguments.
        location.replace("index.html");
      // Close the current block, list, or call.
      });
    // Close the current block, list, or call.
    };
  // Close the current block, list, or call.
  }
// Close the current block, list, or call.
}
// Connect this browser event to the function that handles it.
window.addEventListener("pageshow", (e) => {
  // Run the following action only when this condition is true.
  if (e.persisted) location.reload();
// Close the current block, list, or call.
});
// Connect this browser event to the function that handles it.
one(".menu").onclick = () => one("#mobile").showModal();
// Repeat the following logic for each matching item or iteration.
for (const a of all("#mobile a"))
  // Connect this browser event to the function that handles it.
  a.addEventListener("click", () => one("#mobile").close());
// Declare saved to hold a value used below.
const saved = new Set(JSON.parse(localStorage.getItem("saved") || "[]"));
// Update the appearance of saved-product controls.
// Define hearts so this behavior can be called by name.
function hearts() {
  // Repeat the following logic for each matching item or iteration.
  for (const n of all("[data-save]")) {
    // Declare on to hold a value used below.
    const on = saved.has(+n.dataset.save);
    // Call n.setAttribute with the supplied arguments.
    n.setAttribute("aria-pressed", on);
    // Call n.setAttribute with the supplied arguments.
    n.setAttribute("aria-label", on ? "Remove from saved" : "Save product");
  // Close the current block, list, or call.
  }
  // Call one with the supplied arguments.
  one("header .heart").classList.toggle("filled", !!saved.size);
// Close the current block, list, or call.
}
// Build a product control that toggles whether the item is saved.
// Define favorite so this behavior can be called by name.
function favorite(p) {
  // Declare heart to hold a value used below.
  const heart = button(
    // Continue the current expression, supplying this part to the surrounding statement.
    "",
    // Continue the current expression, supplying this part to the surrounding statement.
    () => {
      // Run the following action only when this condition is true.
      if (saved.has(p.id)) saved.delete(p.id);
      // Handle the alternative when the preceding condition is false.
      else saved.add(p.id);
      // Call localStorage.setItem with the supplied arguments.
      localStorage.setItem("saved", JSON.stringify([...saved]));
      // Call hearts with the supplied arguments.
      hearts();
      // Call move with the supplied arguments.
      move(heart, { scale: [1, 1.35, 1] }, 300);
      // Run the following action only when this condition is true.
      if (saved.has(p.id) && !reduced.matches)
        // Repeat the following logic for each matching item or iteration.
        for (let i = 0; i < 7; i++) {
          // Declare dot to hold a value used below.
          const dot = el("i", "spark");
          // Update the selected element’s child nodes.
          heart.append(dot);
          // Declare a to hold a value used below.
          const a = (i * 2 * Math.PI) / 7;
          // Declare anim to hold a value used below.
          const anim = move(
            // Continue the current expression, supplying this part to the surrounding statement.
            dot,
            // Continue the current expression, supplying this part to the surrounding statement.
            [
              // Continue the current expression, supplying this part to the surrounding statement.
              { transform: "translate(0,0)" },
              // Continue the current expression, supplying this part to the surrounding statement.
              {
                // Set the transform property on the current object.
                transform:
                  // Continue the current expression, supplying this part to the surrounding statement.
                  "translate(" +
                  // Call Math.cos with the supplied arguments.
                  Math.cos(a) * 30 +
                  // Continue the current expression, supplying this part to the surrounding statement.
                  "px," +
                  // Call Math.sin with the supplied arguments.
                  Math.sin(a) * 30 +
                  // Continue the current expression, supplying this part to the surrounding statement.
                  "px)",
                // Set the opacity property on the current object.
                opacity: 0,
              // Close the current block, list, or call.
              },
            // Close the current block, list, or call.
            ],
            // Continue the current expression, supplying this part to the surrounding statement.
            500,
          // Close the current block, list, or call.
          );
          // Run the following action only when this condition is true.
          if (anim) anim.onfinish = () => dot.remove();
          // Handle the alternative when the preceding condition is false.
          else dot.remove();
        // Close the current block, list, or call.
        }
      // Call document.dispatchEvent with the supplied arguments.
      document.dispatchEvent(new Event("savedchange"));
    // Close the current block, list, or call.
    },
    // Continue the current expression, supplying this part to the surrounding statement.
    "icon favorite",
  // Close the current block, list, or call.
  );
  // Update heart.dataset.save with the value from this expression.
  heart.dataset.save = p.id;
  // Call paint with the supplied arguments.
  paint(heart, "heart");
  // Exit this function and pass any result back to its caller.
  return heart;
// Close the current block, list, or call.
}
// Connect this browser event to the function that handles it.
one("header .heart").onclick = () =>
  // Call location.assign with the supplied arguments.
  location.assign("index.html?saved=1#catalog");
// Call hearts with the supplied arguments.
hearts();
// Cache this small group catalogue for filters and suggestions on the current page.
// Initialize collection to hold a value used below.
let collection;
// Load the product collection used by shared shop controls.
// Define catalogue so this behavior can be called by name.
function catalogue() {
  // Run the following action only when this condition is true.
  if (!collection)
    // Update collection with the value from this expression.
    collection = (async () => {
      // Declare first to read the API response.
      const first = await api("/products?per_page=100");
      // Declare list to hold a value used below.
      const list = first.data;
      // Repeat the following logic for each matching item or iteration.
      for (let page = 2; page <= first.last_page; page++)
        // Send this request through the shared API helper and wait for its response.
        list.push(...(await api("/products?per_page=100&page=" + page)).data);
      // Exit this function and pass any result back to its caller.
      return list;
    // Close the current block or expression and continue the statement.
    })().catch((err) => {
      // Update collection with the value from this expression.
      collection = null;
      // Stop this operation and pass the error to its caller.
      throw err;
    // Close the current block, list, or call.
    });
  // Exit this function and pass any result back to its caller.
  return collection;
// Close the current block, list, or call.
}
// Build a product detail link with its ID in the query string.
// Define productLink so this behavior can be called by name.
function productLink(p) {
  // Exit this function and pass any result back to its caller.
  return "product.html?id=" + p.id;
// Close the current block, list, or call.
}
// Build the product price display.
// Define price so this behavior can be called by name.
function price(p) {
  // Declare wrap to hold a value used below.
  const wrap = el("strong", "price", money(p.price));
  // Declare was to hold a value used below.
  const was = p.description?.match(/@was ([\d.]+)/)?.[1];
  // Run the following action only when this condition is true.
  if (+was > p.price) wrap.append(el("del", "", money(was)));
  // Exit this function and pass any result back to its caller.
  return wrap;
// Close the current block, list, or call.
}
// Declare query to find the matching HTML element.
const query = one("input", finder);
// Initialize searchTimer to hold a value used below.
let searchTimer;
// Populate the search dialog with matching products.
// Define suggest so this behavior can be called by name.
function suggest() {
  // Declare results to find the matching HTML element.
  const results = one("div", finder);
  // Read or update the visible text on the selected element.
  results.textContent = "Searching…";
  // Call clearTimeout with the supplied arguments.
  clearTimeout(searchTimer);
  // Update searchTimer with the value from this expression.
  searchTimer = setTimeout(async () => {
    // Run the operation here so failures can be handled below.
    try {
      // Declare term to hold a value used below.
      const term = query.value.trim().toLowerCase();
      // Declare matches to hold a value used below.
      const matches = (await catalogue())
        // Call .filter with the supplied arguments.
        .filter((p) => p.name.toLowerCase().includes(term))
        // Call .slice with the supplied arguments.
        .slice(0, 6);
      // Run the following action only when this condition is true.
      if (term !== query.value.trim().toLowerCase()) return;
      // Update the selected element’s child nodes.
      results.replaceChildren(
        // Call ...matches.map with the supplied arguments.
        ...matches.map((p) => {
          // Declare row to hold a value used below.
          const row = link(p.name, productLink(p), "suggest");
          // Call row.prepend with the supplied arguments.
          row.prepend(picture(p));
          // Exit this function and pass any result back to its caller.
          return row;
        // Close the current block, list, or call.
        }),
      // Close the current block, list, or call.
      );
      // Run the following action only when this condition is true.
      if (!matches.length) results.textContent = "No products found.";
      // Handle the alternative when the preceding condition is false.
      else
        // Update the selected element’s child nodes.
        results.append(
          // Call link with the supplied arguments.
          link(
            // Continue the current expression, supplying this part to the surrounding statement.
            "Show results →",
            // Continue the current expression, supplying this part to the surrounding statement.
            "index.html?search=" + encodeURIComponent(term) + "#catalog",
            // Continue the current expression, supplying this part to the surrounding statement.
            "btn",
          // Close the current block, list, or call.
          ),
        // Close the current block, list, or call.
        );
    // Close the current block or expression and continue the statement.
    } catch (e) {
      // Read or update the visible text on the selected element.
      results.textContent = e.message;
    // Close the current block, list, or call.
    }
  // Close the current block or expression and continue the statement.
  }, 200);
// Close the current block, list, or call.
}
// Connect this browser event to the function that handles it.
one("header .search").onclick = () => {
  // Call finder.showModal with the supplied arguments.
  finder.showModal();
  // Call query.focus with the supplied arguments.
  query.focus();
  // Call suggest with the supplied arguments.
  suggest();
// Close the current block, list, or call.
};
// Connect this browser event to the function that handles it.
query.oninput = suggest;
// Connect this browser event to the function that handles it.
query.onkeydown = (e) => {
  // Run the following action only when this condition is true.
  if (e.key === "Escape") {
    // Prevent the browser’s default action so this handler can take over.
    e.preventDefault();
    // Call finder.close with the supplied arguments.
    finder.close();
  // Close the current block, list, or call.
  }
  // Run the following action only when this condition is true.
  if (e.key === "Enter")
    // Call location.assign with the supplied arguments.
    location.assign(
      // Continue the current expression, supplying this part to the surrounding statement.
      "index.html?search=" + encodeURIComponent(query.value) + "#catalog",
    // Close the current block, list, or call.
    );
// Close the current block, list, or call.
};
// Build quantity controls and keep the selection within the available range.
// Define quantity so this behavior can be called by name.
function quantity(initial, max, change) {
  // Declare limit to hold a value used below.
  const limit = Math.max(0, Number(max) || 0);
  // Initialize n to hold a value used below.
  let n = change ? Number(initial) : Math.min(limit, Math.max(1, Number(initial) || 1));
  // Declare output to hold a value used below.
  const output = el("output", "", n);
  // Call output.setAttribute with the supplied arguments.
  output.setAttribute("aria-live", "polite");
  // Declare minus to hold a value used below.
  const minus = button("−", () => set(n - 1)),
    // Update plus with the value from this expression.
    plus = button("+", () => set(n + 1));
  // Call minus.setAttribute with the supplied arguments.
  minus.setAttribute("aria-label", "Decrease quantity");
  // Call plus.setAttribute with the supplied arguments.
  plus.setAttribute("aria-label", "Increase quantity");
  // Define set so this behavior can be called by name.
  function set(value) {
    // Update value with the value from this expression.
    value = Math.min(limit, Math.max(1, Number(value) || 1));
    // Run the following action only when this condition is true.
    if (value === n) return;
    // Run the following action only when this condition is true.
    if (change) return change(value);
    // Update n with the value from this expression.
    n = value;
    // Read or update the visible text on the selected element.
    output.textContent = n;
    // Call move with the supplied arguments.
    move(
      // Continue the current expression, supplying this part to the surrounding statement.
      output,
      // Continue the current expression, supplying this part to the surrounding statement.
      [{ transform: "translateY(6px)" }, { transform: "none" }],
      // Continue the current expression, supplying this part to the surrounding statement.
      180,
    // Close the current block, list, or call.
    );
    // Call limits with the supplied arguments.
    limits();
  // Close the current block, list, or call.
  }
  // Define limits so this behavior can be called by name.
  function limits() {
    // Update minus.disabled with the value from this expression.
    minus.disabled = n <= 1 || limit === 0;
    // Update plus.disabled with the value from this expression.
    plus.disabled = n >= limit;
  // Close the current block, list, or call.
  }
  // Call limits with the supplied arguments.
  limits();
  // Exit this function and pass any result back to its caller.
  return el("div", "qty", minus, output, plus);
// Close the current block, list, or call.
}
// Initialize cartState to hold a value used below.
let cartState,
  // Update writing with the value from this expression.
  writing = false;
// Check whether the cart requests more stock than is available.
// Define hasStockConflict so this behavior can be called by name.
function hasStockConflict(cart) {
  // Exit this function and pass any result back to its caller.
  return cart.items.some((item) => Number(item.quantity) > Number(item.product.stock));
// Close the current block, list, or call.
}
// Render cart items, quantities, and stock warnings.
// Define renderBag so this behavior can be called by name.
function renderBag(cart) {
  // Run the following action only when this condition is true.
  if (!cart || !Array.isArray(cart.items))
    // Stop this operation and pass the error to its caller.
    throw new Error("The shop returned an invalid bag. Please retry.");
  // Declare before to hold a value used below.
  const before = cartState;
  // Update cartState with the value from this expression.
  cartState = cart;
  // Call document.dispatchEvent with the supplied arguments.
  document.dispatchEvent(new Event("bagchange"));
  // Declare badge to find the matching HTML element.
  const badge = one(".cart b");
  // Read or update the visible text on the selected element.
  badge.textContent = cart.items.reduce((sum, i) => sum + Number(i.quantity), 0);
  // Call badge.parentElement.setAttribute with the supplied arguments.
  badge.parentElement.setAttribute(
    // Continue the current expression, supplying this part to the surrounding statement.
    "aria-label",
    // Read or update the visible text on the selected element.
    "Shopping bag " + badge.textContent,
  // Close the current block, list, or call.
  );
  // Call move with the supplied arguments.
  move(badge, { scale: [1, 1.45, 1] }, 350);
  // Repeat the following logic for each matching item or iteration.
  for (const container of all(".basket")) {
    // Update the selected element’s child nodes.
    container.replaceChildren();
    // Run the following action only when this condition is true.
    if (!cart.items.length) {
      // Declare symbol to hold a value used below.
      const symbol = el("div", "empty");
      // Call paint with the supplied arguments.
      paint(symbol, "bag");
      // Update the selected element’s child nodes.
      container.append(
        // Continue the current expression, supplying this part to the surrounding statement.
        symbol,
        // Call el with the supplied arguments.
        el("h3", "", "Your bag is empty"),
        // Call link with the supplied arguments.
        link("Continue shopping", "index.html#catalog", "btn"),
      // Close the current block, list, or call.
      );
      // Continue the current expression, supplying this part to the surrounding statement.
      continue;
    // Close the current block, list, or call.
    }
    // Call cart.items.forEach with the supplied arguments.
    cart.items.forEach((i, index) => {
      // Declare p to hold a value used below.
      const p = i.product,
        // Update path with the value from this expression.
        path = "/cart/" + i.product_id;
      // Declare step to hold a value used below.
      const step = quantity(i.quantity, p.stock, (n) =>
        // Call changeCart with the supplied arguments.
        changeCart(path, "PATCH", { quantity: n }),
      // Close the current block, list, or call.
      );
      // Declare old to hold a value used below.
      const old = before?.items.find(
        // Continue the current expression, supplying this part to the surrounding statement.
        (item) => item.product_id === i.product_id,
      // Close the current block, list, or call.
      );
      // Run the following action only when this condition is true.
      if (old && old.quantity !== i.quantity)
        // Call move with the supplied arguments.
        move(
          // Call one with the supplied arguments.
          one("output", step),
          // Continue the current expression, supplying this part to the surrounding statement.
          [{ translate: "0 10px" }, { translate: "0 0" }],
          // Continue the current expression, supplying this part to the surrounding statement.
          260,
        // Close the current block, list, or call.
        );
      // Declare row to hold a value used below.
      const row = el(
        // Continue the current expression, supplying this part to the surrounding statement.
        "article",
        // Continue the current expression, supplying this part to the surrounding statement.
        "bagrow",
        // Call picture with the supplied arguments.
        picture(p),
        // Call el with the supplied arguments.
        el(
          // Continue the current expression, supplying this part to the surrounding statement.
          "div",
          // Continue the current expression, supplying this part to the surrounding statement.
          "",
          // Call link with the supplied arguments.
          link(p.name, productLink(p)),
          // Call el with the supplied arguments.
          el("p", "", money(p.price)),
          // Continue the current expression, supplying this part to the surrounding statement.
          step,
        // Close the current block, list, or call.
        ),
        // Call el with the supplied arguments.
        el(
          // Continue the current expression, supplying this part to the surrounding statement.
          "div",
          // Continue the current expression, supplying this part to the surrounding statement.
          "",
          // Call money with the supplied arguments.
          money(i.subtotal),
          // Call button with the supplied arguments.
          button(
            // Continue the current expression, supplying this part to the surrounding statement.
            "Remove",
            // Continue the current expression, supplying this part to the surrounding statement.
            () => changeCart(path, "DELETE", null, row, i),
            // Continue the current expression, supplying this part to the surrounding statement.
            "plain",
          // Close the current block, list, or call.
          ),
        // Close the current block, list, or call.
        ),
      // Close the current block, list, or call.
      );
      // Run the following action only when this condition is true.
      if (Number(i.quantity) > Number(p.stock)) {
        // Declare warning to hold a value used below.
        const warning = Number(p.stock) > 0
          // Continue the current expression, supplying this part to the surrounding statement.
          ? "Only " + p.stock + " available. Reduce the quantity to continue."
          // Continue the current expression, supplying this part to the surrounding statement.
          : "Out of stock. Remove this item to continue.";
        // Call step.after with the supplied arguments.
        step.after(el("p", "", warning));
      // Close the current block, list, or call.
      }
      // Update the selected element’s child nodes.
      container.append(row);
      // Call move with the supplied arguments.
      move(
        // Continue the current expression, supplying this part to the surrounding statement.
        row,
        // Continue the current expression, supplying this part to the surrounding statement.
        [
          // Continue the current expression, supplying this part to the surrounding statement.
          { opacity: 0, transform: "translateX(16px)" },
          // Continue the current expression, supplying this part to the surrounding statement.
          { opacity: 1, transform: "none" },
        // Close the current block, list, or call.
        ],
        // Continue the current expression, supplying this part to the surrounding statement.
        300,
        // Continue the current expression, supplying this part to the surrounding statement.
        index * 35,
      // Close the current block, list, or call.
      );
    // Close the current block, list, or call.
    });
    // Declare total to hold a value used below.
    const total = el("strong");
    // Update the selected element’s child nodes.
    container.append(
      // Call el with the supplied arguments.
      el("div", "line", "Subtotal", total),
      // Call hasStockConflict with the supplied arguments.
      hasStockConflict(cart)
        // Continue the current expression, supplying this part to the surrounding statement.
        ? el("p", "", "Resolve stock issues before checkout.")
        // Continue the current expression, supplying this part to the surrounding statement.
        : link("Checkout →", "checkout.html", "btn"),
      // Call link with the supplied arguments.
      link("View bag", "cart.html", "plain"),
      // Call button with the supplied arguments.
      button(
        // Continue the current expression, supplying this part to the surrounding statement.
        "Empty cart",
        // Continue the current expression, supplying this part to the surrounding statement.
        () => {
          // Run the following action only when this condition is true.
          if (confirm("Remove all items?")) changeCart("/cart", "DELETE");
        // Close the current block, list, or call.
        },
        // Continue the current expression, supplying this part to the surrounding statement.
        "plain",
      // Close the current block, list, or call.
      ),
    // Close the current block, list, or call.
    );
    // Run the following action only when this condition is true.
    if (location.pathname.endsWith("/cart.html") && container.closest("main"))
      // Call one with the supplied arguments.
      one("a.plain", container).replaceWith(
        // Call link with the supplied arguments.
        link("Continue shopping", "index.html#catalog", "plain"),
      // Close the current block, list, or call.
      );
    // Call count with the supplied arguments.
    count(total, cart.total, money, before?.total ?? cart.total);
  // Close the current block, list, or call.
  }
// Close the current block, list, or call.
}
// Define changeCart so this behavior can be called by name.
async function changeCart(path, method, body, row, removed) {
  // Run the following action only when this condition is true.
  if (writing) return false;
  // Update writing with the value from this expression.
  writing = true;
  // Declare controls to hold a value used below.
  const controls = all(".basket button");
  // Declare disabled to hold a value used below.
  const disabled = controls.map((control) => control.disabled);
  // Call controls.forEach with the supplied arguments.
  controls.forEach((control) => (control.disabled = true));
  // Run the operation here so failures can be handled below.
  try {
    // Declare result to read the API response.
    const result = await api(path, { method, body: body || undefined });
    // Run the following action only when this condition is true.
    if (row) {
      // Declare height to hold a value used below.
      const height = row.offsetHeight;
      // Continue the current expression, supplying this part to the surrounding statement.
      await move(
        // Continue the current expression, supplying this part to the surrounding statement.
        row,
        // Continue the current expression, supplying this part to the surrounding statement.
        [
          // Continue the current expression, supplying this part to the surrounding statement.
          { opacity: 1, height: height + "px" },
          // Continue the current expression, supplying this part to the surrounding statement.
          {
            // Set the transform property on the current object.
            transform: "translateX(60px)",
            // Set the opacity property on the current object.
            opacity: 0,
            // Set the height property on the current object.
            height: height + "px",
            // Set the offset property on the current object.
            offset: 0.55,
          // Close the current block, list, or call.
          },
          // Continue the current expression, supplying this part to the surrounding statement.
          { opacity: 0, height: "0px" },
        // Close the current block, list, or call.
        ],
        // Continue the current expression, supplying this part to the surrounding statement.
        360,
      // Close the current block or expression and continue the statement.
      )?.finished;
    // Close the current block, list, or call.
    }
    // Use the response cart when present. Otherwise, fetch it again before rendering.
    // Declare updated to read the API response.
    const updated = Array.isArray(result?.items) ? result : await api("/cart");
    // Call renderBag with the supplied arguments.
    renderBag(updated);
    // Run the following action only when this condition is true.
    if (removed)
      // Call notify with the supplied arguments.
      notify("Removed from bag", () =>
        // Call changeCart with the supplied arguments.
        changeCart("/cart", "POST", {
          // Set the product_id property on the current object.
          product_id: removed.product_id,
          // Set the quantity property on the current object.
          quantity: removed.quantity,
        // Close the current block, list, or call.
        }),
      // Close the current block, list, or call.
      );
    // Exit this function and pass any result back to its caller.
    return true;
  // Close the current block or expression and continue the statement.
  } catch (e) {
    // Call notify with the supplied arguments.
    notify(e.message);
    // Exit this function and pass any result back to its caller.
    return false;
  // Close the current block or expression and continue the statement.
  } finally {
    // Call controls.forEach with the supplied arguments.
    controls.forEach((control, index) => (control.disabled = disabled[index]));
    // Update writing with the value from this expression.
    writing = false;
  // Close the current block, list, or call.
  }
// Close the current block, list, or call.
}
// Declare cartButton to find the matching HTML element.
const cartButton = one(".cart");
// Connect this browser event to the function that handles it.
cartButton.onclick = () => {
  // Call bag.showModal with the supplied arguments.
  bag.showModal();
  // Run the following action only when this condition is true.
  if (!auth.token())
    // Update the selected element’s child nodes.
    one(".basket", bag).replaceChildren(
      // Call button with the supplied arguments.
      button("Log in to view your bag", signIn),
    // Close the current block, list, or call.
    );
  // Handle the alternative when the preceding condition is false.
  else if (!cartState) loadBag();
// Close the current block, list, or call.
};
// Initialize pendingBag to hold a value used below.
let pendingBag;
// Load the current cart and refresh the bag display.
// Define loadBag so this behavior can be called by name.
function loadBag() {
  // Run the following action only when this condition is true.
  if (pendingBag) return pendingBag;
  // Read or update the visible text on the selected element.
  all(".basket").forEach((n) => (n.textContent = "Loading…"));
  // Update pendingBag with the value from this expression.
  pendingBag = api("/cart")
    // Call .then with the supplied arguments.
    .then((cart) => {
      // Call renderBag with the supplied arguments.
      renderBag(cart);
      // Exit this function and pass any result back to its caller.
      return true;
    // Close the current block, list, or call.
    })
    // Handle a failure from the preceding operation.
    .catch((e) => {
      // Call all with the supplied arguments.
      all(".basket").forEach((n) =>
        // Update the selected element’s child nodes.
        n.replaceChildren(e.message, button("Retry", loadBag)),
      // Close the current block, list, or call.
      );
      // Exit this function and pass any result back to its caller.
      return false;
    // Close the current block, list, or call.
    })
    // Call .finally with the supplied arguments.
    .finally(() => (pendingBag = null));
  // Exit this function and pass any result back to its caller.
  return pendingBag;
// Close the current block, list, or call.
}
// Run the following action only when this condition is true.
if (auth.token() && !location.pathname.endsWith("/checkout.html")) loadBag();
// Build the button that adds the selected quantity to the cart.
// Define addButton so this behavior can be called by name.
function addButton(p, qty) {
  // Declare add to hold a value used below.
  const add = button(
    // Continue the current expression, supplying this part to the surrounding statement.
    p.stock ? "Add to bag" : "Out of stock",
    // Continue the current expression, supplying this part to the surrounding statement.
    async () => {
      // Run the following action only when this condition is true.
      if (!auth.token()) {
        // Call signIn with the supplied arguments.
        signIn();
        // Exit this function and pass any result back to its caller.
        return;
      // Close the current block, list, or call.
      }
      // Run the following action only when this condition is true.
      if (writing) return;
      // Declare src to find the matching HTML element.
      const src = add.closest(".tile,.details")?.querySelector("img");
      // Declare start to hold a value used below.
      const start = src?.getBoundingClientRect();
      // Continue the current expression, supplying this part to the surrounding statement.
      await busy(add, async () => {
        // Run the following action only when this condition is true.
        if (!cartState && !(await loadBag())) return;
        // Run the following action only when this condition is true.
        if (
          // Continue the current expression, supplying this part to the surrounding statement.
          !(await changeCart("/cart", "POST", {
            // Set the product_id property on the current object.
            product_id: p.id,
            // Read or update the visible text on the selected element.
            quantity: qty ? Number(one("output", qty).textContent) : 1,
          // Close the current block, list, or call.
          }))
        // Close the current block, list, or call.
        )
          // Exit this function and pass any result back to its caller.
          return;
        // Run the following action only when this condition is true.
        if (quick.open) quick.close();
        // Run the following action only when this condition is true.
        if (start && !reduced.matches) {
          // Declare end to hold a value used below.
          const end = cartButton.getBoundingClientRect(),
            // Update fly with the value from this expression.
            fly = src.cloneNode();
          // Update fly.className with the value from this expression.
          fly.className = "fly";
          // Update the selected element’s child nodes.
          document.body.append(fly);
          // Declare animation to hold a value used below.
          const animation = move(
            // Continue the current expression, supplying this part to the surrounding statement.
            fly,
            // Continue the current expression, supplying this part to the surrounding statement.
            [
              // Continue the current expression, supplying this part to the surrounding statement.
              { transform: "translate(" + start.x + "px," + start.y + "px)" },
              // Continue the current expression, supplying this part to the surrounding statement.
              {
                // Set the transform property on the current object.
                transform:
                  // Continue the current expression, supplying this part to the surrounding statement.
                  "translate(" + end.x + "px," + end.y + "px) scale(.18)",
                // Set the opacity property on the current object.
                opacity: 0,
              // Close the current block, list, or call.
              },
            // Close the current block, list, or call.
            ],
            // Continue the current expression, supplying this part to the surrounding statement.
            680,
          // Close the current block, list, or call.
          );
          // Run the following action only when this condition is true.
          if (animation) animation.onfinish = () => fly.remove();
          // Handle the alternative when the preceding condition is false.
          else fly.remove();
        // Close the current block, list, or call.
        }
        // Call notify with the supplied arguments.
        notify("✓ Added to your bag");
        // Read or update the visible text on the selected element.
        add.textContent = "✓ Added";
        // Continue the current expression, supplying this part to the surrounding statement.
        await move(add, { scale: [0.94, 1.04, 1] }, 480)?.finished;
      // Close the current block, list, or call.
      });
    // Close the current block, list, or call.
    },
    // Continue the current expression, supplying this part to the surrounding statement.
    "add",
  // Close the current block, list, or call.
  );
  // Update add.disabled with the value from this expression.
  add.disabled = !p.stock;
  // Exit this function and pass any result back to its caller.
  return add;
// Close the current block, list, or call.
}
// Build the product specifications display.
// Define specs so this behavior can be called by name.
function specs(p) {
  // Declare sections to hold a value used below.
  const sections = (p.description || "").split("@was")[0].trim().split("## ");
  // Declare intro to hold a value used below.
  const intro = sections.shift();
  // Exit this function and pass any result back to its caller.
  return [
    // Call el with the supplied arguments.
    el("p", "", intro),
    // Call ...sections.map with the supplied arguments.
    ...sections.map((s) => {
      // Continue the current expression, supplying this part to the surrounding statement.
      const [title, ...lines] = s.trim().split("\n");
      // Exit this function and pass any result back to its caller.
      return el(
        // Continue the current expression, supplying this part to the surrounding statement.
        "details",
        // Continue the current expression, supplying this part to the surrounding statement.
        "",
        // Call el with the supplied arguments.
        el("summary", "", title),
        // Call el with the supplied arguments.
        el("p", "", lines.join("\n")),
      // Close the current block, list, or call.
      );
    // Close the current block, list, or call.
    }),
  // Close the current block, list, or call.
  ];
// Close the current block, list, or call.
}
// Render product details for the product page or quick view.
// Define showProduct so this behavior can be called by name.
function showProduct(p, container, preview = false) {
  // Declare qty to hold a value used below.
  const qty = quantity(1, p.stock);
  // Declare photo to hold a value used below.
  const photo = picture(p);
  // Update photo.loading with the value from this expression.
  photo.loading = "eager";
  // Declare zoom to hold a value used below.
  const zoom = button(photo, () => zoom.classList.toggle("zoomed"), "zoom");
  // Call zoom.setAttribute with the supplied arguments.
  zoom.setAttribute("aria-label", "Toggle image zoom");
  // Continue the current expression, supplying this part to the surrounding statement.
  const [intro, ...more] = specs(p);
  // Declare info to hold a value used below.
  const info = el(
    // Continue the current expression, supplying this part to the surrounding statement.
    "div",
    // Continue the current expression, supplying this part to the surrounding statement.
    "info",
    // Call el with the supplied arguments.
    el("small", "", p.category?.name || "Tech"),
    // Call el with the supplied arguments.
    el(preview ? "h2" : "h1", "", p.name),
    // Call price with the supplied arguments.
    price(p),
    // Continue the current expression, supplying this part to the surrounding statement.
    intro,
    // Call el with the supplied arguments.
    el("p", "", p.stock ? p.stock + " in stock" : "Out of stock"),
    // Call el with the supplied arguments.
    el("div", "buy", ...(p.stock ? [qty] : []), addButton(p, qty), favorite(p)),
    // Call ... with the supplied arguments.
    ...(preview ? [link("Full product details →", productLink(p))] : more),
  // Close the current block, list, or call.
  );
  // Update the selected element’s child nodes.
  container.replaceChildren(el("article", "details", zoom, info));
  // Call hearts with the supplied arguments.
  hearts();
  // Call all with the supplied arguments.
  all(".info>*", container).forEach((n, i) =>
    // Call move with the supplied arguments.
    move(
      // Continue the current expression, supplying this part to the surrounding statement.
      n,
      // Continue the current expression, supplying this part to the surrounding statement.
      [
        // Continue the current expression, supplying this part to the surrounding statement.
        { opacity: 0, translate: "0 8px" },
        // Continue the current expression, supplying this part to the surrounding statement.
        { opacity: 1, translate: "0 0" },
      // Close the current block, list, or call.
      ],
      // Continue the current expression, supplying this part to the surrounding statement.
      350,
      // Call Math.min with the supplied arguments.
      Math.min(i, 6) * 35,
    // Close the current block, list, or call.
    ),
  // Close the current block, list, or call.
  );
// Close the current block, list, or call.
}
// Open a quick preview of the selected product.
// Define previewProduct so this behavior can be called by name.
function previewProduct(p, img) {
  // Declare before to hold a value used below.
  const before = img.getBoundingClientRect();
  // Call showProduct with the supplied arguments.
  showProduct(p, one("div", quick), true);
  // Call quick.showModal with the supplied arguments.
  quick.showModal();
  // Declare target to find the matching HTML element.
  const target = one("img", quick),
    // Update after with the value from this expression.
    after = target.getBoundingClientRect();
  // Call move with the supplied arguments.
  move(
    // Continue the current expression, supplying this part to the surrounding statement.
    target,
    // Continue the current expression, supplying this part to the surrounding statement.
    [
      // Continue the current expression, supplying this part to the surrounding statement.
      {
        // Set the transform property on the current object.
        transform:
          // Continue the current expression, supplying this part to the surrounding statement.
          "translate(" +
          // Continue the current expression, supplying this part to the surrounding statement.
          (before.left - after.left) +
          // Continue the current expression, supplying this part to the surrounding statement.
          "px," +
          // Continue the current expression, supplying this part to the surrounding statement.
          (before.top - after.top) +
          // Continue the current expression, supplying this part to the surrounding statement.
          "px) scale(" +
          // Continue the current expression, supplying this part to the surrounding statement.
          before.width / after.width +
          // Continue the current expression, supplying this part to the surrounding statement.
          ")",
        // Set the transformOrigin property on the current object.
        transformOrigin: "top left",
      // Close the current block, list, or call.
      },
      // Continue the current expression, supplying this part to the surrounding statement.
      { transform: "none", transformOrigin: "top left" },
    // Close the current block, list, or call.
    ],
    // Continue the current expression, supplying this part to the surrounding statement.
    480,
  // Close the current block, list, or call.
  );
// Close the current block, list, or call.
}
