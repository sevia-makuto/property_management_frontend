import { sendRequest } from "../../../services/authService";

/**
 * Retrieves dashboard information for the authenticated landlord.
 */
export function getLandlordDashboard() {
    return sendRequest("/landlord/dashboard");
}