if (requireAdmin()) {
  const prefix = "QUIZ-6216";
  const editPrice = new URLSearchParams(location.search).get("version") === "B";
  const field = editPrice ? "price" : "stock";
  const form = document.getElementById("addForm");
  const add = document.getElementById("addBtn");
  const category = document.getElementById("category");
  const message = document.getElementById("message");
  const info = document.getElementById("status");
  const list = document.getElementById("list");
  const errors = {};
  message.setAttribute("role", "status");
  info.setAttribute("role", "status");
  if (editPrice) {
    const heading = document.createElement("th");
    heading.textContent = "Value";
    document.querySelector("thead tr").append(heading);
  }

  for (const input of form.querySelectorAll("input, select")) {
    const error = document.createElement("div");
    error.className = "error";
    error.id = input.name + "-error";
    input.setAttribute("aria-describedby", error.id);
    input.after(error);
    errors[input.name] = error;
  }

  function mine(product) {
    return product.name === prefix || product.name?.startsWith(prefix + " ");
  }

  async function loadCategories() {
    message.textContent = "Loading categories…";
    const groups = await api("/categories");
    category.add(new Option("No category", ""));
    for (const group of groups) {
      const option = document.createElement("option");
      option.value = group.id;
      option.textContent = group.name;
      category.append(option);
    }
    message.textContent = "";
  }

  function showCount() {
    info.textContent = list.rows.length ? list.rows.length + " quiz products" :
      "No quiz products yet. Add your first product above.";
  }

  async function loadProducts() {
    info.textContent = "Loading your products…";
    const products = [];
    let page = 1;
    try {
      while (true) {
        const result = await api("/products?search=" + prefix + "&page=" + page);
        products.push(...result.data.filter(mine));
        if (page >= (result.last_page || 1)) break;
        page++;
      }
      list.replaceChildren();
      products.forEach(showProduct);
      showCount();
    } catch (error) {
      info.textContent = "Could not load products. " + error.message;
    }
  }

  function showProduct(product) {
    const row = list.insertRow();
    row.insertCell().textContent = product.name;
    row.insertCell().textContent = product.category?.name || "No category";
    const price = row.insertCell();
    const stock = row.insertCell();
    const actions = row.insertCell();
    const value = editPrice ? row.insertCell() : null;
    const input = document.createElement("input");
    input.type = "number";
    input.step = editPrice ? "0.01" : "1";
    input.min = editPrice ? "0.01" : "0";
    input.setAttribute("aria-label", field + " for " + product.name);
    (editPrice ? price : stock).append(input);
    function display() {
      input.value = product[field];
      if (editPrice) {
        stock.textContent = product.stock;
        value.textContent = formatPrice(product.price * product.stock);
      } else price.textContent = formatPrice(product.price);
    }
    display();
    const save = document.createElement("button");
    const remove = document.createElement("button");
    save.textContent = "Save";
    remove.textContent = "Delete";
    actions.append(save, remove);

    async function change(deleting) {
      if (!mine(product) || !Number.isSafeInteger(product.id)) return;
      const number = input.valueAsNumber;
      if (deleting) {
        if (!confirm("Delete " + product.name + "?")) return;
      } else if (!Number.isFinite(number) || !input.validity.valid) {
        message.textContent = editPrice ? "Enter a positive price with up to two decimals." :
          "Enter a whole stock quantity of zero or more.";
        input.focus();
        return;
      }
      save.disabled = remove.disabled = input.disabled = true;
      message.textContent = deleting ? "Deleting…" : "Saving…";
      try {
        const path = "/products/" + product.id;
        const current = await api(path);
        if (current.id !== product.id || !mine(current)) {
          throw new Error("This product no longer belongs to your quiz.");
        }
        if (deleting) {
          await api(path, { method: "DELETE" });
          row.remove();
          showCount();
          message.textContent = "Product deleted.";
        } else {
          const updated = await api(path, { method: "PUT", body: { [field]: number } });
          product[field] = updated?.[field] ?? number;
          if (editPrice) product.stock = updated?.stock ?? current.stock;
          display();
          message.textContent = "Product updated.";
        }
      } catch (error) {
        message.textContent = error.message;
      } finally {
        save.disabled = remove.disabled = input.disabled = false;
      }
    }
    save.onclick = () => change(false);
    remove.onclick = () => change(true);
  }

  form.onsubmit = async (event) => {
    event.preventDefault();
    if (add.disabled) return;
    for (const error of Object.values(errors)) error.textContent = "";
    const fields = form.elements;
    const name = fields.name.value.trim().replace(/^QUIZ-6216(?:\s+|$)/i, "");
    message.textContent = "";
    if (!name) errors.name.textContent = "Enter a product name.";
    if (!(fields.price.valueAsNumber > 0)) errors.price.textContent = "Enter a positive price.";
    if (!(fields.stock.valueAsNumber >= 0)) errors.stock.textContent = "Enter stock of zero or more.";
    if (Object.values(errors).some(error => error.textContent)) return;
    add.disabled = true;
    message.textContent = "Adding product…";
    try {
      await api("/products", {
        method: "POST",
        body: {
          name: prefix + " " + name,
          price: fields.price.valueAsNumber,
          stock: fields.stock.valueAsNumber,
          category_id: category.value ? Number(category.value) : null
        }
      });
      form.reset();
      message.textContent = "Product added.";
      await loadProducts();
    } catch (error) {
      message.textContent = error.message;
      if (error.status === 422) {
        for (const [key, details] of Object.entries(error.errors || {})) {
          if (errors[key]) errors[key].textContent = [details].flat().join(" ");
        }
      }
    } finally {
      add.disabled = false;
    }
  };

  add.disabled = true;
  Promise.all([loadCategories().catch(error => {
    message.textContent = "Could not load categories. " + error.message;
  }), loadProducts()]).then(() => { add.disabled = false; });
}
