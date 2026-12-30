// Send requests to the external API and manage the current page’s session token.
// Declare isAdmin to hold a value used below.
const isAdmin = location.pathname.includes("/admin/");
// Use separate browser storage keys for the admin area and the customer shop.
// Declare key to hold a value used below.
const key = isAdmin ? "group4-admin" : "group4-shop";
// Declare auth to hold a value used below.
const auth = {
  // Read or change a value stored for this browser tab.
  token: () => sessionStorage.getItem(key),
  // Set the clear property on the current object.
  clear: () => {
    // Read or change a value stored for this browser tab.
    sessionStorage.removeItem(key);
    // Read or change a value stored for this browser tab.
    sessionStorage.removeItem(key + "-name");
  // Close the current block, list, or call.
  },
// Close the current block, list, or call.
};
// Remember the customer page so login can return the shopper to it.
// Define signIn so this behavior can be called by name.
function signIn() {
  // Run the following action only when this condition is true.
  if (!isAdmin)
    // Read or change a value stored for this browser tab.
    sessionStorage.setItem(
      // Continue the current expression, supplying this part to the surrounding statement.
      "return",
      // Call location.pathname.split with the supplied arguments.
      location.pathname.split("/").pop() + location.search + location.hash,
    // Close the current block, list, or call.
    );
  // Call location.assign with the supplied arguments.
  location.assign("login.html");
// Close the current block, list, or call.
}
// This page guard checks for a saved token. Permissions for API actions belong on the server.
// Define requireAdmin so this behavior can be called by name.
function requireAdmin() {
  // Run the following action only when this condition is true.
  if (!auth.token()) {
    // Call location.replace with the supplied arguments.
    location.replace("login.html");
    // Exit this function and pass any result back to its caller.
    return false;
  // Close the current block, list, or call.
  }
  // Exit this function and pass any result back to its caller.
  return true;
// Close the current block, list, or call.
}
// Combine the base URL and endpoint, send the request, and return the parsed response.
// Define api so this behavior can be called by name.
async function api(path, { method = "GET", body } = {}) {
  // Declare headers to hold a value used below.
  const headers = { Accept: "application/json" };
  // Run the following action only when this condition is true.
  if (body) headers["Content-Type"] = "application/json";
  // Send the stored token in the Authorization header for authenticated requests.
  // Run the following action only when this condition is true.
  if (auth.token()) headers.Authorization = "Bearer " + auth.token();
  // Initialize response to hold a value used below.
  let response;
  // Run the operation here so failures can be handled below.
  try {
    // Update response with the value from this expression.
    response = await fetch(API_BASE + path, {
      // Continue the current expression, supplying this part to the surrounding statement.
      method,
      // Continue the current expression, supplying this part to the surrounding statement.
      headers,
      // Set the body property on the current object.
      body: JSON.stringify(body),
    // Close the current block, list, or call.
    });
  // Close the current block or expression and continue the statement.
  } catch {
    // Stop this operation and pass the error to its caller.
    throw new Error(
      // Continue the current expression, supplying this part to the surrounding statement.
      "Cannot reach the shop. Check your connection and try again.",
    // Close the current block, list, or call.
    );
  // Close the current block, list, or call.
  }
  // A 204 response has no body to parse.
  // Run the following action only when this condition is true.
  if (response.status === 204) return null;
  // Declare data to hold a value used below.
  const data = await response.json().catch(() => null);
  // Run the following action only when this condition is true.
  if (!response.ok) {
    // A rejected session is cleared before redirecting to the appropriate login page.
    // Run the following action only when this condition is true.
    if (response.status === 401 && path !== "/auth/login") {
      // Call auth.clear with the supplied arguments.
      auth.clear();
      // Call signIn with the supplied arguments.
      signIn();
    // Close the current block, list, or call.
    }
    // Declare error to hold a value used below.
    const error = data?.error || data;
    // Stop this operation and pass the error to its caller.
    throw Object.assign(
      // Continue the current expression, supplying this part to the surrounding statement.
      new Error(
        // Continue the current expression, supplying this part to the surrounding statement.
        error?.message ||
          // Continue the current expression, supplying this part to the surrounding statement.
          {
            // Set the 401 property on the current object.
            401: "Email or password is incorrect.",
            // Set the 403 property on the current object.
            403: "You do not have permission to do that.",
            // Set the 404 property on the current object.
            404: "Record not found.",
            // Set the 422 property on the current object.
            422: "Please check the highlighted fields and try again.",
          // Close the current block or expression and continue the statement.
          }[response.status] ||
          // Continue the current expression, supplying this part to the surrounding statement.
          "Request failed. Please try again.",
      // Close the current block, list, or call.
      ),
      // Continue the current expression, supplying this part to the surrounding statement.
      {
        // Set the status property on the current object.
        status: response.status,
        // Set the errors property on the current object.
        errors: error?.errors,
      // Close the current block, list, or call.
      },
    // Close the current block, list, or call.
    );
  // Close the current block, list, or call.
  }
  // Run the following action only when this condition is true.
  if (data === null) throw new Error("Unexpected server response.");
  // Exit this function and pass any result back to its caller.
  return data;
// Close the current block, list, or call.
}
