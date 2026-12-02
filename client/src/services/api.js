// Small wrapper around fetch for the /api/auth endpoints.
// Every call resolves to the JSON body; failures throw an Error carrying the server message, status and code.
async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(`/api/auth${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw Object.assign(new Error("Can't reach the server. Check your connection and try again."), { status: 0 });
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong. Please try again.");
    error.status = response.status;
    error.code = data.code;
    throw error;
  }
  return data;
}

export const registerUser = (details) => request("/register", { method: "POST", body: details });
export const loginUser = (details) => request("/login", { method: "POST", body: details });
export const requestPasswordReset = (email) => request("/forgot-password", { method: "POST", body: { email } });
export const verifyResetToken = (token) => request(`/reset-password/${encodeURIComponent(token)}`);
export const resetPassword = (token, password, confirmPassword) =>
  request(`/reset-password/${encodeURIComponent(token)}`, { method: "POST", body: { password, confirmPassword } });
