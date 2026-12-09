
import { sendRequest } from "../../../services/authService";

// ==========================================
// GET MANAGERS ASSIGNED TO A PROPERTY
// ==========================================

export async function getPropertyManagers(
  propertyId,
  status = "active"
) {
  return sendRequest(
    `/properties/${propertyId}/managers?status=${status}`
  );
}



 
// ==========================================
// GET MANAGER DASHBOARD DATA
// ==========================================

export async function getManagerDashboard() {
  return sendRequest("/manager/dashboard");
}


// ==========================================
// INVITE A MANAGER BY EMAIL
// ==========================================

export async function invitePropertyManager(propertyId, email) {
  return sendRequest(
    `/properties/${propertyId}/managers/invite`,
    {
      method: "POST",
      body: JSON.stringify({ email }),
    }
  );
}

// ==========================================
// ASSIGN AN EXISTING MANAGER
// ==========================================

export async function assignExistingManager(
  propertyId,
  managerId
) {
  return sendRequest(
    `/properties/${propertyId}/managers/${managerId}/assign`,
    {
      method: "POST",
    }
  );
}

// ==========================================
// REVOKE A MANAGER'S ASSIGNMENT
// ==========================================

export async function revokePropertyManager(
  propertyId,
  managerId
) {
  return sendRequest(
    `/properties/${propertyId}/managers/${managerId}`,
    {
      method: "DELETE",
    }
  );
}

// ==========================================
// GET LANDLORD'S PROPERTIES
// ==========================================

export async function getManagerProperties() {
  return sendRequest("/properties?status=active");
}
