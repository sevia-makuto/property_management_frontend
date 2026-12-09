
import { sendRequest } from "../../../services/api";

// Retrieve the landlord's payment financial summary.
export async function getLandlordPaymentSummary() {
    return sendRequest("/payments/landlord/summary");
}

// Retrieve landlord payment history with optional filters.
export async function getLandlordPayments(filters = {}) {
    const params = new URLSearchParams();

    if (filters.propertyId) {
        params.set("propertyId", filters.propertyId);
    }

    if (filters.status) {
        params.set("status", filters.status);
    }

    if (filters.paymentMethod) {
        params.set("paymentMethod", filters.paymentMethod);
    }

    if (filters.search) {
        params.set("search", filters.search);
    }

    if (filters.fromDate) {
        params.set("fromDate", filters.fromDate);
    }

    if (filters.toDate) {
        params.set("toDate", filters.toDate);
    }

    if (filters.page) {
        params.set("page", filters.page);
    }

    if (filters.limit) {
        params.set("limit", filters.limit);
    }

    const queryString = params.toString();

    const endpoint = queryString
        ? `/payments/landlord?${queryString}`
        : "/payments/landlord";

    return sendRequest(endpoint);
}

// Reverse a landlord payment.
export async function reverseLandlordPayment(paymentId, reversalData) {
    return sendRequest(`/payments/${paymentId}/reverse`, {
        method: "POST",
        body: JSON.stringify(reversalData),
    });
}
