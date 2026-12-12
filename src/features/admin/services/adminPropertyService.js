
import { sendRequest } from "../../../services/api";

export function getAdminProperties(status = "all") {
    const params = new URLSearchParams();

    params.set("status", status);

    return sendRequest(`/properties?${params.toString()}`);
}

export function createAdminProperty(propertyData) {
    return sendRequest("/properties", {
        method: "POST",
        body: propertyData,
    });
}

export function archiveAdminProperty(propertyId) {
    return sendRequest(`/properties/${propertyId}/archive`, {
        method: "PATCH",
    });
}

export function restoreAdminProperty(propertyId) {
    return sendRequest(`/properties/${propertyId}/restore`, {
        method: "PATCH",
    });
}
