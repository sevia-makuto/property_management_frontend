
import { sendRequest } from "../../../services/api";

// Retrieve all landlord invitations.
export async function getLandlordInvitations() {
    return sendRequest("/admin/landlord-invitations");
}

// Create a landlord invitation.
export async function createLandlordInvitation(email) {
    return sendRequest("/admin/landlord-invitations", {
        method: "POST",
        body: { email },
    });
}

// Revoke a landlord invitation.
export async function revokeLandlordInvitation(invitationId) {
    return sendRequest(
        `/admin/landlord-invitations/${invitationId}/revoke`,
        {
            method: "PATCH",
        }
    );
}
