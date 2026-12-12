
import { sendRequest } from "../../../services/api";

// Create a landlord invitation.
export async function createLandlordInvitation(email) {
    return sendRequest("/admin/landlord-invitations", {
        method: "POST",
        body: { email },
    });
}

// Retrieve all landlord invitations.
export async function getLandlordInvitations() {
    return sendRequest("/admin/landlord-invitations");
}

// Revoke an existing landlord invitation.
export async function revokeLandlordInvitation(invitationId) {
    return sendRequest(
        `/admin/landlord-invitations/${invitationId}/revoke`,
        {
            method: "PATCH",
        }
    );
}
