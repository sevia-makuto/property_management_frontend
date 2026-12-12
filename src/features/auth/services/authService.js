
import {
    sendRequest,
    clearCsrfToken,
} from "../../../services/api";

/**
 * Register a user.
 *
 * NOTE:
 * Public landlord registration is disabled by the backend.
 * Landlord onboarding must use the invitation workflow.
 */
export async function registerUser(userData) {
    return sendRequest("/auth/register", {
        method: "POST",
        body: userData,
    });
}

/**
 * Authenticate a user.
 */
export async function loginUser(credentials) {
    const response = await sendRequest("/auth/login", {
        method: "POST",
        body: credentials,
    });

    // Login regenerates the Express session.
    // The previous session's CSRF token must not be reused.
    clearCsrfToken();

    return response;
}

/**
 * Get the currently authenticated user.
 */
export async function getCurrentUser() {
    return sendRequest("/auth/me");
}

/**
 * Update a landlord's profile.
 */
export async function updateLandlordProfile(profileData) {
    return sendRequest("/auth/profile", {
        method: "PATCH",
        body: profileData,
    });
}

/**
 * Update a property manager's profile.
 */
export async function updatePropertyManagerProfile(profileData) {
    return sendRequest("/auth/profile", {
        method: "PATCH",
        body: profileData,
    });
}

/**
 * Get notification preferences.
 */
export async function getNotificationPreferences() {
    return sendRequest("/settings/notifications");
}

/**
 * Update notification preferences.
 */
export async function updateNotificationPreferences(preferences) {
    return sendRequest("/settings/notifications", {
        method: "PUT",
        body: preferences,
    });
}

/**
 * Change the authenticated user's password.
 */
export async function changePassword(passwordData) {
    return sendRequest("/auth/change-password", {
        method: "PUT",
        body: passwordData,
    });
}

/**
 * Log out the current user.
 */
export async function logoutUser() {
    try {
        return await sendRequest("/auth/logout", {
            method: "POST",
        });
    } finally {
        clearCsrfToken();
    }
}

/**
 * Request a password-reset email.
 */
export async function forgotPassword(email) {
    return sendRequest("/auth/forgot-password", {
        method: "POST",
        body: { email },
    });
}

/**
 * Reset a password using the emailed token.
 */
export async function resetPassword(token, newPassword) {
    try {
        return await sendRequest("/auth/reset-password", {
            method: "POST",
            body: {
                token,
                newPassword,
            },
        });
    } finally {
        clearCsrfToken();
    }
}
