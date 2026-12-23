// Standalone preview support. Replace with the course shared files at integration.
const auth = {
  token: () => sessionStorage.getItem("group4-admin"),
  clear: () => sessionStorage.removeItem("group4-admin")
};
function requireAdmin() {
  if (!auth.token()) {
    location.replace("login.html");
    return false;
  }
  return true;
}
async function api(path, {method = "GET", body} = {}) {
  const headers = {Accept: "application/json", "Content-Type": "application/json"};
  if (auth.token()) headers.Authorization = "Bearer " + auth.token();
  let response;
  try {
    response = await fetch(API_BASE + path, {method, headers, body: JSON.stringify(body)});
  } catch {
    throw new Error("Cannot reach the shop. Check your connection and try again.");
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && path !== "/auth/login") {
      auth.clear();
      requireAdmin();
    }
    const error = data?.error || data;
    throw Object.assign(new Error(error?.message || ({
      403: "Administrator access required.", 404: "Record not found."
    })[response.status] || "Request failed. Please try again."), {
      status: response.status, errors: error?.errors
    });
  }
  if (data === null) throw new Error("Unexpected server response.");
  return data;
}
