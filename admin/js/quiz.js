// Start only if the shared admin page guard finds an admin session token.
if (requireAdmin()) {
  // Use the quiz ID as the prefix for products created here.
  const prefix = "QUIZ-6216";
  // Identify quiz products by their name prefix.
  const mine = product => product.name.startsWith(prefix + " ");
  // Read ?version=B from the page URL.
  const versionB = new URLSearchParams(location.search).get("version") === "B";
  // Edit the price in version B and stock in the default version.
  const field = versionB ? "price" : "stock";
  // Find the add-product form by its HTML ID.
  const form = one("#addForm");
  // Find the Add button so it can be disabled during requests.
  const add = one("#addBtn");
  // Find the area for feedback about form actions.
  const message = one("#message");
  // Find the table body where product rows will be inserted.
  const list = one("#list");
  // Find the area for product loading and empty states.
  const status = one("#status");
  // Add the Value column only in version B.
  if (versionB) one("thead tr").append(el("th", "", "Value"));

  // 1. Load categories
  // Define the function that populates the category dropdown.
  async function loadCategories() {
    // Disable adding while categories are loading.
    add.disabled = true;
    // Tell the user that categories are loading.
    message.textContent = "Loading categories…";
    // Catch errors from fetching or displaying categories.
    try {
      // Send a GET request for the category list.
      const categories = await api("/categories");
      // Add an option for products without a category.
      one("#category").add(new Option("No category", ""));
      // Loop over the returned categories.
      for (const category of categories) {
        // Create an option element for this category.
        const option = el("option");
        // Use the category ID as the submitted value.
        option.value = category.id;
        // Show the category name in the dropdown.
        option.textContent = category.name;
        // Insert the option into the dropdown.
        one("#category").append(option);
      // Finish building the category choices.
      }
      // Clear the loading message on success.
      message.textContent = "";
    // Handle a failed category request.
    } catch (error) {
      // Show the reason loading failed.
      message.textContent = "Could not load categories. " + error.message;
    // End category error handling.
    }
    // Enable the Add button again.
    add.disabled = false;
  // End the category loader.
  }

  // 2. Add a product
  // Find every input and select inside the add form.
  for (const input of all("input, select", form)) {
    // Create a small element for validation feedback.
    const hint = el("div", "error");
    // Give the error element the ID expected by the shared fieldErrors helper.
    hint.id = input.name + "-error";
    // Place the feedback directly after the field.
    input.after(hint);
    // Require the inputs and leave category selection optional.
    if (input.type !== "select-one") input.required = true;
  // Finish setting up the form fields.
  }
  // Run this async handler when the user submits the form.
  form.onsubmit = async event => {
    // Prevent a normal page reload so JavaScript can send the request.
    event.preventDefault();
    // Clear error messages from previous attempts.
    for (const hint of all(".error", form)) hint.textContent = "";
    // Reset the invalid-field accessibility markers.
    for (const input of form.elements) input.removeAttribute("aria-invalid");
    // Read the name, trim spaces, and remove a prefix already typed by the user.
    const name = one("#name").value.trim().replace(/^QUIZ-6216(?:\s+|$)/i, "");
    // Show a name error and stop if the remaining name is empty.
    if (!name) return fieldErrors({ errors: { name: "Enter a name." } });
    // Disable the Add button while saving.
    add.disabled = true;
    // Catch API and form-processing errors.
    try {
      // Build the JSON payload for the new product.
      const body = {
        // Add one quiz prefix to the product name.
        name: prefix + " " + name,
        // Read the price input as a number.
        price: one("#price").valueAsNumber,
        // Read the stock input as a number.
        stock: one("#stock").valueAsNumber,
        // Send the selected category ID or null if none was chosen.
        category_id: Number(one("#category").value) || null
      // Finish the payload object.
      };
      // POST the new product to the products endpoint.
      await api("/products", { method: "POST", body });
      // Reset the form after creation succeeds.
      form.reset();
      // Show the success message.
      message.textContent = "Product added.";
      // Fetch the list again so the new product appears.
      await loadProducts();
    // Handle a failed submission.
    } catch (error) {
      // Show field-level errors for validation responses.
      if (error.status === 422) fieldErrors(error);
      // Display the API error in the form feedback area.
      message.textContent = error.message;
    // Finish handling submission errors.
    }
    // Re-enable the Add button.
    add.disabled = false;
  // Finish assigning the submit handler.
  };

  // 3. Show only my products
  // Define the function that refreshes the quiz product table.
  async function loadProducts() {
    // Show a loading message for the list.
    status.textContent = "Loading products…";
    // Clear old table rows before rebuilding the list.
    list.replaceChildren();
    // Catch errors while fetching or rendering the list.
    try {
      // Begin with one page until the API reports the actual page count.
      let lastPage = 1;
      // Fetch each available page in order.
      for (let page = 1; page <= lastPage; page++) {
        // Ask the API to search by quiz prefix and return this page.
        const result = await api("/products?search=" + prefix + "&page=" + page);
        // Read each product from the response data array.
        for (const product of result.data) {
          // Render products that pass the exact quiz prefix check.
          if (mine(product)) showRow(product);
        // Finish scanning this page of products.
        }
        // Read the total page count, defaulting to one when absent.
        lastPage = result.last_page || 1;
      // Finish fetching the matching pages.
      }
      // Clear the loading message or explain that the list is empty.
      status.textContent = list.rows.length ? "" : "No quiz products yet.";
    // Handle a failed product lookup.
    } catch (error) {
      // Display the error in the product status area.
      status.textContent = "Could not load products. " + error.message;
    // Finish handling list errors.
    }
  // End the product loader.
  }

  // Build one table row from a product object.
  function showRow(product) {
    // Insert a new row into the table body.
    const row = list.insertRow();
    // Display the product name as text.
    row.insertCell().textContent = product.name;
    // Display the category name or a fallback when missing.
    row.insertCell().textContent = product.category?.name || "No category";
    // Create the editable input for this row.
    const input = el("input");
    // Use a numeric input.
    input.type = "number";
    // Require a value before saving.
    input.required = true;
    // Set a minimum of one cent for a price or zero for stock.
    input.min = versionB ? "0.01" : "0";
    // Allow cents for prices and whole numbers for stock.
    input.step = versionB ? "0.01" : "1";
    // Show the current value of the editable field.
    input.value = product[field];
    // Give the input an accessible name that identifies the product and field.
    input.setAttribute("aria-label", field + " for " + product.name);
    // Create the price cell.
    const price = row.insertCell();
    // Create the stock cell.
    const stock = row.insertCell();
    // Show the existing stock as text when editing price.
    if (versionB) stock.textContent = product.stock;
    // Show the formatted price as text when editing stock.
    else price.textContent = formatPrice(product.price);
    // Insert the input in the cell for the editable field.
    (versionB ? price : stock).append(input);
    // Create a Save button that invokes the update operation.
    const save = button("Save", () => change("PUT"));
    // Create a Delete button that invokes the remove operation.
    const remove = button("Delete", () => change("DELETE"));
    // Put both action buttons in a new cell.
    row.insertCell().append(save, remove);
    // Show the formatted stock value in version B.
    if (versionB) row.insertCell().textContent = formatPrice(product.price * product.stock);

    // 4. Update or 5. Delete
    // Handle both actions for this product row.
    async function change(method) {
      // Stop the update if the browser finds an invalid input value.
      if (method === "PUT" && !input.reportValidity()) return;
      // Ask for confirmation before deleting and stop if canceled.
      if (method === "DELETE" && !confirm("Delete " + product.name + "?")) return;
      // Disable the row controls while work is in progress.
      save.disabled = remove.disabled = input.disabled = true;
      // Catch API failures during the change.
      try {
        // Build the endpoint for this specific product ID.
        const path = "/products/" + product.id;
        // Fetch the latest record before changing it.
        const current = await api(path);
        // Stop if the fresh record no longer has this quiz prefix.
        if (!mine(current)) throw new Error("This is not your quiz product.");
        // Choose the update path when Save requested PUT.
        if (method === "PUT") {
          // Send the input number under the selected field name, either price or stock.
          await api(path, { method, body: { [field]: input.valueAsNumber } });
          // Tell the user that the update succeeded.
          message.textContent = "Product updated.";
          // Refresh the list to show saved values.
          await loadProducts();
        // Take the delete path for the Delete action.
        } else {
          // Send the DELETE request for this product ID.
          await api(path, { method });
          // Remove the row after the server confirms deletion.
          row.remove();
          // Show the empty message if the deleted product was the last row.
          if (!list.rows.length) status.textContent = "No quiz products yet.";
          // Confirm the successful deletion.
          message.textContent = "Product deleted.";
        // Finish the delete branch.
        }
      // Handle a failed read, update, or deletion.
      } catch (error) {
        // Put the error message in the feedback area.
        message.textContent = error.message;
      // Finish handling action errors.
      }
      // Re-enable the row controls when the request finishes.
      save.disabled = remove.disabled = input.disabled = false;
    // End the change handler.
    }
  // End the row builder.
  }

  // Load the category options when the page starts.
  loadCategories();
  // Load the quiz product list when the page starts.
  loadProducts();
// End the admin-only page logic.
}
