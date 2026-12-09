
import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeft,
    Mail,
    Phone,
    MapPin,
    CalendarDays,
    User,
    ShieldCheck,
    RefreshCw,
    Power,
} from "lucide-react";

import { sendRequest } from "../../../services/api";
import "./TenantDetails.css";

function formatDate(date) {
    if (!date) return "Not provided";

    return new Date(date).toLocaleDateString("en-KE", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function TenantDetails() {
    const { id } = useParams();

    const navigate = useNavigate();
    const location = useLocation();

    const [tenant, setTenant] = useState(null);
    const [properties, setProperties] = useState([]);

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState("");

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Load individual tenant details
    const loadTenant = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await sendRequest(`/${id}`);

            setTenant(response.tenant);
            setProperties(response.properties || []);

        } catch (err) {
            setError(
                err.message || "Unable to load tenant details."
            );

        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadTenant();
    }, [loadTenant]);

    // Activate or deactivate tenant association
    async function handleAssociationAction(property, action) {
        const isDeactivating = action === "deactivate";

        const confirmation = window.confirm(
            isDeactivating
                ? `Are you sure you want to deactivate this tenant's association with ${property.property_name}?`
                : `Are you sure you want to reactivate this tenant's association with ${property.property_name}?`
        );

        if (!confirmation) return;

        const actionKey = `${property.property_id}-${action}`;

        try {
            setActionLoading(actionKey);
            setError("");
            setMessage("");

            const response = await sendRequest(
                `/properties/${property.property_id}/tenants/${tenant.tenant_profile_id}/${action}`,
                {
                    method: "PATCH",
                }
            );

            setMessage(
                response.message ||
                "Tenant association updated successfully."
            );

            // Refresh tenant information
            const updatedData = await sendRequest(`/${id}`);

            setTenant(updatedData.tenant);
            setProperties(updatedData.properties || []);

        } catch (err) {
            setError(
                err.message || "Unable to update tenant association."
            );

        } finally {
            setActionLoading("");
        }
    }

    // Loading state
    if (loading) {
        return (
            <div className="tenant-details-page">
                <div className="tenant-details-loading">
                    Loading tenant details...
                </div>
            </div>
        );
    }

    // Error state
    if (error && !tenant) {
        return (
            <div className="tenant-details-page">

                <button
                    className="tenant-details-back"
                    onClick={() => navigate("/tenants")}
                >
                    <ArrowLeft size={18} />
                    Back to Tenants
                </button>

                <div className="tenant-details-alert error">
                    {error}
                </div>

                <button
                    className="tenant-details-retry"
                    onClick={loadTenant}
                >
                    <RefreshCw size={16} />
                    Try Again
                </button>

            </div>
        );
    }

    if (!tenant) return null;

    return (
        <div className="tenant-details-page">

            {/* Page navigation */}
            <div className="tenant-details-top">

                <button
                    className="tenant-details-back"
                    onClick={() =>
                        navigate("/tenants", {
                            state: {
                                propertyId: location.state?.propertyId,
                            },
                        })
                    }
                >
                    <ArrowLeft size={18} />
                    Back to Tenants
                </button>

                <button
                    className="tenant-details-refresh"
                    onClick={loadTenant}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            {/* Page heading */}
            <div className="tenant-details-heading">

                <h1>Tenant Details</h1>

                <p>
                    View tenant information and property associations.
                </p>

            </div>

            {/* Success and error messages */}
            {error && (
                <div className="tenant-details-alert error">
                    {error}
                </div>
            )}

            {message && (
                <div className="tenant-details-alert success">
                    {message}
                </div>
            )}

            {/* Tenant profile */}
            <section className="tenant-details-profile">

                <div className="tenant-details-avatar">
                    <User size={32} />
                </div>

                <div className="tenant-details-profile-info">

                    <h2>{tenant.full_name}</h2>

                    <p>{tenant.email}</p>

                    <span className="tenant-details-profile-label">
                        Tenant Account
                    </span>

                </div>

            </section>

            {/* Personal information */}
            <section className="tenant-details-section">

                <div className="tenant-details-section-heading">
                    <h2>Personal Information</h2>
                </div>

                <div className="tenant-details-info-grid">

                    <div className="tenant-details-info-item">
                        <Mail size={19} />

                        <div>
                            <span>Email Address</span>
                            <strong>
                                {tenant.email || "Not provided"}
                            </strong>
                        </div>
                    </div>

                    <div className="tenant-details-info-item">
                        <Phone size={19} />

                        <div>
                            <span>Phone Number</span>
                            <strong>
                                {tenant.phone || "Not provided"}
                            </strong>
                        </div>
                    </div>

                    <div className="tenant-details-info-item">
                        <ShieldCheck size={19} />

                        <div>
                            <span>National ID</span>
                            <strong>
                                {tenant.national_id || "Not provided"}
                            </strong>
                        </div>
                    </div>

                    <div className="tenant-details-info-item">
                        <Phone size={19} />

                        <div>
                            <span>Emergency Contact</span>
                            <strong>
                                {tenant.emergency_contact || "Not provided"}
                            </strong>
                        </div>
                    </div>

                    <div className="tenant-details-info-item">
                        <CalendarDays size={19} />

                        <div>
                            <span>Account Created</span>
                            <strong>
                                {formatDate(tenant.profile_created_at)}
                            </strong>
                        </div>
                    </div>

                </div>

            </section>

            {/* Property associations */}
            <section className="tenant-details-section">

                <div className="tenant-details-section-heading">

                    <div>
                        <h2>Property Associations</h2>

                        <p>
                            Properties associated with this tenant.
                        </p>
                    </div>

                    <span className="tenant-details-count">
                        {properties.length}{" "}
                        {properties.length === 1
                            ? "Property"
                            : "Properties"}
                    </span>

                </div>

                {properties.length === 0 ? (

                    <div className="tenant-details-empty">
                        This tenant has no property associations.
                    </div>

                ) : (

                    <div className="tenant-details-property-list">

                        {properties.map((property) => {

                            const isActive =
                                property.association_status === "active";

                            const isPending =
                                property.association_status === "pending";

                            const action = isActive
                                ? "deactivate"
                                : "activate";

                            const actionKey =
                                `${property.property_id}-${action}`;

                            return (

                                <div
                                    className="tenant-details-property-card"
                                    key={property.association_id}
                                >

                                    <div className="tenant-details-property-main">

                                        <div className="tenant-details-property-icon">
                                            <MapPin size={21} />
                                        </div>

                                        <div className="tenant-details-property-info">

                                            <h3>
                                                {property.property_name}
                                            </h3>

                                            <p>
                                                {[
                                                    property.address,
                                                    property.town,
                                                    property.county,
                                                ]
                                                    .filter(Boolean)
                                                    .join(", ") ||
                                                    "Address not provided"}
                                            </p>

                                            <span>
                                                Associated:{" "}
                                                {formatDate(
                                                    property.associated_at
                                                )}
                                            </span>

                                        </div>

                                    </div>

                                    <div className="tenant-details-property-actions">

                                        <span
                                            className={`tenant-details-status ${
                                                isActive
                                                    ? "active"
                                                    : isPending
                                                        ? "pending"
                                                        : "inactive"
                                            }`}
                                        >
                                            {property.association_status}
                                        </span>

                                        {!isPending && (

                                            <button
                                                className={`tenant-details-action ${
                                                    isActive
                                                        ? "deactivate"
                                                        : "activate"
                                                }`}
                                                disabled={Boolean(actionLoading)}
                                                onClick={() =>
                                                    handleAssociationAction(
                                                        property,
                                                        action
                                                    )
                                                }
                                            >

                                                <Power size={15} />

                                                {actionLoading === actionKey
                                                    ? "Please wait..."
                                                    : isActive
                                                        ? "Deactivate"
                                                        : "Activate"}

                                            </button>

                                        )}

                                        {isPending && (
                                            <span className="tenant-details-pending-note">
                                                Awaiting invitation acceptance
                                            </span>
                                        )}

                                    </div>

                                </div>

                            );

                        })}

                    </div>

                )}

            </section>

        </div>
    );
}

export default TenantDetails;
