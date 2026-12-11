import { sendRequest } from "./authService";

// ==========================================
// GET ALL LANDLORD INVITATIONS
// ==========================================

export async function getLandlordInvitations() {
    return sendRequest(
        "/admin/landlord-invitations",
        "GET"
    );
}

// ==========================================
// CREATE LANDLORD INVITATION
// ==========================================

export async function createLandlordInvitation(email) {
    return sendRequest(
        "/admin/landlord-invitations",
        "POST",
        { email }
    );
}

// ==========================================
// REVOKE LANDLORD INVITATION
// ==========================================

export async function revokeLandlordInvitation(invitationId) {
    return sendRequest(
        `/admin/landlord-invitations/${invitationId}/revoke`,
        "PATCH"
    );
}