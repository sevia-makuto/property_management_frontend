
import { useEffect, useState } from "react";
import {
    MailPlus,
    RefreshCw,
    Ban,
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle,
    Users,
} from "lucide-react";

import {
    getLandlordInvitations,
    createLandlordInvitation,
    revokeLandlordInvitation
} from "../../auth/services/landlordInvitationService";

import "./LandlordInvitations.css";

function formatDate(date) {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleString("en-KE", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function getStatusIcon(status) {
    switch (status) {
        case "pending":
            return <Clock size={15} />;

        case "accepted":
            return <CheckCircle size={15} />;

        case "expired":
            return <AlertCircle size={15} />;

        case "revoked":
            return <XCircle size={15} />;

        default:
            return null;
    }
}

function LandlordInvitations() {
    const [email, setEmail] = useState("");
    const [invitations, setInvitations] = useState([]);

    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [revokingId, setRevokingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // ==========================================
    // LOAD LANDLORD INVITATIONS
    // ==========================================
async function loadInvitations({ clearMessages = true } = {}) {
    setLoading(true);

    if (clearMessages) {
        setError("");
        setSuccess("");
    }

    try {
        const response = await getLandlordInvitations();
        setInvitations(response.invitations || []);
    } catch (err) {
        console.error("LOAD INVITATIONS ERROR:", err);
        setError(err.message || "Unable to load landlord invitations.");
    } finally {
        setLoading(false);
    }
}

    useEffect(() => {
        loadInvitations();
    }, []);

    // ==========================================
    // SEND LANDLORD INVITATION
    // ==========================================

    async function handleSendInvitation(event) {
        event.preventDefault();

        if (sending) return;

        setError("");
        setSuccess("");

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail) {
            setError("Please enter the landlord's email address.");
            return;
        }

        setSending(true);

        try {
            console.log(
                "Creating landlord invitation:",
                normalizedEmail
            );

            // This must send POST, not GET.
            const response = await createLandlordInvitation(
                normalizedEmail
            );

            console.log(
                "LANDLORD INVITATION RESPONSE:",
                response
            );

            setSuccess(
                response.message ||
                "Landlord invitation created successfully."
            );

            setEmail("");

            // Refresh invitation history after successful creation.
           await loadInvitations({ clearMessages: false });

        } catch (err) {
            console.error(
                "CREATE LANDLORD INVITATION ERROR:",
                err
            );

            setError(
                err.message ||
                "Unable to send landlord invitation."
            );
        } finally {
            setSending(false);
        }
    }

    // ==========================================
    // REVOKE LANDLORD INVITATION
    // ==========================================

    async function handleRevoke(invitationId) {
        const confirmed = window.confirm(
            "Are you sure you want to revoke this landlord invitation?"
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");
        setRevokingId(invitationId);

        try {
            const response = await revokeLandlordInvitation(
                invitationId
            );

            setSuccess(response.message);

            await loadInvitations({ clearMessages: false });

        } catch (err) {
            console.error("REVOKE INVITATION ERROR:", err);

            setError(
                err.message ||
                "Unable to revoke this invitation."
            );
        } finally {
            setRevokingId(null);
        }
    }

    // ==========================================
    // INVITATION STATISTICS
    // ==========================================

    const pendingCount = invitations.filter(
        (item) => item.status === "pending"
    ).length;

    const acceptedCount = invitations.filter(
        (item) => item.status === "accepted"
    ).length;

    // ==========================================
    // PAGE
    // ==========================================

    return (
        <div className="landlord-invitations-page">

            {/* HEADER */}

            <div className="landlord-invitations-header">
                <div>
                    <h1>Landlord Invitations</h1>

                    <p>
                        Invite landlords to create their Manageasy accounts.
                        Only invited users can register as landlords.
                    </p>
                </div>

                <button
                    type="button"
                    className="invitation-refresh-button"
                    onClick={loadInvitations}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* ALERTS */}

            {error && (
                <div className="invitation-alert invitation-error">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="invitation-alert invitation-success">
                    <CheckCircle size={18} />
                    <span>{success}</span>
                </div>
            )}

            {/* STATISTICS */}

            <div className="invitation-statistics">

                <div className="invitation-stat-card">
                    <div className="invitation-stat-icon">
                        <Users size={21} />
                    </div>

                    <div>
                        <span>Total invitations</span>
                        <h2>{invitations.length}</h2>
                    </div>
                </div>

                <div className="invitation-stat-card">
                    <div className="invitation-stat-icon pending-icon">
                        <Clock size={21} />
                    </div>

                    <div>
                        <span>Pending invitations</span>
                        <h2>{pendingCount}</h2>
                    </div>
                </div>

                <div className="invitation-stat-card">
                    <div className="invitation-stat-icon accepted-icon">
                        <CheckCircle size={21} />
                    </div>

                    <div>
                        <span>Accepted invitations</span>
                        <h2>{acceptedCount}</h2>
                    </div>
                </div>

            </div>

            {/* INVITATION FORM */}

            <div className="invitation-form-card">

                <div className="invitation-section-heading">
                    <div className="invitation-heading-icon">
                        <MailPlus size={21} />
                    </div>

                    <div>
                        <h2>Invite a landlord</h2>

                        <p>
                            Send a secure, single-use registration link
                            that expires after 24 hours.
                        </p>
                    </div>
                </div>

                <form
                    className="landlord-invitation-form"
                    onSubmit={handleSendInvitation}
                >
                    <div className="invitation-email-field">
                        <label htmlFor="landlord-email">
                            Landlord email address
                        </label>

                        <input
                            id="landlord-email"
                            type="email"
                            placeholder="example@email.com"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            maxLength={254}
                            required
                            disabled={sending}
                        />
                    </div>

                    <button
                        type="submit"
                        className="send-invitation-button"
                        disabled={sending || !email.trim()}
                    >
                        <MailPlus size={17} />

                        {sending
                            ? "Sending..."
                            : "Send Invitation"}
                    </button>
                </form>

                <p className="invitation-security-note">
                    <AlertCircle size={15} />

                    The invitation link is private, expires after 24 hours,
                    and can only be used once.
                </p>

            </div>

            {/* INVITATION HISTORY */}

            <div className="invitation-table-card">

                <div className="invitation-table-heading">
                    <div>
                        <h2>Invitation History</h2>

                        <p>
                            View and manage previously issued invitations.
                        </p>
                    </div>

                    <span className="invitation-record-count">
                        {invitations.length} records
                    </span>
                </div>

                {loading ? (
                    <div className="invitation-loading">
                        <RefreshCw
                            size={22}
                            className="loading-spinner"
                        />

                        <p>Loading invitations...</p>
                    </div>

                ) : invitations.length === 0 ? (
                    <div className="invitation-empty">
                        <MailPlus size={35} />

                        <h3>No invitations yet</h3>

                        <p>
                            Invitations you send will appear here.
                        </p>
                    </div>

                ) : (
                    <div className="invitation-table-wrapper">

                        <table className="landlord-invitation-table">

                            <thead>
                                <tr>
                                    <th>Landlord email</th>
                                    <th>Status</th>
                                    <th>Invited by</th>
                                    <th>Date created</th>
                                    <th>Expires</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {invitations.map((invitation) => (
                                    <tr key={invitation.id}>

                                        <td>
                                            <strong>
                                                {invitation.invited_email}
                                            </strong>
                                        </td>

                                        <td>
                                            <span
                                                className={`invitation-status status-${invitation.status}`}
                                            >
                                                {getStatusIcon(
                                                    invitation.status
                                                )}

                                                {invitation.status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="invited-by-details">
                                                <strong>
                                                    {invitation.invited_by_name ||
                                                        "Unknown"}
                                                </strong>

                                                <span>
                                                    {invitation.invited_by_email ||
                                                        ""}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            {formatDate(
                                                invitation.created_at
                                            )}
                                        </td>

                                        <td>
                                            {formatDate(
                                                invitation.expires_at
                                            )}
                                        </td>

                                        <td>
                                            {invitation.status === "pending" ? (
                                                <button
                                                    type="button"
                                                    className="revoke-invitation-button"
                                                    onClick={() =>
                                                        handleRevoke(
                                                            invitation.id
                                                        )
                                                    }
                                                    disabled={
                                                        revokingId ===
                                                        invitation.id
                                                    }
                                                >
                                                    <Ban size={15} />

                                                    {revokingId ===
                                                    invitation.id
                                                        ? "Revoking..."
                                                        : "Revoke"}
                                                </button>
                                            ) : (
                                                <span className="no-action">
                                                    No action
                                                </span>
                                            )}
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    );
}

export default LandlordInvitations;
