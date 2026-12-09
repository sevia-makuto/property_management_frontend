
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    Mail,
    Send,
    CheckCircle,
    AlertCircle,
} from "lucide-react";

import { sendRequest } from "../../../services/api";
import "./InviteTenant.css";

export default function InviteTenant() {
    const navigate = useNavigate();
    const location = useLocation();

    const [properties, setProperties] = useState([]);

    const [propertyId, setPropertyId] = useState(
        location.state?.propertyId || ""
    );

    const [email, setEmail] = useState("");

    const [loadingProperties, setLoadingProperties] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load active properties
    useEffect(() => {
        async function loadProperties() {
            try {
                setLoadingProperties(true);
                setError("");

                const data = await sendRequest(
                    "/properties?status=active"
                );

                const propertyList = data.properties || [];

                setProperties(propertyList);

                // Keep the property selected on the Tenants page.
                const requestedPropertyId =
                    location.state?.propertyId;

                if (
                    requestedPropertyId &&
                    propertyList.some(
                        (property) =>
                            property.id === requestedPropertyId
                    )
                ) {
                    setPropertyId(requestedPropertyId);
                } else if (propertyList.length > 0) {
                    setPropertyId(propertyList[0].id);
                } else {
                    setPropertyId("");
                }

            } catch (err) {
                console.error("Failed to load properties:", err);

                setError(
                    err.message || "Unable to load properties."
                );

            } finally {
                setLoadingProperties(false);
            }
        }

        loadProperties();
    }, [location.state]);

    // Send tenant invitation
    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!propertyId) {
            setError("Please select a property.");
            return;
        }

        if (!email.trim()) {
            setError("Please enter the tenant's email address.");
            return;
        }

        try {
            setSubmitting(true);

            const data = await sendRequest(
                `/properties/${propertyId}/tenants/invite`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        email: email.trim().toLowerCase(),
                    }),
                }
            );

            setSuccess(
                data.message ||
                "Invitation email sent successfully."
            );

            setEmail("");

        } catch (err) {
            setError(
                err.message || "Unable to send tenant invitation."
            );

        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="invite-tenant-page">

            {/* Page Header */}
            <div className="invite-tenant-header">

                <button
                    type="button"
                    className="invite-back-button"
                    onClick={() => navigate("/tenants")}
                >
                    <ArrowLeft size={18} />
                    Back to Tenants
                </button>

                <div>
                    <h1>Invite Tenant</h1>

                    <p>
                        Send an invitation to someone to join one
                        of your properties.
                    </p>
                </div>

            </div>

            {/* Invitation Form */}
            <div className="invite-tenant-card">

                <div className="invite-tenant-icon">
                    <Mail size={25} />
                </div>

                <h2>Tenant Invitation</h2>

                <p className="invite-card-description">
                    Select a property and enter the email address
                    of the person you want to invite.
                </p>

                {/* Error Message */}
                {error && (
                    <div className="invite-message invite-error">
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Success Message */}
                {success && (
                    <div className="invite-message invite-success">
                        <CheckCircle size={18} />
                        <span>{success}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    {/* Property Selection */}
                    <div className="invite-form-group">

                        <label htmlFor="property">
                            Select Property
                        </label>

                        <select
                            id="property"
                            value={propertyId}
                            onChange={(event) =>
                                setPropertyId(event.target.value)
                            }
                            disabled={
                                loadingProperties || submitting
                            }
                            required
                        >
                            <option value="">
                                {loadingProperties
                                    ? "Loading properties..."
                                    : "Choose a property"}
                            </option>

                            {properties.map((property) => (
                                <option
                                    key={property.id}
                                    value={property.id}
                                >
                                    {property.property_name}
                                </option>
                            ))}
                        </select>

                        {!loadingProperties &&
                            properties.length === 0 && (
                                <small>
                                    No active properties found.
                                    Create a property before inviting
                                    tenants.
                                </small>
                            )}

                    </div>

                    {/* Tenant Email */}
                    <div className="invite-form-group">

                        <label htmlFor="tenant-email">
                            Tenant Email Address
                        </label>

                        <input
                            id="tenant-email"
                            type="email"
                            placeholder="tenant@example.com"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            disabled={submitting}
                            required
                        />

                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="invite-submit-button"
                        disabled={
                            submitting ||
                            loadingProperties ||
                            properties.length === 0
                        }
                    >
                        <Send size={17} />

                        {submitting
                            ? "Sending Invitation..."
                            : "Send Invitation"}
                    </button>

                </form>

                {/* Information */}
                <div className="invite-information">
                    <strong>What happens next?</strong>

                    <p>
                        The tenant will receive an invitation email
                        containing a secure link. They can use that
                        link to accept the invitation and join the
                        selected property.
                    </p>
                </div>

            </div>

        </div>
    );
}
