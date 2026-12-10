
import { sendRequest } from "../../../services/api";

// ==========================================
// GET USER NOTIFICATIONS
// ==========================================

export async function getNotifications({
    limit = 20,
    offset = 0,
} = {}) {
    const query = new URLSearchParams({
        limit: String(limit),
        offset: String(offset),
    });

    return sendRequest(`/notifications?${query.toString()}`);
}

// ==========================================
// GET UNREAD NOTIFICATION COUNT
// ==========================================

export async function getUnreadNotificationCount() {
    return sendRequest("/notifications/unread-count");
}

// ==========================================
// MARK ONE NOTIFICATION AS READ
// ==========================================

export async function markNotificationAsRead(notificationId) {
    return sendRequest(
        `/notifications/${notificationId}/read`,
        {
            method: "PATCH",
        }
    );
}

// ==========================================
// MARK ALL NOTIFICATIONS AS READ
// ==========================================

export async function markAllNotificationsAsRead() {
    return sendRequest("/notifications/read-all", {
        method: "PATCH",
    });
}
