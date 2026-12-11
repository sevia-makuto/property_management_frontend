
import { sendRequest } from "../../../services/api";

// ==========================================
// ACCEPT LANDLORD INVITATION
// ==========================================

export async function acceptLandlordInvitation(invitationData) {
    return sendRequest("/landlord-invitations/accept", {
        method: "POST",
        body: JSON.stringify(invitationData),
    });
}
