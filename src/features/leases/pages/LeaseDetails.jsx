
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    RefreshCw,
    CalendarDays,
    UserRound,
    Building2,
    Banknote,
    Clock3,
    FileText,
    RotateCcw,
    XCircle,
    Pencil,
} from "lucide-react";

import { sendRequest } from "../../../services/authService";
import "./LeaseDetails.css";

function formatMoney(value) {
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: "KES",
        maximumFractionDigits: 2,
    }).format(Number(value || 0));
}

function formatDate(value) {
    if (!value) return "Not specified";

    const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

    return Number.isNaN(date.getTime())
        ? String(value)
        : date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
}

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function LeaseDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [lease, setLease] = useState(null);
    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showRenewForm, setShowRenewForm] = useState(false);
    const [showCancelForm, setShowCancelForm] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);

    const [renewEndDate, setRenewEndDate] = useState("");
    const [renewRent, setRenewRent] = useState("");
    const [renewDeposit, setRenewDeposit] = useState("");

    const [cancelReason, setCancelReason] = useState("");

    // Scheduled lease editing fields
    const [editStartDate, setEditStartDate] = useState("");
    const [editEndDate, setEditEndDate] = useState("");
    const [editRent, setEditRent] = useState("");
    const [editDeposit, setEditDeposit] = useState("");

    const loadLease = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [leaseData, historyData] = await Promise.all([
                sendRequest(`/leases/${id}`),
                sendRequest(`/leases/${id}/history`),
            ]);

            const currentLease = leaseData.lease;

            setLease(currentLease);
            setHistory(historyData.history || []);

            setRenewRent(String(currentLease.monthly_rent || ""));
            setRenewDeposit(String(currentLease.deposit_amount || 0));

            // Populate the edit form with the current lease information.
            setEditStartDate(
                currentLease.start_date
                    ? String(currentLease.start_date).slice(0, 10)
                    : ""
            );

            setEditEndDate(
                currentLease.end_date
                    ? String(currentLease.end_date).slice(0, 10)
                    : ""
            );

            setEditRent(String(currentLease.monthly_rent || ""));
            setEditDeposit(String(currentLease.deposit_amount || 0));
        } catch (err) {
            setError(err.message || "Unable to load lease details.");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadLease();
    }, [loadLease]);

    // Renew an active lease
    async function handleRenew(event) {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (!renewEndDate) {
            setError("Please select the new lease end date.");
            return;
        }

        if (
            lease.end_date &&
            renewEndDate <= String(lease.end_date).slice(0, 10)
        ) {
            setError(
                "The renewal end date must be later than the current lease end date."
            );
            return;
        }

        const rent = Number(renewRent);
        const deposit = Number(renewDeposit);

        if (!Number.isFinite(rent) || rent <= 0) {
            setError("Monthly rent must be greater than zero.");
            return;
        }

        if (!Number.isFinite(deposit) || deposit < 0) {
            setError("Deposit cannot be negative.");
            return;
        }

        try {
            setSubmitting(true);

            await sendRequest(`/leases/${id}/renew`, {
                method: "POST",
                body: JSON.stringify({
                    end_date: renewEndDate,
                    monthly_rent: rent,
                    deposit_amount: deposit,
                }),
            });

            setSuccess("Lease renewal created successfully.");
            setShowRenewForm(false);
            setRenewEndDate("");

            await loadLease();
        } catch (err) {
            setError(err.message || "Unable to renew this lease.");
        } finally {
            setSubmitting(false);
        }
    }

    // Edit a scheduled lease
    async function handleEdit(event) {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (!editStartDate) {
            setError("Please select a lease start date.");
            return;
        }

        if (editStartDate < getTodayDate()) {
            setError("The lease start date cannot be in the past.");
            return;
        }

        if (editEndDate && editEndDate <= editStartDate) {
            setError("The lease end date must be later than its start date.");
            return;
        }

        const rent = Number(editRent);
        const deposit = Number(editDeposit);

        if (!Number.isFinite(rent) || rent <= 0) {
            setError("Monthly rent must be greater than zero.");
            return;
        }

        if (!Number.isFinite(deposit) || deposit < 0) {
            setError("Deposit cannot be negative.");
            return;
        }

        try {
            setSubmitting(true);

            await sendRequest(`/leases/${id}`, {
                method: "PATCH",
                body: JSON.stringify({
                    start_date: editStartDate,
                    end_date: editEndDate || null,
                    monthly_rent: rent,
                    deposit_amount: deposit,
                }),
            });

            setSuccess("Scheduled lease updated successfully.");
            setShowEditForm(false);

            await loadLease();
        } catch (err) {
            setError(err.message || "Unable to update this lease.");
        } finally {
            setSubmitting(false);
        }
    }

    // Cancel a scheduled lease
    async function handleCancel(event) {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (cancelReason.trim().length < 5) {
            setError(
                "Please provide a cancellation reason of at least 5 characters."
            );
            return;
        }

        try {
            setSubmitting(true);

            await sendRequest(`/leases/${id}/cancel`, {
                method: "PATCH",
                body: JSON.stringify({
                    reason: cancelReason.trim(),
                }),
            });

            setSuccess("Scheduled lease cancelled successfully.");
            setShowCancelForm(false);
            setCancelReason("");

            await loadLease();
        } catch (err) {
            setError(err.message || "Unable to cancel this lease.");
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return (
            <div className="lease-details-state">
                <RefreshCw className="lease-details-spinner" size={25} />
                <p>Loading lease details...</p>
            </div>
        );
    }

    if (!lease) {
        return (
            <div className="lease-details-page">
                <button
                    className="lease-details-back"
                    onClick={() => navigate("/leases")}
                >
                    <ArrowLeft size={18} />
                    Back to Leases
                </button>

                <div className="lease-details-alert error">
                    {error || "Lease not found."}
                </div>
            </div>
        );
    }

    const statusClass = `status-${lease.status}`;

    return (
        <div className="lease-details-page">
            <button
                className="lease-details-back"
                onClick={() => navigate("/leases")}
            >
                <ArrowLeft size={18} />
                Back to Leases
            </button>

            <div className="lease-details-header">
                <div>
                    <div className="lease-details-title-row">
                        <h1>Lease Details</h1>
                        <span className={`lease-status ${statusClass}`}>
                            {lease.status}
                        </span>
                    </div>

                    <p>
                        Review the agreement, financial details and lease history.
                    </p>
                </div>

                <button
                    className="lease-refresh-button"
                    onClick={loadLease}
                    disabled={loading}
                    title="Refresh lease details"
                >
                    <RefreshCw size={17} />
                </button>
            </div>

            {error && (
                <div className="lease-details-alert error">{error}</div>
            )}

            {success && (
                <div className="lease-details-alert success">{success}</div>
            )}

            <div className="lease-details-grid">
                <section className="lease-details-card">
                    <div className="lease-card-heading">
                        <UserRound size={19} />
                        <h2>Tenant information</h2>
                    </div>

                    <div className="lease-detail-item">
                        <span>Full name</span>
                        <strong>{lease.tenant_name || "Not available"}</strong>
                    </div>

                    <div className="lease-detail-item">
                        <span>Email address</span>
                        <strong>{lease.tenant_email || "Not available"}</strong>
                    </div>
                </section>

                <section className="lease-details-card">
                    <div className="lease-card-heading">
                        <Building2 size={19} />
                        <h2>Property and unit</h2>
                    </div>

                    <div className="lease-detail-item">
                        <span>Property</span>
                        <strong>{lease.property_name || "Not available"}</strong>
                    </div>

                    <div className="lease-detail-item">
                        <span>Unit number</span>
                        <strong>{lease.unit_number || "Not available"}</strong>
                    </div>

                    {lease.property_address && (
                        <div className="lease-detail-item">
                            <span>Address</span>
                            <strong>{lease.property_address}</strong>
                        </div>
                    )}
                </section>

                <section className="lease-details-card">
                    <div className="lease-card-heading">
                        <CalendarDays size={19} />
                        <h2>Lease period</h2>
                    </div>

                    <div className="lease-detail-item">
                        <span>Start date</span>
                        <strong>{formatDate(lease.start_date)}</strong>
                    </div>

                    <div className="lease-detail-item">
                        <span>End date</span>
                        <strong>{formatDate(lease.end_date)}</strong>
                    </div>

                    <div className="lease-detail-item">
                        <span>Created</span>
                        <strong>{formatDate(lease.created_at)}</strong>
                    </div>
                </section>

                <section className="lease-details-card">
                    <div className="lease-card-heading">
                        <Banknote size={19} />
                        <h2>Financial details</h2>
                    </div>

                    <div className="lease-detail-item">
                        <span>Monthly rent</span>
                        <strong>{formatMoney(lease.monthly_rent)}</strong>
                    </div>

                    <div className="lease-detail-item">
                        <span>Deposit</span>
                        <strong>{formatMoney(lease.deposit_amount)}</strong>
                    </div>
                </section>
            </div>

            {(lease.status === "active" || lease.status === "scheduled") && (
                <section className="lease-details-card lease-actions-card">
                    <div className="lease-card-heading">
                        <FileText size={19} />
                        <h2>Lease management</h2>
                    </div>

                    <div className="lease-action-buttons">
                        {lease.status === "scheduled" && (
                            <button
                                className="lease-action-renew"
                                onClick={() => {
                                    setShowEditForm(!showEditForm);
                                    setShowRenewForm(false);
                                    setShowCancelForm(false);
                                    setError("");
                                }}
                            >
                                <Pencil size={17} />
                                Edit Scheduled Lease
                            </button>
                        )}

                        {lease.status === "active" && (
                            <button
                                className="lease-action-renew"
                                onClick={() => {
                                    setShowRenewForm(!showRenewForm);
                                    setShowCancelForm(false);
                                    setShowEditForm(false);
                                    setError("");
                                }}
                            >
                                <RotateCcw size={17} />
                                Renew Lease
                            </button>
                        )}

                        {lease.status === "scheduled" && (
                            <button
                                className="lease-action-cancel"
                                onClick={() => {
                                    setShowCancelForm(!showCancelForm);
                                    setShowRenewForm(false);
                                    setShowEditForm(false);
                                    setError("");
                                }}
                            >
                                <XCircle size={17} />
                                Cancel Scheduled Lease
                            </button>
                        )}
                    </div>

                    {showEditForm && lease.status === "scheduled" && (
                        <form
                            className="lease-action-form"
                            onSubmit={handleEdit}
                        >
                            <h3>Edit scheduled lease</h3>

                            <p>
                                Update the dates and financial terms of this
                                scheduled lease. The backend will check for
                                conflicting leases.
                            </p>

                            <div className="lease-form-grid">
                                <label>
                                    Start date
                                    <input
                                        type="date"
                                        min={getTodayDate()}
                                        value={editStartDate}
                                        onChange={(event) =>
                                            setEditStartDate(event.target.value)
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    End date (optional)
                                    <input
                                        type="date"
                                        min={editStartDate || getTodayDate()}
                                        value={editEndDate}
                                        onChange={(event) =>
                                            setEditEndDate(event.target.value)
                                        }
                                    />
                                </label>

                                <label>
                                    Monthly rent (KES)
                                    <input
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={editRent}
                                        onChange={(event) =>
                                            setEditRent(event.target.value)
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    Deposit (KES)
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={editDeposit}
                                        onChange={(event) =>
                                            setEditDeposit(event.target.value)
                                        }
                                        required
                                    />
                                </label>
                            </div>

                            <div className="lease-form-actions">
                                <button
                                    type="button"
                                    className="lease-form-secondary"
                                    onClick={() => setShowEditForm(false)}
                                    disabled={submitting}
                                >
                                    Close
                                </button>

                                <button
                                    type="submit"
                                    className="lease-form-primary"
                                    disabled={submitting}
                                >
                                    {submitting ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    )}

                    {showRenewForm && lease.status === "active" && (
                        <form
                            className="lease-action-form"
                            onSubmit={handleRenew}
                        >
                            <h3>Renew this lease</h3>

                            <p>
                                The renewal will start on the previous lease's
                                end date. Choose a new end date later than that date.
                            </p>

                            <div className="lease-form-grid">
                                <label>
                                    New end date
                                    <input
                                        type="date"
                                        min={
                                            lease.end_date
                                                ? String(lease.end_date).slice(0, 10)
                                                : undefined
                                        }
                                        value={renewEndDate}
                                        onChange={(event) =>
                                            setRenewEndDate(event.target.value)
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    Monthly rent (KES)
                                    <input
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={renewRent}
                                        onChange={(event) =>
                                            setRenewRent(event.target.value)
                                        }
                                        required
                                    />
                                </label>

                                <label>
                                    Deposit (KES)
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={renewDeposit}
                                        onChange={(event) =>
                                            setRenewDeposit(event.target.value)
                                        }
                                        required
                                    />
                                </label>
                            </div>

                            <div className="lease-form-actions">
                                <button
                                    type="button"
                                    className="lease-form-secondary"
                                    onClick={() => setShowRenewForm(false)}
                                    disabled={submitting}
                                >
                                    Close
                                </button>

                                <button
                                    type="submit"
                                    className="lease-form-primary"
                                    disabled={submitting}
                                >
                                    {submitting ? "Creating..." : "Create Renewal"}
                                </button>
                            </div>
                        </form>
                    )}

                    {showCancelForm && lease.status === "scheduled" && (
                        <form
                            className="lease-action-form"
                            onSubmit={handleCancel}
                        >
                            <h3>Cancel scheduled lease</h3>

                            <p>
                                Provide a reason for cancelling this scheduled lease.
                            </p>

                            <label>
                                Cancellation reason
                                <textarea
                                    value={cancelReason}
                                    onChange={(event) =>
                                        setCancelReason(event.target.value)
                                    }
                                    minLength={5}
                                    maxLength={500}
                                    rows={3}
                                    placeholder="Explain why this lease is being cancelled..."
                                    required
                                />
                            </label>

                            <div className="lease-form-actions">
                                <button
                                    type="button"
                                    className="lease-form-secondary"
                                    onClick={() => setShowCancelForm(false)}
                                    disabled={submitting}
                                >
                                    Close
                                </button>

                                <button
                                    type="submit"
                                    className="lease-form-danger"
                                    disabled={submitting}
                                >
                                    {submitting
                                        ? "Cancelling..."
                                        : "Confirm Cancellation"}
                                </button>
                            </div>
                        </form>
                    )}
                </section>
            )}

            <section className="lease-details-card lease-history-card">
                <div className="lease-card-heading">
                    <Clock3 size={19} />
                    <h2>Lease history and renewals</h2>
                </div>

                {history.length === 0 ? (
                    <p className="lease-empty-history">
                        No lease history is available.
                    </p>
                ) : (
                    <div className="lease-history-list">
                        {history.map((item, index) => (
                            <div
                                className="lease-history-item"
                                key={item.lease_id}
                            >
                                <div className="lease-history-marker">
                                    {index + 1}
                                </div>

                                <div className="lease-history-content">
                                    <div className="lease-history-title">
                                        <strong>
                                            {item.renewal_level > 0
                                                ? `Renewal ${item.renewal_level}`
                                                : "Original lease"}
                                        </strong>

                                        <span
                                            className={`lease-status status-${item.status}`}
                                        >
                                            {item.status}
                                        </span>
                                    </div>

                                    <p>
                                        {formatDate(item.start_date)} –{" "}
                                        {formatDate(item.end_date)}
                                    </p>

                                    <span>
                                        Monthly rent:{" "}
                                        {formatMoney(item.monthly_rent)}
                                    </span>

                                    {item.lease_id !== id && (
                                        <button
                                            className="lease-history-open"
                                            onClick={() =>
                                                navigate(`/leases/${item.lease_id}`)
                                            }
                                        >
                                            View this lease
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default LeaseDetails;
