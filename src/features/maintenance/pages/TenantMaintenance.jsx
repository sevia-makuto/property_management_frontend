
import { useEffect, useMemo, useState } from "react";
import {
  Home,
  Wrench,
  Plus,
  RefreshCw,
  AlertCircle,
  CalendarDays,
  Building2,
  Search,
  ClipboardList,
  CheckCircle2,
  Clock,
  X,
} from "lucide-react";

import { sendRequest } from "../../../services/api";

import {
  getMyMaintenanceRequests,
  createMaintenanceRequest,
  verifyMaintenanceRequest,
} from "../services/maintenanceService";

import "./TenantMaintenance.css";

const initialForm = {
  lease_id: "",
  title: "",
  description: "",
  category: "other",
  priority: "medium",
};

const statusOptions = [
  { value: "all", label: "All requests" },
  { value: "open", label: "Open" },
  { value: "assigned", label: "Assigned" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

function formatDate(value) {
  if (!value) return "Not provided";

  return new Date(value).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatStatus(status) {
  if (!status) return "Unknown";

  return status.replaceAll("_", " ");
}

function formatPriority(priority) {
  if (!priority) return "Medium";

  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

function TenantMaintenance() {
  const [requests, setRequests] = useState([]);
  const [activeLeases, setActiveLeases] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState(initialForm);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Tenant verification state
  const [verificationReasons, setVerificationReasons] = useState({});
  const [verificationLoadingId, setVerificationLoadingId] = useState(null);
  const [verificationError, setVerificationError] = useState("");

  // ==========================================
  // LOAD MAINTENANCE REQUESTS AND ACTIVE LEASES
  // ==========================================

  async function loadPageData() {
    try {
      setLoading(true);
      setError("");

      const [maintenanceData, dashboardData] = await Promise.all([
        getMyMaintenanceRequests(),
        sendRequest("/tenant/me/dashboard"),
      ]);

      setRequests(maintenanceData.requests || []);

      const properties = dashboardData.properties || [];

      const allLeases = properties.flatMap((property) =>
        (property.leases || []).map((lease) => ({
          ...lease,
          property_name: property.property_name,
        }))
      );

      const active = allLeases.filter(
        (lease) => lease.status === "active"
      );

      setActiveLeases(active);

      setFormData((previous) => ({
        ...previous,
        lease_id: previous.lease_id || active[0]?.id || "",
      }));
    } catch (err) {
      setError(
        err.message || "Unable to load maintenance information."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPageData();
  }, []);

  // ==========================================
  // FORM INPUT HANDLING
  // ==========================================

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // ==========================================
  // SUBMIT MAINTENANCE REQUEST
  // ==========================================

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSubmitting(true);
      setSubmitError("");
      setSuccessMessage("");

      await createMaintenanceRequest(formData);

      setFormData({
        ...initialForm,
        lease_id: activeLeases[0]?.id || "",
      });

      setShowForm(false);

      setSuccessMessage(
        "Your maintenance request has been submitted successfully."
      );

      const data = await getMyMaintenanceRequests();
      setRequests(data.requests || []);
    } catch (err) {
      setSubmitError(
        err.message || "Unable to submit your maintenance request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // ==========================================
  // TENANT VERIFICATION
  // ==========================================

  function handleVerificationReasonChange(requestId, value) {
    setVerificationReasons((previous) => ({
      ...previous,
      [requestId]: value,
    }));
  }

  async function handleVerifyRequest(requestId, decision) {
    try {
      setVerificationError("");
      setSuccessMessage("");

      const reason = verificationReasons[requestId]?.trim() || "";

      if (decision === "not_fixed" && reason.length < 5) {
        setVerificationError(
          "Please explain why the repair is not fixed. Enter at least 5 characters."
        );
        return;
      }

      setVerificationLoadingId(requestId);

      await verifyMaintenanceRequest(
        requestId,
        decision,
        decision === "not_fixed" ? reason : undefined
      );

      const data = await getMyMaintenanceRequests();
      setRequests(data.requests || []);

      setVerificationReasons((previous) => ({
        ...previous,
        [requestId]: "",
      }));

      setSuccessMessage(
        decision === "confirm"
          ? "Thank you. You have confirmed the repair. The request is now closed."
          : "Your report has been submitted. The request has returned to in-progress status."
      );
    } catch (err) {
      setVerificationError(
        err.message || "Unable to submit your verification."
      );
    } finally {
      setVerificationLoadingId(null);
    }
  }

  // ==========================================
  // FILTER AND SEARCH REQUESTS
  // ==========================================

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesStatus =
        statusFilter === "all" ||
        request.status === statusFilter;

      const searchText = search.toLowerCase();

      const matchesSearch = [
        request.title,
        request.description,
        request.category,
        request.property_name,
        request.unit_number,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(searchText)
        );

      return matchesStatus && matchesSearch;
    });
  }, [requests, statusFilter, search]);

  // ==========================================
  // SUMMARY COUNTS
  // ==========================================

  const totalRequests = requests.length;

  const openRequests = requests.filter(
    (request) =>
      request.status === "open" ||
      request.status === "assigned"
  ).length;

  const inProgressRequests = requests.filter(
    (request) => request.status === "in_progress"
  ).length;

  const resolvedRequests = requests.filter(
    (request) =>
      request.status === "resolved" ||
      request.status === "closed"
  ).length;

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className="tenant-dashboard-state">
        <div className="tenant-loading-spinner" />
        <p>Loading your maintenance requests...</p>
      </div>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error) {
    return (
      <div className="tenant-dashboard-state tenant-dashboard-error">
        <AlertCircle size={35} />

        <h3>Unable to load maintenance requests</h3>

        <p>{error}</p>

        <button type="button" onClick={loadPageData}>
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="tenant-maintenance">

      {/* PAGE HEADER */}

      <section className="tenant-maintenance-header">
        <div>
          <span className="tenant-welcome-label">
            TENANT PORTAL
          </span>

          <h2>Maintenance Requests</h2>

          <p>
            Report problems with your accommodation and track
            their progress.
          </p>
        </div>

        <button
          type="button"
          className="tenant-maintenance-primary-button"
          onClick={() => {
            setShowForm(!showForm);
            setSubmitError("");
            setSuccessMessage("");
          }}
          disabled={activeLeases.length === 0}
        >
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? "Cancel" : "New Request"}
        </button>
      </section>

      {/* SUCCESS MESSAGE */}

      {successMessage && (
        <div className="tenant-maintenance-success">
          <CheckCircle2 size={18} />
          <p>{successMessage}</p>
        </div>
      )}

      {/* VERIFICATION ERROR */}

      {verificationError && (
        <div className="tenant-maintenance-error-message">
          <AlertCircle size={17} />
          <span>{verificationError}</span>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <section className="tenant-statistics">

        <div className="tenant-stat-card">
          <div className="tenant-stat-icon">
            <ClipboardList size={21} />
          </div>

          <p>Total Requests</p>
          <h3>{totalRequests}</h3>

          <span>All requests you have submitted</span>
        </div>

        <div className="tenant-stat-card">
          <div className="tenant-stat-icon">
            <Clock size={21} />
          </div>

          <p>Open Requests</p>
          <h3>{openRequests}</h3>

          <span>Waiting for management action</span>
        </div>

        <div className="tenant-stat-card">
          <div className="tenant-stat-icon">
            <Wrench size={21} />
          </div>

          <p>In Progress</p>
          <h3>{inProgressRequests}</h3>

          <span>Currently being worked on</span>
        </div>

        <div className="tenant-stat-card">
          <div className="tenant-stat-icon">
            <CheckCircle2 size={21} />
          </div>

          <p>Resolved</p>
          <h3>{resolvedRequests}</h3>

          <span>Resolved or closed requests</span>
        </div>

      </section>

      {/* REQUEST FORM */}

      {showForm && (
        <section className="tenant-section tenant-maintenance-form-section">

          <div className="tenant-section-heading">
            <div>
              <h3>Submit a Maintenance Request</h3>
              <p>
                Provide details about the problem you are experiencing.
              </p>
            </div>
          </div>

          {submitError && (
            <div className="tenant-maintenance-error-message">
              <AlertCircle size={17} />
              <span>{submitError}</span>
            </div>
          )}

          {activeLeases.length === 0 ? (
            <div className="tenant-empty-state">
              <AlertCircle size={27} />
              <strong>No active lease found</strong>
              <p>
                You need an eligible active lease to submit a
                maintenance request.
              </p>
            </div>
          ) : (
            <form
              className="tenant-maintenance-form"
              onSubmit={handleSubmit}
            >

              <div className="tenant-maintenance-field">
                <label htmlFor="maintenance-lease">
                  Property and Unit
                </label>

                <select
                  id="maintenance-lease"
                  name="lease_id"
                  value={formData.lease_id}
                  onChange={handleInputChange}
                  required
                >
                  {activeLeases.map((lease) => (
                    <option value={lease.id} key={lease.id}>
                      {lease.property_name} - Unit{" "}
                      {lease.unit?.unit_number || "N/A"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tenant-maintenance-field">
                <label htmlFor="maintenance-title">
                  Request Title
                </label>

                <input
                  id="maintenance-title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Leaking kitchen tap"
                  minLength={3}
                  maxLength={150}
                  required
                />
              </div>

              <div className="tenant-maintenance-field">
                <label htmlFor="maintenance-description">
                  Description
                </label>

                <textarea
                  id="maintenance-description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe the problem in detail..."
                  minLength={10}
                  rows={5}
                  required
                />

                <span>
                  Explain where the problem is and what is happening.
                </span>
              </div>

              <div className="tenant-maintenance-form-row">

                <div className="tenant-maintenance-field">
                  <label htmlFor="maintenance-category">
                    Category
                  </label>

                  <select
                    id="maintenance-category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="other">Other</option>
                    <option value="plumbing">Plumbing</option>
                    <option value="electrical">Electrical</option>
                    <option value="structural">Structural</option>
                    <option value="appliance">Appliance</option>
                    <option value="pest_control">Pest Control</option>
                    <option value="cleaning">Cleaning</option>
                  </select>
                </div>

                <div className="tenant-maintenance-field">
                  <label htmlFor="maintenance-priority">
                    Priority
                  </label>

                  <select
                    id="maintenance-priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

              </div>

              <div className="tenant-maintenance-form-actions">
                <button
                  type="button"
                  className="tenant-maintenance-cancel-button"
                  onClick={() => {
                    setShowForm(false);
                    setSubmitError("");
                  }}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="tenant-maintenance-primary-button"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <RefreshCw size={16} className="spinning" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      Submit Request
                    </>
                  )}
                </button>
              </div>

            </form>
          )}

        </section>
      )}

      {/* REQUEST LIST */}

      <section className="tenant-section">

        <div className="tenant-section-heading">
          <div>
            <h3>My Requests</h3>
            <p>
              View and track the maintenance issues you have reported.
            </p>
          </div>

          <button
            type="button"
            className="tenant-maintenance-refresh-button"
            onClick={loadPageData}
            title="Refresh requests"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="tenant-maintenance-toolbar">

          <div className="tenant-maintenance-search">
            <Search size={17} />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search requests..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter requests by status"
            className="tenant-maintenance-filter"
          >
            {statusOptions.map((option) => (
              <option value={option.value} key={option.value}>
                {option.label}
              </option>
            ))}
          </select>

        </div>

        {/* EMPTY STATE */}

        {requests.length === 0 ? (
          <div className="tenant-empty-state">
            <Wrench size={30} />

            <strong>No maintenance requests yet</strong>

            <p>
              When you report a maintenance issue, it will appear here.
            </p>

            {activeLeases.length > 0 && (
              <button
                type="button"
                className="tenant-maintenance-primary-button"
                onClick={() => setShowForm(true)}
              >
                <Plus size={16} />
                Submit Your First Request
              </button>
            )}
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="tenant-empty-state">
            <Search size={27} />

            <strong>No matching requests</strong>

            <p>
              Try changing your search or status filter.
            </p>
          </div>
        ) : (

          <div className="tenant-maintenance-request-list">

            {filteredRequests.map((request) => (

              <article
                className="tenant-maintenance-request-card"
                key={request.id}
              >

                <div className="tenant-maintenance-request-heading">

                  <div className="tenant-list-icon">
                    <Wrench size={19} />
                  </div>

                  <div className="tenant-maintenance-request-title">
                    <h3>{request.title}</h3>

                    <span>
                      {request.category || "Other"} ·{" "}
                      {formatPriority(request.priority)} priority
                    </span>
                  </div>

                  <span
                    className={`tenant-status ${request.status}`}
                  >
                    {formatStatus(request.status)}
                  </span>

                </div>

                <p className="tenant-maintenance-description">
                  {request.description}
                </p>

                <div className="tenant-maintenance-request-information">

                  <div>
                    <Building2 size={15} />
                    <span>
                      {request.property_name || "Property unavailable"}
                    </span>
                  </div>

                  <div>
                    <Home size={15} />
                    <span>
                      Unit {request.unit_number || "N/A"}
                    </span>
                  </div>

                  <div>
                    <CalendarDays size={15} />
                    <span>
                      Submitted {formatDate(request.created_at)}
                    </span>
                  </div>

                </div>

                <div className="tenant-maintenance-request-footer">

                  <div>
                    <span>Assigned to</span>

                    <strong>
                      {request.assigned_to_name || "Not yet assigned"}
                    </strong>
                  </div>

                  <div>
                    <span>Last updated</span>

                    <strong>
                      {formatDate(request.updated_at)}
                    </strong>
                  </div>

                </div>

                {/* MANAGER'S COMPLETION REPORT */}

                {request.resolution_notes && (
                  <div className="tenant-maintenance-resolution">
                    <div>
                      <CheckCircle2 size={17} />
                      <strong>Manager's Completion Report</strong>
                    </div>

                    <p>{request.resolution_notes}</p>

                    {request.resolved_at && (
                      <span>
                        Report submitted on {formatDate(request.resolved_at)}
                      </span>
                    )}
                  </div>
                )}

                {/* TENANT VERIFICATION ACTIONS */}

                {request.status === "resolved" && (
                  <div className="tenant-verification-section">

                    <div className="tenant-verification-heading">
                      <h4>Verify the Repair</h4>

                      <p>
                        The manager has reported this repair as completed.
                        Please inspect the work before confirming.
                      </p>
                    </div>

                    <div className="tenant-verification-actions">

                      <button
                        type="button"
                        className="tenant-verification-confirm-button"
                        onClick={() =>
                          handleVerifyRequest(request.id, "confirm")
                        }
                        disabled={verificationLoadingId !== null}
                      >
                        {verificationLoadingId === request.id ? (
                          <>
                            <RefreshCw size={16} className="spinning" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={16} />
                            Confirm Repair
                          </>
                        )}
                      </button>

                    </div>

                    <div className="tenant-verification-rejection">

                      <label htmlFor={`verification-reason-${request.id}`}>
                        If the repair is not fixed, explain why:
                      </label>

                      <textarea
                        id={`verification-reason-${request.id}`}
                        value={verificationReasons[request.id] || ""}
                        onChange={(event) =>
                          handleVerificationReasonChange(
                            request.id,
                            event.target.value
                          )
                        }
                        placeholder="Explain what is still wrong..."
                        rows={3}
                        maxLength={1000}
                        disabled={verificationLoadingId !== null}
                      />

                      <button
                        type="button"
                        className="tenant-verification-reject-button"
                        onClick={() =>
                          handleVerifyRequest(request.id, "not_fixed")
                        }
                        disabled={verificationLoadingId !== null}
                      >
                        {verificationLoadingId === request.id ? (
                          <>
                            <RefreshCw size={16} className="spinning" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <AlertCircle size={16} />
                            Report Not Fixed
                          </>
                        )}
                      </button>

                    </div>

                  </div>
                )}

                {/* CLOSED REQUEST MESSAGE */}

                {request.status === "closed" && (
                  <div className="tenant-maintenance-closed-message">
                    <CheckCircle2 size={18} />

                    <div>
                      <strong>Repair confirmed</strong>
                      <p>
                        You confirmed that this maintenance issue was fixed.
                      </p>

                      {request.closed_at && (
                        <span>
                          Closed on {formatDate(request.closed_at)}
                        </span>
                      )}
                    </div>
                  </div>
                )}

              </article>

            ))}

          </div>

        )}

      </section>

    </div>
  );
}

export default TenantMaintenance;
