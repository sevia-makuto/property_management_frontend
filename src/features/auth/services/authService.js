
const API_BASE_URL = "http://localhost:3000/api";

let csrfToken = null;


// ==========================================
// GET CSRF TOKEN
// ==========================================

export async function getCsrfToken() {
    const response = await fetch(
        `${API_BASE_URL}/auth/csrf-token`,
        {
            method: "GET",
            credentials: "include",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to get CSRF token");
    }

    csrfToken = data.csrfToken;

    return csrfToken;
}


// ==========================================
// GENERAL REQUEST HELPER
// ==========================================

export async function sendRequest(endpoint, method, body = null) {
    if (!csrfToken) {
        await getCsrfToken();
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
        },
        ...(body !== null && {
            body: JSON.stringify(body),
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}


// ==========================================
// REGISTER USER
// ==========================================

export async function registerUser(userData) {
    return sendRequest("/auth/register", "POST", userData);
}


// ==========================================
// LOGIN USER
// ==========================================

export async function loginUser(credentials) {
    const data = await sendRequest(
        "/auth/login",
        "POST",
        credentials
    );

    csrfToken = null;

    return data;
}


// ==========================================
// GET CURRENT USER
// ==========================================

export async function getCurrentUser() {
    const response = await fetch(
        `${API_BASE_URL}/auth/me`,
        {
            method: "GET",
            credentials: "include",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to retrieve user");
    }

    return data;
}


// ==========================================
// UPDATE LANDLORD PROFILE
// ==========================================

export async function updateLandlordProfile(profileData) {
    return sendRequest(
        "/auth/profile",
        "PATCH",
        profileData
    );
}


// ==========================================
// UPDATE PROPERTY MANAGER PROFILE
// ==========================================

export async function updatePropertyManagerProfile(profileData) {
    return sendRequest(
        "/auth/profile",
        "PATCH",
        profileData
    );
}


// ==========================================
// GET NOTIFICATION PREFERENCES
// ==========================================

export async function getNotificationPreferences() {
    const response = await fetch(
        `${API_BASE_URL}/settings/notifications`,
        {
            method: "GET",
            credentials: "include",
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to retrieve notification preferences"
        );
    }

    return data;
}


// ==========================================
// UPDATE NOTIFICATION PREFERENCES
// ==========================================

export async function updateNotificationPreferences(preferences) {
    return sendRequest(
        "/settings/notifications",
        "PUT",
        preferences
    );
}


// ==========================================
// CHANGE PASSWORD
// ==========================================

export async function changePassword(passwordData) {
    return sendRequest(
        "/auth/change-password",
        "PUT",
        passwordData
    );
}


// ==========================================
// LOGOUT USER
// ==========================================

export async function logoutUser() {
    try {
        return await sendRequest("/auth/logout", "POST");
    } finally {
        csrfToken = null;
    }
}


// ==========================================
// FORGOT PASSWORD
// ==========================================

export async function forgotPassword(email) {
    return sendRequest(
        "/auth/forgot-password",
        "POST",
        { email }
    );
}


// ==========================================
// RESET PASSWORD
// ==========================================

export async function resetPassword(token, newPassword) {
    const data = await sendRequest(
        "/auth/reset-password",
        "POST",
        {
            token,
            newPassword,
        }
    );

    csrfToken = null;

    return data;
}
