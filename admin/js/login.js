// Preview login only. Use the starter login when integrating.
document.querySelector("form").onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  await runTask(async () => {
    const result = await api("/auth/login", {method:"POST", body:Object.fromEntries(new FormData(form))});
    if (result.user.role !== "admin" || !result.token) throw new Error("Use an administrator account.");
    sessionStorage.setItem("group4-admin", result.token);
    location.replace("orders.html");
  });
};
