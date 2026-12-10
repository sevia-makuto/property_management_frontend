
import { sendRequest } from "../../../services/api";

// ==========================================
// TENANT: GET MY MAINTENANCE REQUESTS
// ==========================================

export async function getMyMaintenanceRequests() {
  return sendRequest("/maintenance/my-requests");
}

// ==========================================
// TENANT: SUBMIT A MAINTENANCE REQUEST
// ==========================================

export async function createMaintenanceRequest(requestData) {
  return sendRequest("/maintenance/requests", {
    method: "POST",
    body: JSON.stringify(requestData),
  });
}

// ==========================================
// LANDLORD / MANAGER: GET ACCESSIBLE REQUESTS
// ==========================================

export async function getMaintenanceRequests(filters = {}) {
  const query = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });

  const queryString = query.toString();

  return sendRequest(
    `/maintenance/requests${queryString ? `?${queryString}` : ""}`
  );
}

// ==========================================
// MANAGEMENT: GET ONE REQUEST
// ==========================================

export async function getMaintenanceRequestById(requestId) {
  return sendRequest(`/maintenance/requests/${requestId}`);
}

// ==========================================
// MANAGEMENT: ASSIGN REQUEST
// ==========================================

export async function assignMaintenanceRequest(
  requestId,
  assigneeUserId
) {
  return sendRequest(`/maintenance/requests/${requestId}/assign`, {
    method: "PATCH",
    body: JSON.stringify({
      assignee_user_id: assigneeUserId,
    }),
  });
}

// ==========================================
// MANAGEMENT: UPDATE REQUEST STATUS
// ==========================================

export async function updateMaintenanceStatus(
  requestId,
  status,
  resolutionNotes
) {
  const requestBody = { status };

  if (resolutionNotes !== undefined && resolutionNotes !== null) {
    requestBody.resolution_notes = resolutionNotes;
  }

  return sendRequest(`/maintenance/requests/${requestId}/status`, {
    method: "PATCH",
    body: JSON.stringify(requestBody),
  });
}






export async function verifyMaintenanceRequest(
  requestId,
  decision,
  reason
) {
  return sendRequest(`/maintenance/requests/${requestId}/verify`, {
    method: "PATCH",
    body: JSON.stringify({
      decision,
      ...(reason ? { reason } : {}),
    }),
  });
}
