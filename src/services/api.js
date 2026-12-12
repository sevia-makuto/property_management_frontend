
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const API_BASE_URL = `${API_URL.replace(/\/+$/, "")}/api`;

let csrfToken = null;

/**
 * Obtain a CSRF token associated with the current Express session.
 * The session cookie is maintained by the browser.
 */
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
        throw new Error(
            data.message || "Unable to obtain the security token."
        );
    }

    if (!data.csrfToken) {
        throw new Error("The server did not return a CSRF token.");
    }

    csrfToken = data.csrfToken;

    return csrfToken;
}

/**
 * Clear the cached token.
 * Call this after login, logout, or a session change.
 */
export function clearCsrfToken() {
    csrfToken = null;
}

/**
 * Shared API request function.
 *
 * All API requests use the same base URL, session credentials,
 * response handling, and CSRF protection.
 */
export async function sendRequest(path, options = {}) {
    const method = (options.method || "GET").toUpperCase();

    const headers = {
        Accept: "application/json",
        ...options.headers,
    };

    let body = options.body;

    const isFormData =
        typeof FormData !== "undefined" && body instanceof FormData;

    if (body !== undefined && body !== null && !isFormData) {
        headers["Content-Type"] =
            headers["Content-Type"] || "application/json";

        if (
            typeof body !== "string" &&
            headers["Content-Type"].includes("application/json")
        ) {
            body = JSON.stringify(body);
        }
    }

    const isSafeMethod = ["GET", "HEAD", "OPTIONS"].includes(method);

    if (!isSafeMethod) {
        headers["X-CSRF-Token"] = await getCsrfToken();
    }

    const normalizedPath = path.startsWith("/") ? path : `/${path}`;

    const response = await fetch(
        `${API_BASE_URL}${normalizedPath}`,
        {
            ...options,
            method,
            headers,
            body,
            credentials: "include",
        }
    );

    const contentType = response.headers.get("content-type");

    let data = null;

    if (response.status !== 204) {
        if (contentType?.includes("application/json")) {
            data = await response.json();
        } else {
            data = await response.text();
        }
    }

    if (!response.ok) {
        if (data?.code === "EBADCSRFTOKEN") {
            clearCsrfToken();
        }

        const message =
            data?.message ||
            data?.error ||
            (typeof data === "string" && data) ||
            "Something went wrong. Please try again.";

        const error = new Error(message);

        error.status = response.status;
        error.code = data?.code || null;

        throw error;
    }

    return data;
}
