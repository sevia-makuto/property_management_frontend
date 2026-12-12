
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    UserRound,
    Mail,
    Phone,
    ShieldCheck,
    Building2,
    Home,
    CalendarDays,
    RefreshCw,
    AlertCircle,
    CheckCircle,
    XCircle,
    Clock,
    MapPin,
    FileText,
    History,
} from "lucide-react";

import { getAdminUser } from "../services/adminUserService";

import "./AdminUserDetails.css";

function formatRole(role) {
    if (!role) return "Unknown";

    return role
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-KE", {
        dateStyle: "medium",
    });
}

function formatDateTime(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-KE", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function formatCurrency(value) {
    if (value === null || value === undefined) return "—";

    const amount = Number(value);

    if (!Number.isFinite(amount)) return "—";

    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: "KES",
        maximumFractionDigits: 2,
    }).format(amount);
}

function formatStatus(value) {
    if (!value) return "Unknown";

    return value
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function StatusBadge({ value, active }) {
    const normalized = String(value || "").toLowerCase();

    let className = "admin-user-detail-badge neutral";

    if (active === true || normalized === "active") {
        className = "admin-user-detail-badge active";
    } else if (
        active === false ||
        ["inactive", "revoked", "cancelled", "ended"].includes(normalized)
    ) {
        className = "admin-user-detail-badge inactive";
    } else if (
        ["scheduled", "pending", "maintenance"].includes(normalized)
    ) {
        className = "admin-user-detail-badge pending";
    }

    return (
        <span className={className}>
            {formatStatus(value)}
        </span>
    );
}

function SectionHeading({ icon: Icon, title, description }) {
    return (
        <div className="admin-user-detail-section-heading">
            <div className="admin-user-detail-section-icon">
                <Icon size={19} />
            </div>

            <div>
                <h2>{title}</h2>
                {description && <p>{description}</p>}
            </div>
        </div>
    );
}

function AdminUserDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadUserDetails() {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminUser(id);

            const data =
                response?.user
                    ? response
                    : response?.data?.user
                        ? response.data
                        : response?.data ?? response;

            if (!data?.user) {
                throw new Error(
                    "The server returned an unexpected user-details response."
                );
            }

            setDetails(data);
        } catch (err) {
            setError(
                err.message || "Unable to retrieve user details."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadUserDetails();
    }, [id]);

    if (loading) {
        return (
            <div className="admin-user-details-page">
                <div className="admin-user-details-state">
                    <RefreshCw
                        size={28}
                        className="admin-user-details-spinning"
                    />
                    <p>Loading user details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-user-details-page">
                <button
                    type="button"
                    className="admin-user-details-back"
                    onClick={() => navigate("/admin/users")}
                >
                    <ArrowLeft size={17} />
                    Back to User Management
                </button>

                <div className="admin-user-details-error">
                    <AlertCircle size={22} />
                    <div>
                        <strong>Unable to load user details</strong>
                        <p>{error}</p>
                    </div>
                </div>

                <button
                    type="button"
                    className="admin-user-details-retry"
                    onClick={loadUserDetails}
                >
                    <RefreshCw size={16} />
                    Try Again
                </button>
            </div>
        );
    }

    const {
        user,
        landlordProperties = [],
        managerAssignments = [],
        tenantAssociations = [],
        auditHistory = [],
    } = details;

    const RoleIcon =
        user.role === "platform_admin"
            ? ShieldCheck
            : user.role === "landlord"
                ? Building2
                : user.role === "property_manager"
                    ? UserRound
                    : Home;

    const totalLeases = tenantAssociations.reduce(
        (total, association) =>
            total + (association.leases?.length || 0),
        0
    );

    return (
        <div className="admin-user-details-page">

            {/* HEADER */}

            <div className="admin-user-details-header">
                <div>
                    <button
                        type="button"
                        className="admin-user-details-back"
                        onClick={() => navigate("/admin/users")}
                    >
                        <ArrowLeft size={17} />
                        Back to User Management
                    </button>

                    <span className="admin-user-details-eyebrow">
                        PLATFORM ADMINISTRATION
                    </span>

                    <h1>User Details</h1>

                    <p>
                        View account information, platform relationships
                        and activity history.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-user-details-refresh"
                    onClick={loadUserDetails}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* USER PROFILE */}

            <section className="admin-user-profile-card">

                <div className="admin-user-profile-main">
                    <div className="admin-user-profile-avatar">
                        {user.full_name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="admin-user-profile-info">
                        <h2>{user.full_name}</h2>
                        <span>{user.email}</span>

                        <div className="admin-user-profile-tags">
                            <span className="admin-user-role-tag">
                                <RoleIcon size={15} />
                                {formatRole(user.role)}
                            </span>

                            <StatusBadge
                                value={user.is_active ? "Active" : "Inactive"}
                                active={user.is_active}
                            />
                        </div>
                    </div>
                </div>

                <div className="admin-user-profile-id">
                    <span>User ID</span>
                    <code>{user.id}</code>
                </div>

            </section>

            {/* ACCOUNT INFORMATION */}

            <section className="admin-user-detail-panel">

                <SectionHeading
                    icon={UserRound}
                    title="Account Information"
                    description="Registered account details and status."
                />

                <div className="admin-user-information-grid">

                    <div className="admin-user-information-item">
                        <span>
                            <UserRound size={16} />
                            Full Name
                        </span>
                        <strong>{user.full_name || "—"}</strong>
                    </div>

                    <div className="admin-user-information-item">
                        <span>
                            <Mail size={16} />
                            Email Address
                        </span>
                        <strong>{user.email || "—"}</strong>
                    </div>

                    <div className="admin-user-information-item">
                        <span>
                            <Phone size={16} />
                            Phone Number
                        </span>
                        <strong>{user.phone || "Not provided"}</strong>
                    </div>

                    <div className="admin-user-information-item">
                        <span>
                            <ShieldCheck size={16} />
                            Account Role
                        </span>
                        <strong>{formatRole(user.role)}</strong>
                    </div>

                    <div className="admin-user-information-item">
                        <span>
                            <CalendarDays size={16} />
                            Registration Date
                        </span>
                        <strong>{formatDate(user.created_at)}</strong>
                    </div>

                    <div className="admin-user-information-item">
                        <span>
                            <Clock size={16} />
                            Last Updated
                        </span>
                        <strong>{formatDateTime(user.updated_at)}</strong>
                    </div>

                </div>
            </section>

            {/* LANDLORD PROPERTIES */}

            {user.role === "landlord" && (
                <section className="admin-user-detail-panel">

                    <SectionHeading
                        icon={Building2}
                        title="Owned Properties"
                        description="Properties registered under this landlord."
                    />

                    {landlordProperties.length === 0 ? (
                        <div className="admin-user-detail-empty">
                            This landlord has not registered any properties.
                        </div>
                    ) : (
                        <div className="admin-user-property-grid">
                            {landlordProperties.map((property) => (
                                <article
                                    className="admin-user-property-card"
                                    key={property.id}
                                >
                                    <div className="admin-user-property-top">
                                        <div className="admin-user-property-icon">
                                            <Building2 size={20} />
                                        </div>

                                        <StatusBadge
                                            value={
                                                property.is_active
                                                    ? "Active"
                                                    : "Inactive"
                                            }
                                            active={property.is_active}
                                        />
                                    </div>

                                    <h3>{property.property_name}</h3>

                                    <p className="admin-user-property-location">
                                        <MapPin size={15} />
                                        {[
                                            property.address,
                                            property.town,
                                            property.county,
                                        ].filter(Boolean).join(", ")}
                                    </p>

                                    <span className="admin-user-property-date">
                                        Registered {formatDate(property.created_at)}
                                    </span>
                                </article>
                            ))}
                        </div>
                    )}

                </section>
            )}

            {/* PROPERTY MANAGER ASSIGNMENTS */}

            {user.role === "property_manager" && (
                <section className="admin-user-detail-panel">

                    <SectionHeading
                        icon={Building2}
                        title="Property Assignments"
                        description="Properties assigned to this manager, including revoked assignments."
                    />

                    {managerAssignments.length === 0 ? (
                        <div className="admin-user-detail-empty">
                            This manager has no property assignments.
                        </div>
                    ) : (
                        <div className="admin-user-detail-table-wrapper">
                            <table className="admin-user-detail-table">
                                <thead>
                                    <tr>
                                        <th>Property</th>
                                        <th>Location</th>
                                        <th>Assigned Date</th>
                                        <th>Assignment</th>
                                        <th>Property Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {managerAssignments.map((assignment) => (
                                        <tr key={assignment.assignment_id}>
                                            <td>
                                                <strong>
                                                    {assignment.property_name}
                                                </strong>
                                            </td>

                                            <td>
                                                {[
                                                    assignment.town,
                                                    assignment.county,
                                                ].filter(Boolean).join(", ") || "—"}
                                            </td>

                                            <td>
                                                {formatDate(assignment.assigned_at)}
                                            </td>

                                            <td>
                                                <StatusBadge
                                                    value={assignment.assignment_status}
                                                />
                                            </td>

                                            <td>
                                                <StatusBadge
                                                    value={
                                                        assignment.property_is_active
                                                            ? "Active"
                                                            : "Inactive"
                                                    }
                                                    active={assignment.property_is_active}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                </section>
            )}

            {/* TENANT ASSOCIATIONS AND LEASES */}

            {user.role === "tenant" && (
                <>
                    <section className="admin-user-detail-panel">

                        <SectionHeading
                            icon={Home}
                            title="Property Associations"
                            description="Properties linked to this tenant account."
                        />

                        <div className="admin-user-detail-stats">
                            <div>
                                <span>Property Associations</span>
                                <strong>{tenantAssociations.length}</strong>
                            </div>

                            <div>
                                <span>Recorded Leases</span>
                                <strong>{totalLeases}</strong>
                            </div>
                        </div>

                        {tenantAssociations.length === 0 ? (
                            <div className="admin-user-detail-empty">
                                This tenant has no property associations.
                            </div>
                        ) : (
                            <div className="admin-user-property-grid">
                                {tenantAssociations.map((association) => (
                                    <article
                                        className="admin-user-property-card"
                                        key={association.association_id}
                                    >
                                        <div className="admin-user-property-top">
                                            <div className="admin-user-property-icon">
                                                <Home size={20} />
                                            </div>

                                            <StatusBadge
                                                value={association.association_status}
                                            />
                                        </div>

                                        <h3>{association.property_name}</h3>

                                        <p className="admin-user-property-location">
                                            <MapPin size={15} />
                                            {[
                                                association.address,
                                                association.town,
                                                association.county,
                                            ].filter(Boolean).join(", ")}
                                        </p>

                                        <span className="admin-user-property-date">
                                            Associated {formatDate(association.associated_at)}
                                        </span>

                                        <span className="admin-user-property-date">
                                            {association.leases?.length || 0} lease(s)
                                        </span>
                                    </article>
                                ))}
                            </div>
                        )}

                    </section>

                    <section className="admin-user-detail-panel">

                        <SectionHeading
                            icon={FileText}
                            title="Lease History"
                            description="Lease agreements linked to this tenant's property associations."
                        />

                        {totalLeases === 0 ? (
                            <div className="admin-user-detail-empty">
                                No leases found for this tenant.
                            </div>
                        ) : (
                            <div className="admin-user-detail-table-wrapper">
                                <table className="admin-user-detail-table">
                                    <thead>
                                        <tr>
                                            <th>Property</th>
                                            <th>Unit</th>
                                            <th>Monthly Rent</th>
                                            <th>Deposit</th>
                                            <th>Start Date</th>
                                            <th>End Date</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {tenantAssociations.flatMap(
                                            (association) =>
                                                (association.leases || []).map(
                                                    (lease) => (
                                                        <tr key={lease.lease_id}>
                                                            <td>
                                                                <strong>
                                                                    {lease.property_name}
                                                                </strong>
                                                            </td>

                                                            <td>
                                                                {lease.unit_number || "—"}
                                                            </td>

                                                            <td>
                                                                {formatCurrency(lease.monthly_rent)}
                                                            </td>

                                                            <td>
                                                                {formatCurrency(lease.deposit_amount)}
                                                            </td>

                                                            <td>
                                                                {formatDate(lease.start_date)}
                                                            </td>

                                                            <td>
                                                                {formatDate(lease.end_date)}
                                                            </td>

                                                            <td>
                                                                <StatusBadge
                                                                    value={lease.lease_status}
                                                                />
                                                            </td>
                                                        </tr>
                                                    )
                                                )
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}

                    </section>
                </>
            )}

            {/* AUDIT HISTORY */}

            <section className="admin-user-detail-panel">

                <SectionHeading
                    icon={History}
                    title="Audit History"
                    description="Recorded actions performed by this user or affecting this account."
                />

                {auditHistory.length === 0 ? (
                    <div className="admin-user-detail-empty">
                        No audit history is available for this account.
                    </div>
                ) : (
                    <div className="admin-user-audit-list">
                        {auditHistory.map((record) => (
                            <article
                                className="admin-user-audit-item"
                                key={record.id}
                            >
                                <div className="admin-user-audit-icon">
                                    <History size={17} />
                                </div>

                                <div className="admin-user-audit-content">
                                    <strong>
                                        {formatStatus(record.action)}
                                    </strong>

                                    <p>
                                        Entity: {formatStatus(record.entity_type)}
                                        {record.entity_id
                                            ? ` · ID: ${record.entity_id}`
                                            : ""}
                                    </p>

                                    <span>
                                        Performed by:{" "}
                                        {record.performed_by_name ||
                                            record.performed_by_email ||
                                            "Unknown user"}
                                    </span>

                                    {record.details && (
                                        <details className="admin-user-audit-details">
                                            <summary>View recorded details</summary>
                                            <pre>
                                                {JSON.stringify(
                                                    record.details,
                                                    null,
                                                    2
                                                )}
                                            </pre>
                                        </details>
                                    )}
                                </div>

                                <time>
                                    {formatDateTime(record.created_at)}
                                </time>
                            </article>
                        ))}
                    </div>
                )}

            </section>

        </div>
    );
}

export default AdminUserDetails;
