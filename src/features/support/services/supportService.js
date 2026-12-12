
import { sendRequest } from "../../../services/api";

const SUPPORT_BASE = "/support";

// USER SUPPORT FUNCTIONS

export async function createSupportTicket(ticketData) {
    return sendRequest(`${SUPPORT_BASE}/tickets`, {
        method: "POST",
        body: ticketData,
    });
}

export async function getMySupportTickets({
    limit = 20,
    offset = 0,
} = {}) {
    const params = new URLSearchParams({
        limit: String(limit),
        offset: String(offset),
    });

    return sendRequest(
        `${SUPPORT_BASE}/my-tickets?${params.toString()}`
    );
}

export async function getSupportTicket(ticketId) {
    if (!ticketId) {
        throw new Error("A ticket ID is required.");
    }

    return sendRequest(
        `${SUPPORT_BASE}/tickets/${encodeURIComponent(ticketId)}`
    );
}

export async function sendSupportMessage(ticketId, message) {
    if (!ticketId) {
        throw new Error("A ticket ID is required.");
    }

    return sendRequest(
        `${SUPPORT_BASE}/tickets/${encodeURIComponent(ticketId)}/messages`,
        {
            method: "POST",
            body: { message },
        }
    );
}

// ADMIN SUPPORT FUNCTIONS

export async function getAdminSupportTickets({
    limit = 100,
    offset = 0,
} = {}) {
    const params = new URLSearchParams({
        limit: String(limit),
        offset: String(offset),
    });

    return sendRequest(
        `${SUPPORT_BASE}/admin/tickets?${params.toString()}`
    );
}

export async function getAdminSupportTicket(ticketId) {
    if (!ticketId) {
        throw new Error("A ticket ID is required.");
    }

    return sendRequest(
        `${SUPPORT_BASE}/admin/tickets/${encodeURIComponent(ticketId)}`
    );
}

export async function updateSupportTicketStatus(ticketId, status) {
    if (!ticketId) {
        throw new Error("A ticket ID is required.");
    }

    return sendRequest(
        `${SUPPORT_BASE}/admin/tickets/${encodeURIComponent(ticketId)}/status`,
        {
            method: "PATCH",
            body: { status },
        }
    );
}
