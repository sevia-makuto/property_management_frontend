
import { sendRequest } from "../../../services/api";

export async function getAuditLogs(filters = {}) {
    const params = new URLSearchParams();

    if (filters.q) params.set("q", filters.q);
    if (filters.action) params.set("action", filters.action);
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);

    params.set("page", String(filters.page || 1));
    params.set("limit", String(filters.limit || 20));

    return sendRequest(`/audit-logs?${params.toString()}`);
}
