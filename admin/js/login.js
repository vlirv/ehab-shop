// MODULE A1 · Owner: Suhayib
// Submit the admin login form, check the API role, and save the admin token.
// Connect this browser event to the function that handles it.
document.querySelector("form").onsubmit = async (event) => {
  // Keep the browser on this page while JavaScript sends the form to the API.
  // Prevent the browser’s default action so this handler can take over.
  event.preventDefault();
  // Declare form to hold a value used below.
  const form = event.currentTarget;
    // Read or update the visible text on the selected element.
    all("form small").forEach((n) => (n.textContent = ""));
  // Repeat the following logic for each matching item or iteration.
  for (const f of form.elements) f.removeAttribute("aria-invalid");
  // Continue the current expression, supplying this part to the surrounding statement.
  await runTask(async () => {
    // Turn the named form fields into an object and send it as JSON.
    // Declare result to read the API response.
    const result = await api("/auth/login", {
      // Set the method property on the current object.
      method: "POST",
      // Set the body property on the current object.
      body: Object.fromEntries(new FormData(form)),
    // Close the current block, list, or call.
    });
    // The login response supplies the role. Continue only for an admin with a token.
    // Run the following action only when this condition is true.
    if (result.user.role !== "admin" || !result.token)
      // Stop this operation and pass the error to its caller.
      throw new Error("Use an administrator account.");
    // Later admin requests read this token and send it back to the API.
    // Read or change a value stored for this browser tab.
    sessionStorage.setItem("group4-admin", result.token);
    // Call location.replace with the supplied arguments.
    location.replace("index.html");
  // Close the current block, list, or call.
  });
// Close the current block, list, or call.
};