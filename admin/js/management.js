// Shared presentation helpers for A3 and A4
const findEl = selector => document.querySelector(selector);
function element(tag, text, style) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (style) node.className = style;
  return node;
}
function addRow(table, values) {
  const row = table.insertRow();
  for (const value of values) row.insertCell().append(value ?? "—");
}
function action(label, handler, style = "secondary") {
  const button = element("button", label, style);
  button.type = "button";
  button.onclick = handler;
  return button;
}
function badge(status) {
  return element("span", status, "badge " + status);
}
function message(text, error = false) {
  const box = findEl("#message");
  box.textContent = text;
  box.classList.toggle("error", error);
}
async function runTask(task) {
  const panel = findEl("main");
  if (panel.inert) return;
  const focus = document.activeElement;
  panel.inert = true;
  message("Loading…");
  try {
    const result = await task();
    message(result || "");
  } catch (error) {
    const field = Object.keys(error.errors || {})[0];
    const hint = field && document.getElementById(field + "-error");
    if (hint) hint.textContent = [error.errors[field]].flat().join(" ");
    message(error.message, true);
  } finally {
    panel.inert = false;
    if (focus?.isConnected) focus.focus({preventScroll:true});
  }
}
const logoutButton = findEl("#logout");
if (logoutButton) logoutButton.onclick = () => runTask(async () => {
  await api("/auth/logout", {method:"POST"});
  auth.clear();
  location.replace("login.html");
});
