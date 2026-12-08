
import {
  sendRequest,
  clearCsrfToken,
} from "./api";

// Register a landlord account.
export async function registerUser(userData) {
  return sendRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

// Log in and establish a session.
export async function loginUser(credentials) {
  const data = await sendRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

  // Login regenerates the session on the backend.
  // The next modifying request needs a new CSRF token.
  clearCsrfToken();

  return data;
}

// Retrieve the authenticated user.
export async function getCurrentUser() {
  return sendRequest("/auth/me");
}

// Update landlord profile.
export async function updateLandlordProfile(profileData) {
  return sendRequest("/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(profileData),
  });
}

// Log out and destroy the session.
export async function logoutUser() {
  try {
    return await sendRequest("/auth/logout", {
      method: "POST",
    });
  } finally {
    clearCsrfToken();
  }
}

// Request a password reset email.
export async function forgotPassword(email) {
  return sendRequest("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

// Submit a new password.
export async function resetPassword(resetData) {
  return sendRequest("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(resetData),
  });
}

// Create a property.
export async function createProperty(propertyData) {
  return sendRequest("/properties", {
    method: "POST",
    body: JSON.stringify(propertyData),
  });
}

// Export shared request utilities if needed elsewhere.
export { sendRequest };
