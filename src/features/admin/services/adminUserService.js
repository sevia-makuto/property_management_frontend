import { sendRequest } from "../../../services/api";

export function getAdminUsers(filters = {}) {
    const params = new URLSearchParams();

    if (filters.q) params.set("q", filters.q);
    if (filters.role) params.set("role", filters.role);
    if (filters.status) params.set("status", filters.status);

    const query = params.toString();

    return sendRequest(
        `/admin/users${query ? `?${query}` : ""}`
    );
}

export function getAdminUser(userId) {
    return sendRequest(`/admin/users/${userId}`);
}

export function updateAdminUserStatus(userId, isActive) {
    return sendRequest(`/admin/users/${userId}/status`, {
        method: "PATCH",
        body: {
            is_active: isActive,
        },
    });
}