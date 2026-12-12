import { sendRequest } from "../../../services/api";

// Accept a landlord invitation.
export async function acceptLandlordInvitation(invitationData) {
    return sendRequest("/landlord-invitations/accept", {
        method: "POST",
        body: invitationData,
    });
}