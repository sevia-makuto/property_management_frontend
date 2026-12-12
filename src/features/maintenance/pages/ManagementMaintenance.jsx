
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Wrench,
  Search,
  RefreshCw,
  AlertCircle,
  ClipboardList,
  Clock,
  CheckCircle,
  X,
  Eye,
  History,
  Paperclip,
  UserCheck,
} from "lucide-react";

import {
  getMaintenanceRequests,
  getMaintenanceRequestById,
  assignMaintenanceRequest,
  updateMaintenanceStatus,
  reviewMaintenanceRequest,
} from "../services/maintenanceService";

import MaintenanceExpenses from "../components/MaintenanceExpenses";
import { getPropertyManagers } from "../../managers/services/managerService";
import { useAuth } from "../../auth/context/AuthContext";

import "./ManagementMaintenance.css";

function formatStatus(status = "") {
  return status.replaceAll("_", " ");
}

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getHandlerLabel(handlerType) {
  const labels = {
    landlord: "Landlord",
    property_manager: "Property Manager",
    external_worker: "External Worker",
  };

  return labels[handlerType] || "Not assigned";
}

function ManagementMaintenance() {
  const { user } = useAuth();

  const [searchParams, setSearchParams] = useSearchParams();
  const notificationRequestId = searchParams.get("requestId");

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // Handler assignment states
  const [propertyManagers, setPropertyManagers] = useState([]);
  const [managersLoading, setManagersLoading] = useState(false);
  const [managerLoadError, setManagerLoadError] = useState("");

  const [selectedHandlerType, setSelectedHandlerType] = useState("");
  const [selectedManagerId, setSelectedManagerId] = useState("");
  const [externalWorkerName, setExternalWorkerName] = useState("");
  const [externalWorkerPhone, setExternalWorkerPhone] = useState("");

  const [assigning, setAssigning] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentSuccess, setAssignmentSuccess] = useState("");

  // Repair action states
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");

  // Landlord final-review states
  const [reviewReason, setReviewReason] = useState("");
  const [reviewUpdating, setReviewUpdating] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  // ==========================================
  // LOAD MAINTENANCE REQUESTS
  // ==========================================

  async function loadRequests() {
    try {
      setLoading(true);
      setError("");

      const filters = {};

      if (statusFilter) filters.status = statusFilter;
      if (priorityFilter) filters.priority = priorityFilter;

      const response = await getMaintenanceRequests(filters);

      setRequests(response.requests || []);
    } catch (err) {
      setError(err.message || "Unable to load maintenance requests.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, [statusFilter, priorityFilter]);

  // ==========================================
  // LOAD ACTIVE PROPERTY MANAGERS
  // ==========================================

  const loadPropertyManagers = useCallback(async (propertyId) => {
    try {
      setManagersLoading(true);
      setManagerLoadError("");
      setPropertyManagers([]);

      const response = await getPropertyManagers(propertyId, "active");

      setPropertyManagers(response.managers || []);
    } catch (err) {
      setManagerLoadError(
        err.message || "Unable to load property managers."
      );
    } finally {
      setManagersLoading(false);
    }
  }, []);

  // ==========================================
  // OPEN REQUEST DETAILS
  // ==========================================

  const handleViewDetails = useCallback(async (requestId) => {
    try {
      setSelectedRequest(null);
      setDetailsError("");
      setDetailsLoading(true);

      setPropertyManagers([]);
      setManagerLoadError("");

      setSelectedHandlerType("");
      setSelectedManagerId("");
      setExternalWorkerName("");
      setExternalWorkerPhone("");

      setAssignmentError("");
      setAssignmentSuccess("");

      setResolutionNotes("");
      setStatusError("");
      setStatusSuccess("");

      setReviewReason("");
      setReviewError("");
      setReviewSuccess("");

      const response = await getMaintenanceRequestById(requestId);

      setSelectedRequest(response);

      const request = response.request;

      if (request?.handler_type) {
        setSelectedHandlerType(request.handler_type);
      }

      if (request?.handler_type === "property_manager") {
        setSelectedManagerId(request.assigned_to || "");
      }

      setExternalWorkerName(request?.external_worker_name || "");
      setExternalWorkerPhone(request?.external_worker_phone || "");

      // Only landlords may assign handlers.
      if (
        request?.property_id &&
        user?.role === "landlord"
      ) {
        await loadPropertyManagers(request.property_id);
      }
    } catch (err) {
      setDetailsError(
        err.message || "Unable to retrieve maintenance request details."
      );
    } finally {
      setDetailsLoading(false);
    }
  }, [loadPropertyManagers, user?.role]);

  // ==========================================
  // OPEN REQUEST FROM NOTIFICATION
  // ==========================================

  useEffect(() => {
    if (!notificationRequestId || !user?.id) return;

    handleViewDetails(notificationRequestId);
  }, [notificationRequestId, user?.id, handleViewDetails]);

  // ==========================================
  // CLOSE DETAILS
  // ==========================================

  function closeDetails() {
    const updatedParams = new URLSearchParams(searchParams);
    updatedParams.delete("requestId");

    setSearchParams(updatedParams, { replace: true });

    setSelectedRequest(null);
    setDetailsError("");
    setDetailsLoading(false);

    setPropertyManagers([]);
    setSelectedHandlerType("");
    setSelectedManagerId("");
    setExternalWorkerName("");
    setExternalWorkerPhone("");
    setManagerLoadError("");

    setAssignmentError("");
    setAssignmentSuccess("");

    setResolutionNotes("");
    setStatusError("");
    setStatusSuccess("");

    setReviewReason("");
    setReviewError("");
    setReviewSuccess("");
  }

  // ==========================================
  // ASSIGN HANDLER
  // ==========================================

  async function handleAssignRequest() {
    const detail = selectedRequest?.request;

    if (!detail?.id) {
      setAssignmentError("Maintenance request not found.");
      return;
    }

    if (user?.role !== "landlord") {
      setAssignmentError(
        "Only the property's landlord can assign a maintenance handler."
      );
      return;
    }

    if (!["open", "assigned"].includes(detail.status)) {
      setAssignmentError(
        "This request can no longer be assigned in its current status."
      );
      return;
    }

    if (!selectedHandlerType) {
      setAssignmentError("Please select a maintenance handler.");
      return;
    }

    let assignmentData;

    if (selectedHandlerType === "landlord") {
      assignmentData = {
        handler_type: "landlord",
      };
    } else if (selectedHandlerType === "property_manager") {
      if (!selectedManagerId) {
        setAssignmentError("Please select an active property manager.");
        return;
      }

      const selectedManager = propertyManagers.find(
        (manager) =>
          manager.manager_id === selectedManagerId &&
          manager.assignment_status === "active"
      );

      if (!selectedManager) {
        setAssignmentError(
          "The selected property manager is not actively assigned to this property."
        );
        return;
      }

      assignmentData = {
        handler_type: "property_manager",
        assignee_user_id: selectedManagerId,
      };
    } else if (selectedHandlerType === "external_worker") {
      if (externalWorkerName.trim().length < 2) {
        setAssignmentError(
          "Please enter the external worker's name."
        );
        return;
      }

      assignmentData = {
        handler_type: "external_worker",
        external_worker_name: externalWorkerName.trim(),
        ...(externalWorkerPhone.trim()
          ? { external_worker_phone: externalWorkerPhone.trim() }
          : {}),
      };
    } else {
      setAssignmentError("Invalid maintenance handler.");
      return;
    }

    try {
      setAssigning(true);
      setAssignmentError("");
      setAssignmentSuccess("");

      const response = await assignMaintenanceRequest(
        detail.id,
        assignmentData
      );

      const updatedDetails = await getMaintenanceRequestById(detail.id);

      setSelectedRequest(updatedDetails);

      setAssignmentSuccess(
        response.message || "Maintenance handler assigned successfully."
      );

      setSelectedHandlerType(
        updatedDetails.request?.handler_type || selectedHandlerType
      );

      await loadRequests();
    } catch (err) {
      setAssignmentError(
        err.message || "Unable to assign maintenance handler."
      );
    } finally {
      setAssigning(false);
    }
  }

  // ==========================================
  // START WORK / SUBMIT COMPLETION REPORT
  // ==========================================

  async function handleRepairStatusUpdate(status) {
    const detail = selectedRequest?.request;

    if (!detail?.id) {
      setStatusError("Maintenance request not found.");
      return;
    }

    const isLandlord = user?.role === "landlord";

    const isAssignedManager =
      user?.role === "property_manager" &&
      detail.handler_type === "property_manager" &&
      detail.assigned_to === user.id;

    if (!isLandlord && !isAssignedManager) {
      setStatusError(
        "You are not authorized to update this maintenance request."
      );
      return;
    }

    if (
      status === "in_progress" &&
      detail.status !== "assigned"
    ) {
      setStatusError(
        "Work can only be started after the request has been assigned."
      );
      return;
    }

    if (
      status === "resolved" &&
      detail.status !== "in_progress"
    ) {
      setStatusError(
        "A repair can only be marked resolved after work has started."
      );
      return;
    }

    if (
      status === "resolved" &&
      resolutionNotes.trim().length < 5
    ) {
      setStatusError(
        "Please provide a completion report of at least 5 characters."
      );
      return;
    }

    try {
      setStatusUpdating(true);
      setStatusError("");
      setStatusSuccess("");

      const response = await updateMaintenanceStatus(
        detail.id,
        status,
        status === "resolved"
          ? resolutionNotes.trim()
          : undefined
      );

      const updatedDetails = await getMaintenanceRequestById(detail.id);

      setSelectedRequest(updatedDetails);
      setResolutionNotes("");

      setStatusSuccess(
        response.message || "Maintenance request updated successfully."
      );

      await loadRequests();
    } catch (err) {
      setStatusError(
        err.message || "Unable to update maintenance request."
      );
    } finally {
      setStatusUpdating(false);
    }
  }

  // ==========================================
  // LANDLORD FINAL REVIEW
  // ==========================================

  async function handleFinalReview(decision) {
    const detail = selectedRequest?.request;

    if (!detail?.id) {
      setReviewError("Maintenance request not found.");
      return;
    }

    if (user?.role !== "landlord") {
      setReviewError(
        "Only the property's landlord can perform the final review."
      );
      return;
    }

    if (detail.status !== "awaiting_landlord_approval") {
      setReviewError(
        "This request is not awaiting landlord approval."
      );
      return;
    }

    if (
      decision === "reject" &&
      reviewReason.trim().length < 5
    ) {
      setReviewError(
        "Please provide a rejection reason of at least 5 characters."
      );
      return;
    }

    try {
      setReviewUpdating(true);
      setReviewError("");
      setReviewSuccess("");

      const response = await reviewMaintenanceRequest(
        detail.id,
        decision,
        decision === "reject"
          ? reviewReason.trim()
          : undefined
      );

      const updatedDetails = await getMaintenanceRequestById(detail.id);

      setSelectedRequest(updatedDetails);
      setReviewReason("");

      setReviewSuccess(
        response.message ||
          (decision === "approve"
            ? "Repair approved. The request is now closed."
            : "Repair rejected. The request has been returned for further work.")
      );

      await loadRequests();
    } catch (err) {
      setReviewError(
        err.message || "Unable to complete the final review."
      );
    } finally {
      setReviewUpdating(false);
    }
  }

  // ==========================================
  // SEARCH AND STATISTICS
  // ==========================================

  const filteredRequests = requests.filter((request) => {
    const searchText = search.toLowerCase();

    return (
      request.title?.toLowerCase().includes(searchText) ||
      request.property_name?.toLowerCase().includes(searchText) ||
      request.unit_number?.toLowerCase().includes(searchText) ||
      request.tenant_name?.toLowerCase().includes(searchText)
    );
  });

  const totalRequests = requests.length;

  const openRequests = requests.filter(
    (request) => request.status === "open"
  ).length;

  const inProgressRequests = requests.filter(
    (request) => request.status === "in_progress"
  ).length;

  const awaitingApprovalRequests = requests.filter(
    (request) => request.status === "awaiting_landlord_approval"
  ).length;

  const closedRequests = requests.filter(
    (request) => request.status === "closed"
  ).length;

  const detail = selectedRequest?.request;
  const updates = selectedRequest?.updates || [];
  const attachments = selectedRequest?.attachments || [];

  const canUpdateRepair =
    user?.role === "landlord" ||
    (
      user?.role === "property_manager" &&
      detail?.handler_type === "property_manager" &&
      detail?.assigned_to === user?.id
    );

  return (
    <div className="management-maintenance">
      <div className="management-maintenance-header">
        <div>
          <h1>Maintenance Requests</h1>
          <p>
            View and manage maintenance requests submitted by tenants.
          </p>
        </div>

        <button
          type="button"
          className="maintenance-refresh-button"
          onClick={loadRequests}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="maintenance-error">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {/* REQUEST STATISTICS */}

      <div className="management-maintenance-statistics">
        <div className="management-maintenance-stat">
          <div className="maintenance-stat-icon total">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Requests</span>
            <h2>{totalRequests}</h2>
          </div>
        </div>

        <div className="management-maintenance-stat">
          <div className="maintenance-stat-icon open">
            <Clock size={21} />
          </div>
          <div>
            <span>Open Requests</span>
            <h2>{openRequests}</h2>
          </div>
        </div>

        <div className="management-maintenance-stat">
          <div className="maintenance-stat-icon progress">
            <Wrench size={21} />
          </div>
          <div>
            <span>In Progress</span>
            <h2>{inProgressRequests}</h2>
          </div>
        </div>

        <div className="management-maintenance-stat">
          <div className="maintenance-stat-icon resolved">
            <Clock size={21} />
          </div>
          <div>
            <span>Awaiting Approval</span>
            <h2>{awaitingApprovalRequests}</h2>
          </div>
        </div>

        <div className="management-maintenance-stat">
          <div className="maintenance-stat-icon resolved">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Closed Requests</span>
            <h2>{closedRequests}</h2>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}

      <div className="management-maintenance-toolbar">
        <div className="maintenance-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search requests, properties, units or tenants..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="assigned">Assigned</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="awaiting_landlord_approval">
            Awaiting Landlord Approval
          </option>
          <option value="closed">Closed</option>
          <option value="rejected">Rejected</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value)}
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>

      {/* REQUEST TABLE */}

      <div className="management-maintenance-list">
        <div className="maintenance-list-heading">
          <div>
            <h2>All Requests</h2>
            <p>{filteredRequests.length} requests found</p>
          </div>
        </div>

        {loading ? (
          <div className="maintenance-page-state">
            <RefreshCw
              size={25}
              className="maintenance-loading-icon"
            />
            <p>Loading maintenance requests...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="maintenance-page-state">
            <Wrench size={35} />
            <h3>No maintenance requests found</h3>
            <p>
              Requests matching your search and filters will appear here.
            </p>
          </div>
        ) : (
          <div className="maintenance-table-wrapper">
            <table className="management-maintenance-table">
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Property / Unit</th>
                  <th>Tenant</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Handler</th>
                  <th>Date Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td>
                      <div className="maintenance-request-title">
                        <strong>{request.title}</strong>
                        <span>{request.category || "Other"}</span>
                      </div>
                    </td>

                    <td>
                      <div className="maintenance-property-details">
                        <strong>
                          {request.property_name || "Unknown property"}
                        </strong>
                        <span>
                          Unit {request.unit_number || "N/A"}
                        </span>
                      </div>
                    </td>

                    <td>{request.tenant_name || "Unknown tenant"}</td>

                    <td>
                      <span
                        className={`maintenance-priority ${request.priority}`}
                      >
                        {request.priority}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`maintenance-request-status ${request.status}`}
                      >
                        {formatStatus(request.status)}
                      </span>
                    </td>

                    <td>
                      <div className="maintenance-property-details">
                        <strong>
                          {request.assigned_to_name ||
                            (request.handler_type === "external_worker"
                              ? request.external_worker_name
                              : getHandlerLabel(request.handler_type))}
                        </strong>
                        <span>
                          {getHandlerLabel(request.handler_type)}
                        </span>
                      </div>
                    </td>

                    <td>{formatDate(request.created_at)}</td>

                    <td>
                      <button
                        type="button"
                        className="maintenance-view-button"
                        onClick={() => handleViewDetails(request.id)}
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MAINTENANCE REQUEST DETAILS MODAL */}

      {(detailsLoading || detailsError || detail) && (
        <div
          className="maintenance-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="maintenance-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="maintenance-modal-header">
              <div>
                <h2>Maintenance Request Details</h2>
                <p>Review the submitted maintenance request.</p>
              </div>

              <button
                type="button"
                className="maintenance-modal-close"
                onClick={closeDetails}
                aria-label="Close details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="maintenance-modal-body">
              {detailsLoading ? (
                <div className="maintenance-modal-state">
                  <RefreshCw
                    size={25}
                    className="maintenance-loading-icon"
                  />
                  <p>Loading request details...</p>
                </div>
              ) : detailsError ? (
                <div className="maintenance-modal-state error">
                  <AlertCircle size={25} />
                  <p>{detailsError}</p>
                </div>
              ) : detail ? (
                <div>
                  {/* REQUEST SUMMARY */}

                  <div className="maintenance-details-heading">
                    <h3>{detail.title}</h3>

                    <div className="maintenance-details-badges">
                      <span
                        className={`maintenance-request-status ${detail.status}`}
                      >
                        {formatStatus(detail.status)}
                      </span>

                      <span
                        className={`maintenance-priority ${detail.priority}`}
                      >
                        {detail.priority} priority
                      </span>
                    </div>
                  </div>

                  <section className="maintenance-detail-section">
                    <h4>Request Description</h4>

                    <div className="maintenance-detail-description">
                      {detail.description || "No description provided."}
                    </div>
                  </section>

                  {/* REQUEST INFORMATION */}

                  <section className="maintenance-detail-section">
                    <h4>Request Information</h4>

                    <div className="maintenance-detail-grid">
                      <div className="maintenance-detail-item">
                        <span>Property</span>
                        <strong>
                          {detail.property_name || "Not available"}
                        </strong>
                      </div>

                      <div className="maintenance-detail-item">
                        <span>Unit</span>
                        <strong>
                          {detail.unit_number || "Not available"}
                        </strong>
                      </div>

                      <div className="maintenance-detail-item">
                        <span>Tenant</span>
                        <strong>
                          {detail.tenant_name || "Not available"}
                        </strong>
                      </div>

                      <div className="maintenance-detail-item">
                        <span>Tenant Email</span>
                        <strong>
                          {detail.tenant_email || "Not available"}
                        </strong>
                      </div>

                      <div className="maintenance-detail-item">
                        <span>Category</span>
                        <strong>{detail.category || "Other"}</strong>
                      </div>

                      <div className="maintenance-detail-item">
                        <span>Submitted</span>
                        <strong>
                          {formatDateTime(detail.created_at)}
                        </strong>
                      </div>

                      <div className="maintenance-detail-item">
                        <span>Handler Type</span>
                        <strong>
                          {getHandlerLabel(detail.handler_type)}
                        </strong>
                      </div>

                      <div className="maintenance-detail-item">
                        <span>Assigned Handler</span>
                        <strong>
                          {detail.handler_type === "external_worker"
                            ? detail.external_worker_name || "Not provided"
                            : detail.assigned_to_name ||
                              (detail.handler_type === "landlord"
                                ? "Property landlord"
                                : "Not assigned")}
                        </strong>
                      </div>

                      {detail.handler_type === "external_worker" &&
                        detail.external_worker_phone && (
                          <div className="maintenance-detail-item">
                            <span>External Worker Phone</span>
                            <strong>{detail.external_worker_phone}</strong>
                          </div>
                        )}

                      <div className="maintenance-detail-item">
                        <span>Last Updated</span>
                        <strong>
                          {formatDateTime(detail.updated_at)}
                        </strong>
                      </div>
                    </div>
                  </section>

                  {/* EXPENSE MANAGEMENT - PRESERVED */}

                  <MaintenanceExpenses
                    request={detail}
                    user={user}
                  />

                 
                  {/* LANDLORD HANDLER ASSIGNMENT */}

                  {user?.role === "landlord" && (
                    <section className="maintenance-detail-section maintenance-handler-section">
                      <div className="maintenance-handler-heading">
                        <div className="maintenance-handler-heading-icon">
                          <UserCheck size={20} />
                        </div>

                        <div>
                          <h4>Assign Maintenance Handler</h4>
                          <p>
                            Choose who will be responsible for carrying out
                            this repair.
                          </p>
                        </div>
                      </div>

                      {!["open", "assigned"].includes(detail.status) ? (
                        <div className="maintenance-handler-unavailable">
                          <AlertCircle size={18} />
                          <p>
                            Handler assignment is unavailable because this
                            request is currently {formatStatus(detail.status)}.
                          </p>
                        </div>
                      ) : (
                        <>
                          <div className="maintenance-handler-options">
                            <button
                              type="button"
                              className={`maintenance-handler-option ${
                                selectedHandlerType === "landlord"
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() => {
                                setSelectedHandlerType("landlord");
                                setAssignmentError("");
                              }}
                              disabled={assigning}
                              aria-pressed={selectedHandlerType === "landlord"}
                            >
                              <span className="maintenance-handler-option-icon">
                                <UserCheck size={21} />
                              </span>

                              <span className="maintenance-handler-option-content">
                                <strong>I will handle this repair</strong>
                                <small>
                                  Assign this maintenance request to yourself.
                                </small>
                              </span>

                              <span className="maintenance-handler-radio" />
                            </button>

                            <button
                              type="button"
                              className={`maintenance-handler-option ${
                                selectedHandlerType === "property_manager"
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() => {
                                setSelectedHandlerType("property_manager");
                                setAssignmentError("");
                              }}
                              disabled={assigning}
                              aria-pressed={
                                selectedHandlerType === "property_manager"
                              }
                            >
                              <span className="maintenance-handler-option-icon">
                                <ClipboardList size={21} />
                              </span>

                              <span className="maintenance-handler-option-content">
                                <strong>Assign a property manager</strong>
                                <small>
                                  Choose an active manager assigned to this
                                  property.
                                </small>
                              </span>

                              <span className="maintenance-handler-radio" />
                            </button>

                            <button
                              type="button"
                              className={`maintenance-handler-option ${
                                selectedHandlerType === "external_worker"
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() => {
                                setSelectedHandlerType("external_worker");
                                setAssignmentError("");
                              }}
                              disabled={assigning}
                              aria-pressed={
                                selectedHandlerType === "external_worker"
                              }
                            >
                              <span className="maintenance-handler-option-icon">
                                <Wrench size={21} />
                              </span>

                              <span className="maintenance-handler-option-content">
                                <strong>Assign an external worker</strong>
                                <small>
                                  Provide the details of an independent repair
                                  worker.
                                </small>
                              </span>

                              <span className="maintenance-handler-radio" />
                            </button>
                          </div>

                          {selectedHandlerType === "property_manager" && (
                            <div className="maintenance-handler-extra">
                              <label htmlFor="maintenance-manager-select">
                                Select an active property manager
                              </label>

                              {managersLoading ? (
                                <div className="maintenance-handler-loading">
                                  <RefreshCw
                                    size={18}
                                    className="maintenance-loading-icon"
                                  />
                                  <span>
                                    Loading active property managers...
                                  </span>
                                </div>
                              ) : managerLoadError ? (
                                <div className="maintenance-error">
                                  <AlertCircle size={18} />
                                  <span>{managerLoadError}</span>
                                </div>
                              ) : (
                                <>
                                  <select
                                    id="maintenance-manager-select"
                                    className="maintenance-handler-input"
                                    value={selectedManagerId}
                                    onChange={(event) => {
                                      setSelectedManagerId(event.target.value);
                                      setAssignmentError("");
                                    }}
                                    disabled={assigning}
                                  >
                                    <option value="">
                                      Choose a property manager
                                    </option>

                                    {propertyManagers
                                      .filter(
                                        (manager) =>
                                          manager.assignment_status === "active"
                                      )
                                      .map((manager) => (
                                        <option
                                          key={manager.assignment_id}
                                          value={manager.manager_id}
                                        >
                                          {manager.full_name || "Unnamed manager"}
                                          {manager.email
                                            ? ` (${manager.email})`
                                            : ""}
                                        </option>
                                      ))}
                                  </select>

                                  {propertyManagers.filter(
                                    (manager) =>
                                      manager.assignment_status === "active"
                                  ).length === 0 && (
                                    <p className="maintenance-handler-hint">
                                      No active managers are assigned to this
                                      property. Assign a manager through the
                                      Managers page first.
                                    </p>
                                  )}
                                </>
                              )}
                            </div>
                          )}

                          {selectedHandlerType === "external_worker" && (
                            <div className="maintenance-handler-extra">
                              <label htmlFor="external-worker-name">
                                External worker's full name
                              </label>

                              <input
                                id="external-worker-name"
                                type="text"
                                className="maintenance-handler-input"
                                placeholder="Enter the worker's full name"
                                value={externalWorkerName}
                                onChange={(event) => {
                                  setExternalWorkerName(event.target.value);
                                  setAssignmentError("");
                                }}
                                disabled={assigning}
                                maxLength={150}
                              />

                              <label htmlFor="external-worker-phone">
                                Phone number
                                <span className="maintenance-optional-label">
                                  Optional
                                </span>
                              </label>

                              <input
                                id="external-worker-phone"
                                type="tel"
                                className="maintenance-handler-input"
                                placeholder="Enter the worker's phone number"
                                value={externalWorkerPhone}
                                onChange={(event) =>
                                  setExternalWorkerPhone(event.target.value)
                                }
                                disabled={assigning}
                                maxLength={30}
                              />
                            </div>
                          )}

                          <button
                            type="button"
                            className="maintenance-assign-button maintenance-assign-button-primary"
                            onClick={handleAssignRequest}
                            disabled={
                              assigning ||
                              !selectedHandlerType ||
                              (
                                selectedHandlerType === "property_manager" &&
                                (
                                  managersLoading ||
                                  !selectedManagerId
                                )
                              ) ||
                              (
                                selectedHandlerType === "external_worker" &&
                                externalWorkerName.trim().length < 2
                              )
                            }
                          >
                            {assigning ? (
                              <>
                                <RefreshCw
                                  size={17}
                                  className="maintenance-loading-icon"
                                />
                                Updating assignment...
                              </>
                            ) : (
                              <>
                                <UserCheck size={17} />
                                {detail.handler_type
                                  ? "Update Handler Assignment"
                                  : "Assign Maintenance Handler"}
                              </>
                            )}
                          </button>
                        </>
                      )}

                      {assignmentError && (
                        <div className="maintenance-error">
                          <AlertCircle size={18} />
                          <span>{assignmentError}</span>
                        </div>
                      )}

                      {assignmentSuccess && (
                        <div className="maintenance-assignment-success">
                          <CheckCircle size={18} />
                          <span>{assignmentSuccess}</span>
                        </div>
                      )}
                    </section>
                  )}


                  {/* REPAIR ACTIONS */}

                  {canUpdateRepair && (
                    <section className="maintenance-detail-section">
                      <h4>
                        <Wrench size={17} />
                        Repair Actions
                      </h4>

                      {detail.status === "assigned" && (
                        <>
                          <p>
                            {user?.role === "landlord"
                              ? "This request is assigned. You can begin the repair."
                              : "This request is assigned to you. Start work when you are ready."}
                          </p>

                          <button
                            type="button"
                            className="maintenance-action-button"
                            onClick={() =>
                              handleRepairStatusUpdate("in_progress")
                            }
                            disabled={statusUpdating}
                          >
                            {statusUpdating ? (
                              <>
                                <RefreshCw
                                  size={16}
                                  className="maintenance-loading-icon"
                                />
                                Starting...
                              </>
                            ) : (
                              <>
                                <Wrench size={16} />
                                Start Work
                              </>
                            )}
                          </button>
                        </>
                      )}

                      {detail.status === "in_progress" && (
                        <>
                          <p>
                            Describe the repair performed and the work
                            completed. The tenant will receive this report
                            for verification.
                          </p>

                          <textarea
                            className="maintenance-resolution-input"
                            rows={5}
                            maxLength={2000}
                            placeholder="Describe the work completed, parts replaced, and any relevant details..."
                            value={resolutionNotes}
                            onChange={(event) =>
                              setResolutionNotes(event.target.value)
                            }
                            disabled={statusUpdating}
                          />

                          <div className="maintenance-resolution-count">
                            {resolutionNotes.length}/2000 characters
                          </div>

                          <button
                            type="button"
                            className="maintenance-action-button"
                            onClick={() =>
                              handleRepairStatusUpdate("resolved")
                            }
                            disabled={
                              statusUpdating ||
                              resolutionNotes.trim().length < 5
                            }
                          >
                            {statusUpdating ? (
                              <>
                                <RefreshCw
                                  size={16}
                                  className="maintenance-loading-icon"
                                />
                                Submitting...
                              </>
                            ) : (
                              <>
                                <CheckCircle size={16} />
                                Submit Completion Report
                              </>
                            )}
                          </button>
                        </>
                      )}

                      {detail.status === "resolved" && (
                        <p>
                          The completion report has been submitted.
                          The request is awaiting tenant verification.
                        </p>
                      )}

                      {detail.status === "awaiting_landlord_approval" && (
                        <p>
                          The tenant has confirmed the repair. The request
                          is now awaiting the landlord's final approval.
                        </p>
                      )}

                      {detail.status === "closed" && (
                        <p>
                          The landlord has approved the completed repair.
                          This maintenance request is closed.
                        </p>
                      )}

                      {statusError && (
                        <div className="maintenance-error">
                          <AlertCircle size={18} />
                          <span>{statusError}</span>
                        </div>
                      )}

                      {statusSuccess && (
                        <div className="maintenance-assignment-success">
                          <CheckCircle size={18} />
                          <span>{statusSuccess}</span>
                        </div>
                      )}
                    </section>
                  )}

                  {/* LANDLORD FINAL APPROVAL */}

                  {user?.role === "landlord" &&
                    detail.status === "awaiting_landlord_approval" && (
                      <section className="maintenance-detail-section">
                        <h4>
                          <CheckCircle size={17} />
                          Landlord Final Review
                        </h4>

                        <p>
                          The tenant has confirmed that the repair is fixed.
                          Review the completion report before closing this
                          request.
                        </p>

                        {detail.resolution_notes && (
                          <div className="maintenance-resolution-notes">
                            <strong>Completion Report</strong>
                            <p>{detail.resolution_notes}</p>
                          </div>
                        )}

                        <textarea
                          className="maintenance-resolution-input"
                          rows={4}
                          maxLength={2000}
                          placeholder="If rejecting, explain why the repair needs further attention (minimum 5 characters)."
                          value={reviewReason}
                          onChange={(event) =>
                            setReviewReason(event.target.value)
                          }
                          disabled={reviewUpdating}
                        />

                        <div className="maintenance-resolution-count">
                          {reviewReason.length}/2000 characters
                        </div>

                        <div className="maintenance-assignment-controls">
                          <button
                            type="button"
                            className="maintenance-action-button"
                            onClick={() => handleFinalReview("approve")}
                            disabled={reviewUpdating}
                          >
                            {reviewUpdating ? (
                              <>
                                <RefreshCw
                                  size={16}
                                  className="maintenance-loading-icon"
                                />
                                Processing...
                              </>
                            ) : (
                              <>
                                <CheckCircle size={16} />
                                Approve and Close Request
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            className="maintenance-assign-button"
                            onClick={() => handleFinalReview("reject")}
                            disabled={
                              reviewUpdating ||
                              reviewReason.trim().length < 5
                            }
                          >
                            {reviewUpdating ? (
                              "Processing..."
                            ) : (
                              <>
                                <X size={16} />
                                Reject and Return for Work
                              </>
                            )}
                          </button>
                        </div>

                        {reviewError && (
                          <div className="maintenance-error">
                            <AlertCircle size={18} />
                            <span>{reviewError}</span>
                          </div>
                        )}

                        {reviewSuccess && (
                          <div className="maintenance-assignment-success">
                            <CheckCircle size={18} />
                            <span>{reviewSuccess}</span>
                          </div>
                        )}
                      </section>
                    )}

                  {/* RESOLUTION NOTES */}

                  {detail.resolution_notes && (
                    <section className="maintenance-detail-section">
                      <h4>Resolution Notes</h4>

                      <div className="maintenance-resolution-notes">
                        {detail.resolution_notes}
                      </div>
                    </section>
                  )}

                  {/* UPDATE HISTORY */}

                  <section className="maintenance-detail-section">
                    <h4>
                      <History size={17} />
                      Update History
                    </h4>

                    {updates.length === 0 ? (
                      <p>No updates have been recorded yet.</p>
                    ) : (
                      <div className="maintenance-history">
                        {updates.map((update, index) => (
                          <div
                            className="maintenance-history-item"
                            key={update.id || index}
                          >
                            <strong>
                              {update.updated_by_name || "System"}
                            </strong>

                            <p>
                              {update.message ||
                                `${formatStatus(update.previous_status)} → ${formatStatus(update.new_status)}`}
                            </p>

                            <time>
                              {formatDateTime(update.created_at)}
                            </time>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* ATTACHMENTS */}

                  <section className="maintenance-detail-section">
                    <h4>
                      <Paperclip size={17} />
                      Attachments
                    </h4>

                    {attachments.length === 0 ? (
                      <p>No attachments available.</p>
                    ) : (
                      <div className="maintenance-attachments">
                        {attachments.map((attachment, index) => (
                          <div
                            className="maintenance-attachment"
                            key={attachment.id || index}
                          >
                            <Paperclip size={16} />

                            <span>
                              {attachment.file_name ||
                                attachment.original_name ||
                                "Attachment"}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManagementMaintenance;
