
import { sendRequest } from "./authService";

// Send a new landlord invitation.
export async function createLandlordInvitation(email) {
    return sendRequest(
        "/admin/landlord-invitations",
        "POST",
        { email }
    );
}

// Retrieve all landlord invitations.
export async function getLandlordInvitations() {
    return sendRequest(
        "/admin/landlord-invitations",
        "GET"
    );
}

// Revoke an existing landlord invitation.
export async function revokeLandlordInvitation(invitationId) {
    return sendRequest(
        `/admin/landlord-invitations/${invitationId}/revoke`,
        "PATCH"
    );
}
