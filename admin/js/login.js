// MODULE A1 · Owner: Suhayib
document.querySelector("form").onsubmit = async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
    all("form small").forEach((n) => (n.textContent = ""));
  for (const f of form.elements) f.removeAttribute("aria-invalid");
  await runTask(async () => {
    const result = await api("/auth/login", {
      method: "POST",
      body: Object.fromEntries(new FormData(form)),
    });
    if (result.user.role !== "admin" || !result.token)
      throw new Error("Use an administrator account.");
    sessionStorage.setItem("group4-admin", result.token);
    location.replace("index.html");
  });
};