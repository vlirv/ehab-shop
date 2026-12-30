// Shared presentation helpers for A3 and A4
// Build reusable admin table rows and status messages and handle errors from page actions.
// Declare findEl to find the matching HTML element.
const findEl = (selector) => document.querySelector(selector);
// Define element so this behavior can be called by name.
function element(tag, text, style) {
  // Declare node to hold a value used below.
  const node = document.createElement(tag);
  // Run the following action only when this condition is true.
  if (text != null) node.textContent = text;
  // Run the following action only when this condition is true.
  if (style) node.className = style;
  // Exit this function and pass any result back to its caller.
  return node;
// Close the current block, list, or call.
}
// Define addRow so this behavior can be called by name.
function addRow(table, values) {
  // Declare row to hold a value used below.
  const row = table.insertRow();
  // Repeat the following logic for each matching item or iteration.
  for (const value of values) row.insertCell().append(value ?? "—");
// Close the current block, list, or call.
}
// Define action so this behavior can be called by name.
function action(label, handler, style = "secondary") {
  // Declare button to hold a value used below.
  const button = element("button", label, style);
  // Update button.type with the value from this expression.
  button.type = "button";
  // Connect this browser event to the function that handles it.
  button.onclick = handler;
  // Exit this function and pass any result back to its caller.
  return button;
// Close the current block, list, or call.
}
// Define badge so this behavior can be called by name.
function badge(status) {
  // Exit this function and pass any result back to its caller.
  return element("span", status, "badge " + status);
// Close the current block, list, or call.
}
// Define message so this behavior can be called by name.
function message(text, error = false) {
  // Declare box to find the matching HTML element.
  const box = findEl("#message");
  // Read or update the visible text on the selected element.
  box.textContent = text;
  // Call box.classList.toggle with the supplied arguments.
  box.classList.toggle("error", error);
// Close the current block, list, or call.
}
// Define runTask so this behavior can be called by name.
async function runTask(task) {
  // Declare panel to find the matching HTML element.
  const panel = findEl("main");
  // Run the following action only when this condition is true.
  if (panel.inert) return;
  // Declare focus to hold a value used below.
  const focus = document.activeElement;
  // Update panel.inert with the value from this expression.
  panel.inert = true;
  // Call message with the supplied arguments.
  message("Loading…");
  // Run the operation here so failures can be handled below.
  try {
    // Declare result to hold a value used below.
    const result = await task();
    // Call message with the supplied arguments.
    message(result || "");
  // Close the current block or expression and continue the statement.
  } catch (error) {
    // Call fieldErrors with the supplied arguments.
    fieldErrors(error);
    // Call message with the supplied arguments.
    message(error.message, true);
  // Close the current block or expression and continue the statement.
  } finally {
    // Update panel.inert with the value from this expression.
    panel.inert = false;
    // Run the following action only when this condition is true.
    if (focus?.isConnected) focus.focus({ preventScroll: true });
  // Close the current block, list, or call.
  }
// Close the current block, list, or call.
}
// Declare logoutButton to find the matching HTML element.
const logoutButton = findEl("#logout");
// Run the following action only when this condition is true.
if (logoutButton)
  // Connect this browser event to the function that handles it.
  logoutButton.onclick = () =>
    // Call runTask with the supplied arguments.
    runTask(async () => {
      // Send this request through the shared API helper and wait for its response.
      await api("/auth/logout", { method: "POST" });
      // Call auth.clear with the supplied arguments.
      auth.clear();
      // Call location.replace with the supplied arguments.
      location.replace("login.html");
    // Close the current block, list, or call.
    });
