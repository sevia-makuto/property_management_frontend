
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Building2,
    Home,
    Banknote,
    FileText,
    CalendarDays,
    RefreshCw,
    Pencil,
    Archive,
    RotateCcw,
    AlertTriangle,
    X,
} from "lucide-react";

import { sendRequest } from "../../../services/authService";
import "./UnitDetails.css";

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: "KES",
        maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
}

function formatDate(date) {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-KE", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function UnitDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [unit, setUnit] = useState(null);
    const [propertyName, setPropertyName] = useState("Loading...");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(false);
    const [confirmation, setConfirmation] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function fetchUnitDetails() {
            try {
                setLoading(true);
                setError("");

                const [unitResponse, propertiesResponse] =
                    await Promise.all([
                        sendRequest(`/units/${id}`),
                        sendRequest("/properties?status=all"),
                    ]);

                if (cancelled) return;

                const unitData = unitResponse.unit;

                setUnit(unitData);

                const property = (
                    propertiesResponse.properties || []
                ).find(
                    (item) => item.id === unitData.property_id
                );

                setPropertyName(
                    property?.property_name ||
                    "Property information unavailable"
                );
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Unable to retrieve unit details."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchUnitDetails();

        return () => {
            cancelled = true;
        };
    }, [id]);

    const handleArchive = async () => {
        try {
            setActionLoading(true);
            setError("");

            await sendRequest(`/units/${id}/archive`, {
                method: "PATCH",
            });

            navigate("/units", {
                state: {
                    message: "Unit archived successfully.",
                },
            });
        } catch (err) {
            setError(
                err.message || "Unable to archive this unit."
            );
            setConfirmation("");
        } finally {
            setActionLoading(false);
        }
    };

    const handleRestore = async () => {
        try {
            setActionLoading(true);
            setError("");

            await sendRequest(`/units/${id}/restore`, {
                method: "PATCH",
            });

            navigate("/units", {
                state: {
                    message: "Unit restored successfully.",
                },
            });
        } catch (err) {
            setError(
                err.message || "Unable to restore this unit."
            );
            setConfirmation("");
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="unit-details-message">
                <RefreshCw size={28} />
                <h3>Loading unit details...</h3>
                <p>Please wait while we retrieve the information.</p>
            </div>
        );
    }

    if (error && !unit) {
        return (
            <div className="unit-details-message">
                <Home size={30} />
                <h3>Unable to load unit</h3>
                <p>{error}</p>

                <button
                    type="button"
                    className="unit-details-back"
                    onClick={() => navigate("/units")}
                >
                    <ArrowLeft size={17} />
                    Back to Units
                </button>
            </div>
        );
    }

    if (!unit) return null;

    return (
        <div className="unit-details-page">

            <div className="unit-details-heading">
                <button
                    type="button"
                    className="unit-details-back"
                    onClick={() => navigate("/units")}
                >
                    <ArrowLeft size={18} />
                    Back to Units
                </button>

                <div className="unit-details-title-row">
                    <div>
                        <h2>Unit {unit.unit_number}</h2>
                        <p>View and manage your rental unit information.</p>
                    </div>

                    <div className="unit-details-actions">
                        {unit.status !== "archived" && (
                            <button
                                type="button"
                                className="unit-details-edit"
                                onClick={() => navigate(`/units/${id}/edit`)}
                            >
                                <Pencil size={16} />
                                Edit Unit
                            </button>
                        )}

                        <span className={`unit-details-status ${unit.status}`}>
                            {unit.status}
                        </span>
                    </div>
                </div>
            </div>

            {error && (
                <div className="unit-details-action-error">
                    <AlertTriangle size={18} />
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={() => setError("")}
                        aria-label="Dismiss error"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            <section className="unit-details-property">
                <div className="unit-details-property-icon">
                    <Building2 size={23} />
                </div>

                <div>
                    <span>Property</span>
                    <h3>{propertyName}</h3>
                </div>
            </section>

            <section className="unit-details-content">

                <div className="unit-details-section-heading">
                    <h3>Unit Information</h3>
                    <p>Basic information about this rental unit.</p>
                </div>

                <div className="unit-details-grid">

                    <div className="unit-details-item">
                        <div className="unit-details-item-icon">
                            <Home size={20} />
                        </div>

                        <div>
                            <span>Unit Number</span>
                            <strong>{unit.unit_number}</strong>
                        </div>
                    </div>

                    <div className="unit-details-item">
                        <div className="unit-details-item-icon">
                            <Banknote size={20} />
                        </div>

                        <div>
                            <span>Monthly Rent</span>
                            <strong>
                                {formatCurrency(unit.monthly_rent)}
                            </strong>
                        </div>
                    </div>

                    <div className="unit-details-item">
                        <div className="unit-details-item-icon">
                            <CalendarDays size={20} />
                        </div>

                        <div>
                            <span>Date Created</span>
                            <strong>{formatDate(unit.created_at)}</strong>
                        </div>
                    </div>

                    <div className="unit-details-item">
                        <div className="unit-details-item-icon">
                            <RefreshCw size={20} />
                        </div>

                        <div>
                            <span>Last Updated</span>
                            <strong>{formatDate(unit.updated_at)}</strong>
                        </div>
                    </div>

                </div>

                <div className="unit-details-description">
                    <div className="unit-details-item-icon">
                        <FileText size={20} />
                    </div>

                    <div>
                        <span>Description</span>
                        <p>
                            {unit.description ||
                                "No description has been provided for this unit."}
                        </p>
                    </div>
                </div>

            </section>

            <section className="unit-details-management">
                <div>
                    <h3>Unit Management</h3>
                    <p>
                        {unit.status === "archived"
                            ? "This unit is archived. You can restore it to make it available again."
                            : "Archive this unit when it is no longer being managed as an active unit."}
                    </p>
                </div>

                {unit.status === "archived" ? (
                    <button
                        type="button"
                        className="unit-details-restore"
                        onClick={() => setConfirmation("restore")}
                        disabled={actionLoading}
                    >
                        <RotateCcw size={17} />
                        Restore Unit
                    </button>
                ) : (
                    <button
                        type="button"
                        className="unit-details-archive"
                        onClick={() => setConfirmation("archive")}
                        disabled={actionLoading}
                    >
                        <Archive size={17} />
                        Archive Unit
                    </button>
                )}
            </section>

            {confirmation && (
                <div className="unit-confirmation-overlay">
                    <div className="unit-confirmation-modal">

                        <div className="unit-confirmation-icon">
                            {confirmation === "archive" ? (
                                <Archive size={25} />
                            ) : (
                                <RotateCcw size={25} />
                            )}
                        </div>

                        <button
                            type="button"
                            className="unit-confirmation-close"
                            onClick={() => setConfirmation("")}
                            disabled={actionLoading}
                            aria-label="Close confirmation"
                        >
                            <X size={19} />
                        </button>

                        <h3>
                            {confirmation === "archive"
                                ? "Archive this unit?"
                                : "Restore this unit?"}
                        </h3>

                        <p>
                            {confirmation === "archive"
                                ? `Are you sure you want to archive Unit ${unit.unit_number}? The backend will prevent this if the unit has an active or scheduled lease.`
                                : `Are you sure you want to restore Unit ${unit.unit_number}? It will become available in the active units listing.`}
                        </p>

                        <div className="unit-confirmation-actions">
                            <button
                                type="button"
                                className="unit-confirmation-cancel"
                                onClick={() => setConfirmation("")}
                                disabled={actionLoading}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className={
                                    confirmation === "archive"
                                        ? "unit-confirmation-archive"
                                        : "unit-confirmation-restore"
                                }
                                onClick={
                                    confirmation === "archive"
                                        ? handleArchive
                                        : handleRestore
                                }
                                disabled={actionLoading}
                            >
                                {actionLoading
                                    ? "Please wait..."
                                    : confirmation === "archive"
                                        ? "Yes, Archive"
                                        : "Yes, Restore"}
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}

export default UnitDetails;
