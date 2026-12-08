
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const API_BASE_URL = `${API_URL.replace(/\/+$/, "")}/api`;

let csrfToken = null;

// Obtain a CSRF token for the current session.
export async function getCsrfToken() {
  if (csrfToken) {
    return csrfToken;
  }

  const response = await fetch(`${API_BASE_URL}/auth/csrf-token`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to obtain security token.");
  }

  if (!data.csrfToken) {
    throw new Error("The server did not return a CSRF token.");
  }

  csrfToken = data.csrfToken;

  return csrfToken;
}

// Clear the cached token when the session changes.
export function clearCsrfToken() {
  csrfToken = null;
}

// Central function for all backend requests.
export async function sendRequest(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();

  const headers = {
    Accept: "application/json",
    ...options.headers,
  };

  if (
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers["Content-Type"] = "application/json";
  }

  // Attach CSRF token to requests that modify data.
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    headers["X-CSRF-Token"] = await getCsrfToken();
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    method,
    headers,
    credentials: "include",
  });

  const contentType = response.headers.get("content-type");

  let data;

  if (contentType?.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    if (response.status === 403) {
      clearCsrfToken();
    }

    throw new Error(
      data?.message ||
      data?.error ||
      (typeof data === "string" && data) ||
      "Something went wrong. Please try again."
    );
  }

  return data;
}
