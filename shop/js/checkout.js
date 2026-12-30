// MODULE S4 · Owner: Wael
// Load the cart, show the order review, and handle checkout form submission.
// Call protectedPage with the supplied arguments.
protectedPage(async () => {
  // Declare cart to read the API response.
  const cart = await api("/cart");
  // Call renderBag with the supplied arguments.
  renderBag(cart);
  // Declare form to find the matching HTML element.
  const form = one("main form");
  // Define summarize so this behavior can be called by name.
  function summarize(cart) {
    // Declare review to find the matching HTML element.
    const review = one("#review");
    // Update the selected element’s child nodes.
    review.replaceChildren();
    // Hide checkout when the cart is empty or a quantity exceeds available stock.
    // Update form.hidden with the value from this expression.
    form.hidden = !cart.items.length || hasStockConflict(cart);
    // Run the following action only when this condition is true.
    if (!cart.items.length) {
      // Update the selected element’s child nodes.
      review.replaceChildren(
        // Call link with the supplied arguments.
        link("Bag empty · Shop now", "index.html#catalog"),
      // Close the current block, list, or call.
      );
      // Exit this function and pass any result back to its caller.
      return;
    // Close the current block, list, or call.
    }
    // Repeat the following logic for each matching item or iteration.
    for (const i of cart.items)
      // Update the selected element’s child nodes.
      review.append(
        // Call el with the supplied arguments.
        el("p", "line", i.quantity + " × " + i.product.name, money(i.subtotal)),
      // Close the current block, list, or call.
      );
    // Update the selected element’s child nodes.
    review.append(el("h2", "line", "Total", money(cart.total)));
    // Run the following action only when this condition is true.
    if (hasStockConflict(cart))
      // Update the selected element’s child nodes.
      review.append(link("Stock has changed. Update your bag to continue.", "cart.html", "btn"));
  // Close the current block, list, or call.
  }
  // Call summarize with the supplied arguments.
  summarize(cart);
  // Connect this browser event to the function that handles it.
  document.addEventListener("bagchange", () => summarize(cartState));
  // Initialize submitting to hold a value used below.
  let submitting = false;
  // Connect this browser event to the function that handles it.
  form.onsubmit = (e) => {
    // Prevent the browser’s default action so this handler can take over.
    e.preventDefault();
    // Run the following action only when this condition is true.
    if (submitting || form.hidden || hasStockConflict(cartState)) return;
    // Read or update the visible text on the selected element.
    one("small", form).textContent = "";
    // Declare addressField to hold a value used below.
    const addressField = form.elements.shipping_address;
    // Declare shippingAddress to hold a value used below.
    const shippingAddress = addressField.value.trim();
    // Run the following action only when this condition is true.
    if (shippingAddress.length < 5) {
      // Read or update the visible text on the selected element.
      one("small", form).textContent = "Enter a shipping address of at least 5 characters.";
      // Call addressField.focus with the supplied arguments.
      addressField.focus();
      // Exit this function and pass any result back to its caller.
      return;
    // Close the current block, list, or call.
    }
    // Update submitting with the value from this expression.
    submitting = true;
    // Call busy with the supplied arguments.
    busy(one("button", form), async () => {
      // Run the following action only when this condition is true.
      if (writing) throw new Error("Wait for your bag to finish updating.");
      // Submit the checkout details to create an order.
      // Declare order to read the API response.
      const order = await api("/orders", {
        // Set the method property on the current object.
        method: "POST",
        // Set the body property on the current object.
        body: { shipping_address: shippingAddress },
      // Close the current block, list, or call.
      });
      // Hide checkout when the cart is empty or a quantity exceeds available stock.
      // Update form.hidden with the value from this expression.
      form.hidden = true;
      // Read or change a value stored for this browser tab.
      sessionStorage.setItem("placed", order.id);
      // Run the operation here so failures can be handled below.
      try {
        // Send this request through the shared API helper and wait for its response.
        renderBag(await api("/cart"));
      // Close the current block or expression and continue the statement.
      } catch {
        // Keep the confirmed order flow moving if the follow-up cart read fails.
      // Close the current block, list, or call.
      }
      // Call location.replace with the supplied arguments.
      location.replace("orders.html");
    // Close the current block or expression and continue the statement.
    }).finally(() => (submitting = false));
  // Close the current block, list, or call.
  };
// Close the current block, list, or call.
});
