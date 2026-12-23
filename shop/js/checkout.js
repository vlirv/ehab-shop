// MODULE S4 · Owner: Wael
protectedPage(async () => {
  const cart = await api("/cart");
  renderBag(cart);
  const form = one("main form");
  function summarize(cart) {
    const review = one("#review");
    review.replaceChildren();
    form.hidden = !cart.items.length || hasStockConflict(cart);
    if (!cart.items.length) {
      review.replaceChildren(
        link("Bag empty · Shop now", "index.html#catalog"),
      );
      return;
    }
    for (const i of cart.items)
      review.append(
        el("p", "line", i.quantity + " × " + i.product.name, money(i.subtotal)),
      );
    review.append(el("h2", "line", "Total", money(cart.total)));
    if (hasStockConflict(cart))
      review.append(link("Stock has changed. Update your bag to continue.", "cart.html", "btn"));
  }
  summarize(cart);
  document.addEventListener("bagchange", () => summarize(cartState));
  let submitting = false;
  form.onsubmit = (e) => {
    e.preventDefault();
    if (submitting || form.hidden || hasStockConflict(cartState)) return;
    one("small", form).textContent = "";
    const addressField = form.elements.shipping_address;
    const shippingAddress = addressField.value.trim();
    if (shippingAddress.length < 5) {
      one("small", form).textContent = "Enter a shipping address of at least 5 characters.";
      addressField.focus();
      return;
    }
    submitting = true;
    busy(one("button", form), async () => {
      if (writing) throw new Error("Wait for your bag to finish updating.");
      const order = await api("/orders", {
        method: "POST",
        body: { shipping_address: shippingAddress },
      });
      form.hidden = true;
      sessionStorage.setItem("placed", order.id);
      try {
        renderBag(await api("/cart"));
      } catch {
        // Keep the confirmed order flow moving if the follow-up cart read fails.
      }
      location.replace("orders.html");
    }).finally(() => (submitting = false));
  };
});
