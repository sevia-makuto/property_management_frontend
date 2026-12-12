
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

function ManagementMaintenance() {
  const { user } = useAuth();

  // Read the maintenance request ID from notification links.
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

  // Manager assignment states
  const [propertyManagers, setPropertyManagers] = useState([]);
  const [managersLoading, setManagersLoading] = useState(false);
  const [managerLoadError, setManagerLoadError] = useState("");

  const [selectedManagerId, setSelectedManagerId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentSuccess, setAssignmentSuccess] = useState("");

  // Manager repair action states
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");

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

  const handleViewDetails = useCallback(async (requestId) => {
    try {
      setSelectedRequest(null);
      setDetailsError("");
      setDetailsLoading(true);

      setPropertyManagers([]);
      setManagerLoadError("");
      setSelectedManagerId("");
      setAssignmentError("");
      setAssignmentSuccess("");

      setResolutionNotes("");
      setStatusError("");
      setStatusSuccess("");

      const response = await getMaintenanceRequestById(requestId);

      setSelectedRequest(response);

      const request = response.request;

      if (request?.assigned_to) {
        setSelectedManagerId(request.assigned_to);
      }

      if (
        request?.property_id &&
        ["landlord", "platform_admin"].includes(user?.role)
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

  // Automatically open a request when arriving from a notification.
  useEffect(() => {
    if (!notificationRequestId || !user?.id) return;

    handleViewDetails(notificationRequestId);
  }, [notificationRequestId, user?.id, handleViewDetails]);

  function closeDetails() {
    // Remove the request ID so refreshing the page does not reopen the modal.
    const updatedParams = new URLSearchParams(searchParams);
    updatedParams.delete("requestId");

    setSearchParams(updatedParams, { replace: true });

    setSelectedRequest(null);
    setDetailsError("");
    setDetailsLoading(false);

    setPropertyManagers([]);
    setSelectedManagerId("");
    setManagerLoadError("");

    setAssignmentError("");
    setAssignmentSuccess("");

    setResolutionNotes("");
    setStatusError("");
    setStatusSuccess("");
  }

  async function handleAssignManager() {
    const detail = selectedRequest?.request;

    if (!detail?.id) {
      setAssignmentError("Maintenance request not found.");
      return;
    }

    if (!selectedManagerId) {
      setAssignmentError("Please select a manager.");
      return;
    }

    try {
      setAssigning(true);
      setAssignmentError("");
      setAssignmentSuccess("");

      const response = await assignMaintenanceRequest(
        detail.id,
        selectedManagerId
      );

      setAssignmentSuccess(
        response.message ||
          "Maintenance request assigned successfully."
      );

      const updatedDetails = await getMaintenanceRequestById(detail.id);

      setSelectedRequest(updatedDetails);

      await loadRequests();
    } catch (err) {
      setAssignmentError(
        err.message || "Unable to assign maintenance request."
      );
    } finally {
      setAssigning(false);
    }
  }

  async function handleManagerStatusUpdate(status) {
    const detail = selectedRequest?.request;

    if (!detail?.id) {
      setStatusError("Maintenance request not found.");
      return;
    }

    if (
      user?.role !== "property_manager" ||
      detail.assigned_to !== user.id
    ) {
      setStatusError(
        "You can only update maintenance requests assigned to you."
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

  const resolvedRequests = requests.filter(
    (request) => request.status === "resolved"
  ).length;

  const detail = selectedRequest?.request;
  const updates = selectedRequest?.updates || [];
  const attachments = selectedRequest?.attachments || [];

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
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Resolved</span>
            <h2>{resolvedRequests}</h2>
          </div>
        </div>
      </div>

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
                  <th>Assigned To</th>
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
                      {request.assigned_to_name || "Not assigned"}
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
                        <span>Assigned Manager</span>
                        <strong>
                          {detail.assigned_to_name || "Not assigned"}
                        </strong>
                      </div>

                      <div className="maintenance-detail-item">
                        <span>Last Updated</span>
                        <strong>
                          {formatDateTime(detail.updated_at)}
                        </strong>
                      </div>
                    </div>
                  </section>

                  {/* MAINTENANCE EXPENSE MANAGEMENT */}

                  <MaintenanceExpenses
                    request={detail}
                    user={user}
                  />

                  {/* PROPERTY MANAGER REPAIR ACTIONS */}

                  {user?.role === "property_manager" &&
                    detail.assigned_to === user.id && (
                      <section className="maintenance-detail-section">
                        <h4>
                          <Wrench size={17} />
                          Repair Actions
                        </h4>

                        {detail.status === "assigned" && (
                          <>
                            <p>
                              This request is assigned to you. Start work
                              when you are ready to begin the repair.
                            </p>

                            <button
                              type="button"
                              className="maintenance-action-button"
                              onClick={() =>
                                handleManagerStatusUpdate("in_progress")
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
                                handleManagerStatusUpdate("resolved")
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
                            Your completion report has been submitted.
                            The request is awaiting tenant verification.
                          </p>
                        )}

                        {detail.status === "closed" && (
                          <p>
                            The tenant has confirmed the repair. This
                            request is closed.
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

                  {/* ASSIGN MANAGER: LANDLORD / PLATFORM ADMIN ONLY */}

                  {["landlord", "platform_admin"].includes(user?.role) && (
                    <section className="maintenance-detail-section">
                      <h4>
                        <UserCheck size={17} />
                        Assign Property Manager
                      </h4>

                      {detail.status !== "open" &&
                      detail.status !== "assigned" ? (
                        <p>
                          This request can no longer be assigned because its
                          status is {formatStatus(detail.status)}.
                        </p>
                      ) : managersLoading ? (
                        <div className="maintenance-modal-state">
                          <RefreshCw
                            size={20}
                            className="maintenance-loading-icon"
                          />
                          <p>Loading active property managers...</p>
                        </div>
                      ) : managerLoadError ? (
                        <div className="maintenance-error">
                          <AlertCircle size={18} />
                          <span>{managerLoadError}</span>
                        </div>
                      ) : propertyManagers.length === 0 ? (
                        <p>
                          No active managers are assigned to this property.
                          Assign a manager to the property first using the
                          Managers page.
                        </p>
                      ) : (
                        <>
                          <p>
                            Select an active manager assigned to{" "}
                            <strong>
                              {detail.property_name || "this property"}
                            </strong>
                            .
                          </p>

                          <div className="maintenance-assignment-controls">
                            <select
                              value={selectedManagerId}
                              onChange={(event) =>
                                setSelectedManagerId(event.target.value)
                              }
                              disabled={assigning}
                            >
                              <option value="">
                                Select a property manager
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

                            <button
                              type="button"
                              className="maintenance-assign-button"
                              onClick={handleAssignManager}
                              disabled={assigning || !selectedManagerId}
                            >
                              {assigning ? (
                                <>
                                  <RefreshCw
                                    size={16}
                                    className="maintenance-loading-icon"
                                  />
                                  Assigning...
                                </>
                              ) : (
                                <>
                                  <UserCheck size={16} />
                                  {detail.assigned_to
                                    ? "Reassign Manager"
                                    : "Assign Manager"}
                                </>
                              )}
                            </button>
                          </div>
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

                  {detail.resolution_notes && (
                    <section className="maintenance-detail-section">
                      <h4>Resolution Notes</h4>

                      <div className="maintenance-resolution-notes">
                        {detail.resolution_notes}
                      </div>
                    </section>
                  )}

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
