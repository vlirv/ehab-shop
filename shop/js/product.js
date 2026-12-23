// MODULE S1 + S3 · Owners: Musab and Wael
loadPage(async () => {
  const id = params.get("id");
  if (!/^[1-9]\d*$/.test(id)) throw new Error("Product not found");
  const p = await api("/products/" + id);
  document.title = p.name + " · Ehab Shop";
  showProduct(p, one("#detail"));
});
