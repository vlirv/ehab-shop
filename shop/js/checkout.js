// MODULE S4 · Owner: Wael
protectedPage(async () => {
  const cart = await api("/cart");
  renderBag(cart);
  const form = one("main form");
  function summarize(cart) {
    const review = one("#review");
    review.replaceChildren();
    form.hidden = !cart.items.length;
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
  }
  summarize(cart);
  document.addEventListener("bagchange", () => summarize(cartState));
  form.onsubmit = (e) => {
    e.preventDefault();
    one("small", form).textContent = "";
    busy(one("button", form), async () => {
      if (writing) throw new Error("Wait for your bag to finish updating.");
      const order = await api("/orders", {
        method: "POST",
        body: { shipping_address: one("textarea").value.trim() },
      });
      form.hidden = true;
      sessionStorage.setItem("placed", order.id);
      location.replace("orders.html");
    });
  };
});
