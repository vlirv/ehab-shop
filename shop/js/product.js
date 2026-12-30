// MODULE S1 + S3 · Owners: Musab and Wael
// Read the product ID from the URL and load the matching product into the details area.
// Call loadPage with the supplied arguments.
loadPage(async () => {
  // Read the ID from the product link and use it in the API request.
  // Declare id to hold a value used below.
  const id = params.get("id");
  // Run the following action only when this condition is true.
  if (!/^[1-9]\d*$/.test(id)) throw new Error("Product not found");
  // Declare p to read the API response.
  const p = await api("/products/" + id);
  // Update document.title with the value from this expression.
  document.title = p.name + " · Ehab Shop";
  // Call showProduct with the supplied arguments.
  showProduct(p, one("#detail"));
// Close the current block, list, or call.
});
