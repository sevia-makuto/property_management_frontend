
import { sendRequest } from "../../../services/api";

// Retrieve units across all properties.
export function getAdminUnits(filters = {}) {
    const params = new URLSearchParams();

    params.set("status", filters.status || "all");

    if (filters.q) {
        params.set("q", filters.q);
    }

    return sendRequest(`/units?${params.toString()}`);
}

// Update a unit.
export function updateAdminUnit(unitId, unitData) {
    return sendRequest(`/units/${unitId}`, {
        method: "PATCH",
        body: unitData,
    });
}

// Archive a unit.
export function archiveAdminUnit(unitId) {
    return sendRequest(`/units/${unitId}/archive`, {
        method: "PATCH",
    });
}

// Restore an archived unit.
export function restoreAdminUnit(unitId) {
    return sendRequest(`/units/${unitId}/restore`, {
        method: "PATCH",
    });
}
