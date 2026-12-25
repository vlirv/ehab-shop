// MODULE A2 · Owner: Suhayib
if (requireAdmin())
  start(async () => {
    const copyId = query.get("copy"),
      id = query.get("id"),
      source = id || copyId;
    if (source && !/^\d+$/.test(source)) throw new Error("Invalid product.");
    const [groups, data] = await Promise.all([
      categories(),
      source ? api("/products/" + source) : {},
    ]);
    const title = id
      ? "Edit product"
      : copyId
        ? "Duplicate product"
        : "Add product";
    one("h1").textContent = title;
    const form = el("form", "panel stack"),
      preview = div("panel stack preview");
    form.dataset.save = "";
    const fields = {
      name: input("Product name"),
      description: el("textarea"),
      category_id: select("Category", [
        ["", "Uncategorized"],
        ...groups.map((c) => [c.id, c.name]),
      ]),
      price: input("Price", "number"),
      stock: input("Stock", "number"),
      image_url: input("Image URL", "url"),
    };
    const labels = [
      "Product name *",
      "Description",
      "Category",
      "Price in LYD *",
      "Stock *",
      "Image URL",
    ];
    fields.price.step = ".01";
    fields.image_url.pattern = "https?://.+";
    fields.description.rows = 6;
    for (const [i, [k, f]] of Object.entries(fields).entries()) {
      f.name = k;
      f.required = ["name", "price", "stock"].includes(k);
      const err = el("small", "error");
      err.id = k + "-error";
      f.setAttribute("aria-describedby", err.id);
      form.append(el("label", "", labels[i], f, err));
      f.oninput = () => {
        f.removeAttribute("aria-invalid");
        err.textContent = f.validationMessage;
      };
    }
    const length = note("");
    fields.description.after(length);
    const imageMessage = note("");
    let initial,
      delay,
      leaving = false;
    function values() {
      const p = Object.fromEntries(new FormData(form));
      p.name = p.name.trim();
      p.stock = Number(p.stock);
      p.price = Number(p.price);
      p.category_id = p.category_id ? Number(p.category_id) : null;
      p.image_url = p.image_url.trim() || null;
      return p;
    }
    function reset() {
      for (const [key, f] of Object.entries(fields))
        f.value = data[key] ?? (key === "stock" ? 0 : "");
      if (copyId) fields.name.value += " (copy)";
      initial = JSON.stringify(values());
      all("small", form).forEach((s) => (s.textContent = ""));
      draw();
    }
    function draw() {
      const product = values();
      length.textContent = fields.description.value.length + " characters";
      const img = picture({
        ...product,
        image_url: fields.image_url.validity.valid ? product.image_url : null,
      });
      imageMessage.textContent = product.image_url
        ? "Checking image…"
        : "Using local illustration";
      img.onload = () =>
        (imageMessage.textContent =
          product.image_url && !img.alt.endsWith("(illustration)")
            ? "Image loaded"
            : "Using local illustration");
      const fallback = img.onerror;
      img.onerror = () => {
        img.onload = null;
        fallback?.();
        imageMessage.textContent = "Image unavailable. Showing fallback.";
      };
      const zoom = btn(
        img,
        () => modal("Image preview", img.cloneNode()),
        "zoom",
      );
      zoom.setAttribute("aria-label", "Enlarge preview");
      preview.replaceChildren(
        el("h2", "", "Store preview"),
        zoom,
        note(fields.category_id.selectedOptions[0]?.text || "Uncategorized"),
        el("h3", "", product.name || "Product name"),
        el("strong", "", money(product.price)),
        stockBadge(product),
        note(product.description.split("##")[0]),
        imageMessage,
      );
    }
    function clearImage() {
      fields.image_url.value = "";
      one("#image_url-error").textContent = "";
      draw();
    }
    form.append(
      note(
        "Use a public HTTP or HTTPS image link. File uploads are unavailable.",
      ),
      div(
        "actions",
        btn("Use illustration", clearImage),
        btn("Reset form", reset),
      ),
    );
    const save = el("button", "", "Save product"),
      another = el("button", "soft", "Save and add another");
    form.append(
      div("actions save", save, another, link("Cancel", "products.html")),
    );
    if (id)
      actions.append(
        btn(
          "Delete",
          () => {
            if (confirm("Delete this product permanently?"))
              runTask(async () => {
                await api("/products/" + id, { method: "DELETE" });
                leaving = true;
                location.replace("products.html");
              });
          },
          "danger",
        ),
      );
    form.oninput = () => {
      clearTimeout(delay);
      delay = setTimeout(draw, 200);
    };
    window.onbeforeunload = (e) => {
      if (!leaving && initial !== JSON.stringify(values())) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      const body = values();
      all("label small", form).forEach((n) => (n.textContent = ""));
      if (!body.name) {
        one("#name-error").textContent = "Enter a product name.";
        fields.name.focus();
        return;
      }
      const changed = Object.fromEntries(
        Object.entries(body).filter(([k, v]) => v !== JSON.parse(initial)[k]),
      );
      runTask(async () => {
        if (!id || Object.keys(changed).length)
          await api(id ? "/products/" + id : "/products", {
            method: id ? "PUT" : "POST",
            body: id ? changed : body,
          });
        leaving = true;
        sessionStorage.setItem("admin-flash", "Product saved.");
        location.replace(
          e.submitter === another ? "product-form.html" : "products.html",
        );
      });
    };
    main.replaceChildren(div("split", form, preview));
    reset();
  });
