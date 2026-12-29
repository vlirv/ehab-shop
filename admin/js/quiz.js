if (requireAdmin()) {
  const prefix = "QUIZ-6216";
  const mine = product => product.name.startsWith(prefix + " ");
  const versionB = new URLSearchParams(location.search).get("version") === "B";
  const field = versionB ? "price" : "stock";
  const form = one("#addForm");
  const add = one("#addBtn");
  const message = one("#message");
  const list = one("#list");
  const status = one("#status");
  if (versionB) one("thead tr").append(el("th", "", "Value"));

  // 1. Load categories
  async function loadCategories() {
    add.disabled = true;
    message.textContent = "Loading categories…";
    try {
      const categories = await api("/categories");
      one("#category").add(new Option("No category", ""));
      for (const category of categories) {
        const option = el("option");
        option.value = category.id;
        option.textContent = category.name;
        one("#category").append(option);
      }
      message.textContent = "";
    } catch (error) {
      message.textContent = "Could not load categories. " + error.message;
    }
    add.disabled = false;
  }

  // 2. Add a product
  for (const input of all("input, select", form)) {
    const hint = el("div", "error");
    hint.id = input.name + "-error";
    input.after(hint);
    if (input.type !== "select-one") input.required = true;
  }
  form.onsubmit = async event => {
    event.preventDefault();
    for (const hint of all(".error", form)) hint.textContent = "";
    for (const input of form.elements) input.removeAttribute("aria-invalid");
    const name = one("#name").value.trim().replace(/^QUIZ-6216(?:\s+|$)/i, "");
    if (!name) return fieldErrors({ errors: { name: "Enter a name." } });
    add.disabled = true;
    try {
      const body = {
        name: prefix + " " + name,
        price: one("#price").valueAsNumber,
        stock: one("#stock").valueAsNumber,
        category_id: Number(one("#category").value) || null
      };
      await api("/products", { method: "POST", body });
      form.reset();
      message.textContent = "Product added.";
      await loadProducts();
    } catch (error) {
      if (error.status === 422) fieldErrors(error);
      message.textContent = error.message;
    }
    add.disabled = false;
  };

  // 3. Show only my products
  async function loadProducts() {
    status.textContent = "Loading products…";
    list.replaceChildren();
    try {
      let lastPage = 1;
      for (let page = 1; page <= lastPage; page++) {
        const result = await api("/products?search=" + prefix + "&page=" + page);
        for (const product of result.data) {
          if (mine(product)) showRow(product);
        }
        lastPage = result.last_page || 1;
      }
      status.textContent = list.rows.length ? "" : "No quiz products yet.";
    } catch (error) {
      status.textContent = "Could not load products. " + error.message;
    }
  }

  function showRow(product) {
    const row = list.insertRow();
    row.insertCell().textContent = product.name;
    row.insertCell().textContent = product.category?.name || "No category";
    const input = el("input");
    input.type = "number";
    input.required = true;
    input.min = versionB ? "0.01" : "0";
    input.step = versionB ? "0.01" : "1";
    input.value = product[field];
    input.setAttribute("aria-label", field + " for " + product.name);
    const price = row.insertCell();
    const stock = row.insertCell();
    if (versionB) stock.textContent = product.stock;
    else price.textContent = formatPrice(product.price);
    (versionB ? price : stock).append(input);
    const save = button("Save", () => change("PUT"));
    const remove = button("Delete", () => change("DELETE"));
    row.insertCell().append(save, remove);
    if (versionB) row.insertCell().textContent = formatPrice(product.price * product.stock);

    // 4. Update or 5. Delete
    async function change(method) {
      if (method === "PUT" && !input.reportValidity()) return;
      if (method === "DELETE" && !confirm("Delete " + product.name + "?")) return;
      save.disabled = remove.disabled = input.disabled = true;
      try {
        const path = "/products/" + product.id;
        const current = await api(path);
        if (!mine(current)) throw new Error("This is not your quiz product.");
        if (method === "PUT") {
          await api(path, { method, body: { [field]: input.valueAsNumber } });
          message.textContent = "Product updated.";
          await loadProducts();
        } else {
          await api(path, { method });
          row.remove();
          if (!list.rows.length) status.textContent = "No quiz products yet.";
          message.textContent = "Product deleted.";
        }
      } catch (error) {
        message.textContent = error.message;
      }
      save.disabled = remove.disabled = input.disabled = false;
    }
  }

  loadCategories();
  loadProducts();
}
