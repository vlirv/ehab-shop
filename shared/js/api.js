const isAdmin = location.pathname.includes("/admin/");
const key = isAdmin ? "group4-admin" : "group4-shop";
const auth = {
  token: () => sessionStorage.getItem(key),
  clear: () => {
    sessionStorage.removeItem(key);
    sessionStorage.removeItem(key + "-name");
  },
};
function signIn() {
  if (!isAdmin)
    sessionStorage.setItem(
      "return",
      location.pathname.split("/").pop() + location.search + location.hash,
    );
  location.assign("login.html");
}
function requireAdmin() {
  if (!auth.token()) {
    location.replace("login.html");
    return false;
  }
  return true;
}
async function api(path, { method = "GET", body } = {}) {
  const headers = { Accept: "application/json" };
  if (body) headers["Content-Type"] = "application/json";
  if (auth.token()) headers.Authorization = "Bearer " + auth.token();
  let response;
  try {
    response = await fetch(API_BASE + path, {
      method,
      headers,
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(
      "Cannot reach the shop. Check your connection and try again.",
    );
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && path !== "/auth/login") {
      auth.clear();
      signIn();
    }
    const error = data?.error || data;
    throw Object.assign(
      new Error(
        error?.message ||
          {
            401: "Email or password is incorrect.",
            403: "You do not have permission to do that.",
            404: "Record not found.",
            422: "Please check the highlighted fields and try again.",
          }[response.status] ||
          "Request failed. Please try again.",
      ),
      {
        status: response.status,
        errors: error?.errors,
      },
    );
  }
  if (data === null) throw new Error("Unexpected server response.");
  return data;
}
