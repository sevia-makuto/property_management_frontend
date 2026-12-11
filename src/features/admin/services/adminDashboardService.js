import { sendRequest } from "../../../services/authService";

/**
 * Retrieves dashboard information for the authenticated
 * platform administrator.
 */
export function getAdminDashboard() {
    return sendRequest("/admin/dashboard");
}