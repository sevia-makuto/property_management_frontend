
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
    body: requestData,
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
// LANDLORD: ASSIGN MAINTENANCE REQUEST
// ==========================================
// Supported payloads:
//
// { handler_type: "landlord" }
//
// {
//   handler_type: "property_manager",
//   assignee_user_id: "UUID"
// }
//
// {
//   handler_type: "external_worker",
//   external_worker_name: "Worker name",
//   external_worker_phone: "Phone number"
// }

export async function assignMaintenanceRequest(
  requestId,
  assignmentData
) {
  return sendRequest(`/maintenance/requests/${requestId}/assign`, {
    method: "PATCH",
    body: assignmentData,
  });
}

// ==========================================
// LANDLORD / ASSIGNED MANAGER: UPDATE STATUS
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
    body: requestBody,
  });
}

// ==========================================
// TENANT: VERIFY COMPLETED REPAIR
// ==========================================

export async function verifyMaintenanceRequest(
  requestId,
  decision,
  reason
) {
  return sendRequest(`/maintenance/requests/${requestId}/verify`, {
    method: "PATCH",
    body: {
      decision,
      ...(reason ? { reason } : {}),
    },
  });
}

// ==========================================
// LANDLORD: FINAL REVIEW OF COMPLETED REPAIR
// ==========================================
// decision: "approve" or "reject"

export async function reviewMaintenanceRequest(
  requestId,
  decision,
  reason
) {
  return sendRequest(
    `/maintenance/requests/${requestId}/final-review`,
    {
      method: "PATCH",
      body: {
        decision,
        ...(reason ? { reason } : {}),
      },
    }
  );
}

// ==========================================
// MAINTENANCE EXPENSES
// These operations remain independent of repair status.
// ==========================================

// GET EXPENSE HISTORY FOR A MAINTENANCE REQUEST

export async function getMaintenanceExpenses(requestId) {
  return sendRequest(
    `/maintenance/requests/${requestId}/expenses`
  );
}

// CREATE A MAINTENANCE EXPENSE

export async function createMaintenanceExpense(expenseData) {
  return sendRequest("/maintenance/expenses", {
    method: "POST",
    body: expenseData,
  });
}

// APPROVE OR REJECT AN EXPENSE

export async function reviewMaintenanceExpense(
  expenseId,
  decision,
  rejectionReason
) {
  return sendRequest(
    `/maintenance/expenses/${expenseId}/review`,
    {
      method: "PATCH",
      body: {
        decision,
        ...(rejectionReason
          ? { rejection_reason: rejectionReason }
          : {}),
      },
    }
  );
}

// RECORD PAYMENT OR REIMBURSEMENT

export async function settleMaintenanceExpense(
  expenseId,
  action
) {
  return sendRequest(
    `/maintenance/expenses/${expenseId}/settlement`,
    {
      method: "PATCH",
      body: { action },
    }
  );
}
