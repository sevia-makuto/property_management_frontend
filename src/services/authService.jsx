
import {
    sendRequest,
    clearCsrfToken,
} from "./api";

// ==========================================
// AUTHENTICATION
// ==========================================

// Public registration is disabled by the backend.
// Landlord onboarding uses invitations.
export async function registerUser(userData) {
    return sendRequest("/auth/register", {
        method: "POST",
        body: userData,
    });
}

export async function loginUser(credentials) {
    const data = await sendRequest("/auth/login", {
        method: "POST",
        body: credentials,
    });

    // The backend regenerates the session during login.
    clearCsrfToken();

    return data;
}

export async function getCurrentUser() {
    return sendRequest("/auth/me");
}

export async function logoutUser() {
    try {
        return await sendRequest("/auth/logout", {
            method: "POST",
        });
    } finally {
        clearCsrfToken();
    }
}

// ==========================================
// PASSWORD MANAGEMENT
// ==========================================

export async function forgotPassword(email) {
    return sendRequest("/auth/forgot-password", {
        method: "POST",
        body: { email },
    });
}

// Supports both resetPassword({ token, newPassword })
// and resetPassword(token, newPassword).
export async function resetPassword(resetData, newPassword) {
    const body =
        typeof resetData === "object" && resetData !== null
            ? resetData
            : {
                token: resetData,
                newPassword,
            };

    try {
        return await sendRequest("/auth/reset-password", {
            method: "POST",
            body,
        });
    } finally {
        clearCsrfToken();
    }
}

export async function changePassword(passwordData) {
    return sendRequest("/auth/change-password", {
        method: "PUT",
        body: passwordData,
    });
}

// ==========================================
// USER PROFILES
// ==========================================

export async function updateLandlordProfile(profileData) {
    return sendRequest("/auth/profile", {
        method: "PATCH",
        body: profileData,
    });
}

export async function updatePropertyManagerProfile(profileData) {
    return sendRequest("/auth/profile", {
        method: "PATCH",
        body: profileData,
    });
}

// ==========================================
// NOTIFICATION SETTINGS
// ==========================================

export async function getNotificationPreferences() {
    return sendRequest("/settings/notifications");
}

export async function updateNotificationPreferences(preferences) {
    return sendRequest("/settings/notifications", {
        method: "PUT",
        body: preferences,
    });
}

// ==========================================
// PROPERTY
// ==========================================

export async function createProperty(propertyData) {
    return sendRequest("/properties", {
        method: "POST",
        body: propertyData,
    });
}

// ==========================================
// SHARED REQUEST UTILITIES
// ==========================================

export { sendRequest, clearCsrfToken };
