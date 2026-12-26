// MODULE A2 · Owner: Suhayib
if (requireAdmin()) {
  const id = new URLSearchParams(location.search).get("id");
  const form = one("form"),
    fields = form.elements,
    preview = one("form img");
  const path = id ? "/products/" + encodeURIComponent(id) : "/products";
  const update = () => {
    preview.hidden = !/^https?:\/\//i.test(fields.image_url.value);
    if (!preview.hidden) preview.src = fields.image_url.value;
  };
  preview.onerror = () => (preview.hidden = true);
  fields.image_url.oninput = update;
  form.onsubmit = (e) => e.preventDefault();
  one("form button").disabled = true;
  runTask(async () => {
    if (id && !/^\d+$/.test(id)) throw new Error("Product not found.");
    const categories = await api("/categories");
    for (const c of categories)
      fields.category_id.add(new Option(c.name, c.id));
    if (id) {
      const p = await api(path);
      for (const f of fields) if (f.name) f.value = p[f.name] ?? "";
      update();
    }
    one("form button").disabled = false;
    form.onsubmit = (e) => {
      e.preventDefault();
      all("form small").forEach((n) => (n.textContent = ""));
      for (const f of fields) f.removeAttribute("aria-invalid");
      const body = Object.fromEntries(new FormData(form));
            body.name = body.name.trim();
      if (!body.name)
        return fieldErrors({ errors: { name: "Enter a product name." } });
      for (const k of ["price", "stock", "category_id"])
        body[k] = body[k] === "" ? null : Number(body[k]);
      if (!body.image_url) body.image_url = null;
      runTask(async () => {
        await api(path, { method: id ? "PUT" : "POST", body });
        location.assign("products.html?saved");
      });
    };
  });
}
