// MODULE A2 · Owner: Suhayib
// Use the URL ID to decide whether to create a new product or edit an existing one.
// Run the following action only when this condition is true.
if (requireAdmin()) {
  // Declare id to hold a value used below.
  const id = new URLSearchParams(location.search).get("id");
  // Declare form to find the matching HTML element.
  const form = one("form"),
    // Update fields with the value from this expression.
    fields = form.elements,
    // Update preview with the value from this expression.
    preview = one("form img");
  // An existing product has an ID in its endpoint. A new product uses the collection endpoint.
  // Declare path to hold a value used below.
  const path = id ? "/products/" + encodeURIComponent(id) : "/products";
  // Declare update to hold a value used below.
  const update = () => {
    // Update preview.hidden with the value from this expression.
    preview.hidden = !/^https?:\/\//i.test(fields.image_url.value);
    // Run the following action only when this condition is true.
    if (!preview.hidden) preview.src = fields.image_url.value;
  // Close the current block, list, or call.
  };
  // Connect this browser event to the function that handles it.
  preview.onerror = () => (preview.hidden = true);
  // Connect this browser event to the function that handles it.
  fields.image_url.oninput = update;
  // Prevent the browser’s default action so this handler can take over.
  form.onsubmit = (e) => e.preventDefault();
  // Call one with the supplied arguments.
  one("form button").disabled = true;
  // Call runTask with the supplied arguments.
  runTask(async () => {
    // Run the following action only when this condition is true.
    if (id && !/^\d+$/.test(id)) throw new Error("Product not found.");
    // Declare categories to read the API response.
    const categories = await api("/categories");
    // Repeat the following logic for each matching item or iteration.
    for (const c of categories)
      // Call fields.category_id.add with the supplied arguments.
      fields.category_id.add(new Option(c.name, c.id));
    // Run the following action only when this condition is true.
    if (id) {
      // Declare p to read the API response.
      const p = await api(path);
      // Repeat the following logic for each matching item or iteration.
      for (const f of fields) if (f.name) f.value = p[f.name] ?? "";
      // Call update with the supplied arguments.
      update();
    // Close the current block, list, or call.
    }
    // Call one with the supplied arguments.
    one("form button").disabled = false;
    // Connect this browser event to the function that handles it.
    form.onsubmit = (e) => {
      // Prevent the browser’s default action so this handler can take over.
      e.preventDefault();
      // Read or update the visible text on the selected element.
      all("form small").forEach((n) => (n.textContent = ""));
      // Repeat the following logic for each matching item or iteration.
      for (const f of fields) f.removeAttribute("aria-invalid");
      // Declare body to hold a value used below.
      const body = Object.fromEntries(new FormData(form));
            // Update body.name with the value from this expression.
            body.name = body.name.trim();
      // Run the following action only when this condition is true.
      if (!body.name)
        // Exit this function and pass any result back to its caller.
        return fieldErrors({ errors: { name: "Enter a product name." } });
      // Repeat the following logic for each matching item or iteration.
      for (const k of ["price", "stock", "category_id"])
        // Continue the current expression, supplying this part to the surrounding statement.
        body[k] = body[k] === "" ? null : Number(body[k]);
      // Run the following action only when this condition is true.
      if (!body.image_url) body.image_url = null;
      // Call runTask with the supplied arguments.
      runTask(async () => {
        // PUT updates the selected product. POST creates a product.
        // Send this request through the shared API helper and wait for its response.
        await api(path, { method: id ? "PUT" : "POST", body });
        // Call location.assign with the supplied arguments.
        location.assign("products.html?saved");
      // Close the current block, list, or call.
      });
    // Close the current block, list, or call.
    };
  // Close the current block, list, or call.
  });
// Close the current block, list, or call.
}
