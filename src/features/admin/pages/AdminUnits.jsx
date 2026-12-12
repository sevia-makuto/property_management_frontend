
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Building2,
    Search,
    RefreshCw,
    Eye,
    Archive,
    RotateCcw,
    MapPin,
    Wallet,
    Layers3,
    AlertCircle,
} from "lucide-react";

import {
    getAdminUnits,
    archiveAdminUnit,
    restoreAdminUnit,
} from "../services/adminUnitService";

import "./AdminUnits.css";

function getUnitsFromResponse(response) {
    if (Array.isArray(response?.units)) {
        return response.units;
    }

    if (Array.isArray(response?.data?.units)) {
        return response.data.units;
    }

    if (Array.isArray(response?.data)) {
        return response.data;
    }

    if (Array.isArray(response)) {
        return response;
    }

    throw new Error("Unexpected units response from the server.");
}

function formatCurrency(value) {
    const amount = Number(value);

    if (!Number.isFinite(amount)) {
        return "KES 0";
    }

    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: "KES",
        maximumFractionDigits: 0,
    }).format(amount);
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString("en-KE", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function getStatusLabel(status) {
    if (!status) return "Unknown";

    return status.charAt(0).toUpperCase() + status.slice(1);
}

function AdminUnits() {
    const navigate = useNavigate();

    const [units, setUnits] = useState([]);
    const [searchInput, setSearchInput] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [loading, setLoading] = useState(true);
    const [updatingUnitId, setUpdatingUnitId] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch all matching units from the backend.
    useEffect(() => {
        let isMounted = true;

        async function loadUnits() {
            try {
                setLoading(true);
                setError("");

                const response = await getAdminUnits({
                    status: "all",
                    q: appliedSearch,
                });

                const fetchedUnits = getUnitsFromResponse(response);

                if (isMounted) {
                    setUnits(fetchedUnits);
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.message || "Failed to retrieve units."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadUnits();

        return () => {
            isMounted = false;
        };
    }, [appliedSearch, refreshKey]);

    // Apply the selected status filter locally.
    const filteredUnits = useMemo(() => {
        if (statusFilter === "all") {
            return units;
        }

        return units.filter(
            (unit) => unit.status === statusFilter
        );
    }, [units, statusFilter]);

    // Summary statistics for the currently loaded search results.
    const statistics = useMemo(() => ({
        total: units.length,
        active: units.filter(
            (unit) => unit.status === "active"
        ).length,
        maintenance: units.filter(
            (unit) => unit.status === "maintenance"
        ).length,
        archived: units.filter(
            (unit) => unit.status === "archived"
        ).length,
    }), [units]);

    function handleSearch(event) {
        event.preventDefault();
        setAppliedSearch(searchInput.trim());
    }

    function handleRefresh() {
        setSuccess("");
        setRefreshKey((current) => current + 1);
    }

    // Archive or restore a unit.
    async function handleUnitStatusChange(unit) {
        const isArchived = unit.status === "archived";

        const action = isArchived ? "restore" : "archive";

        const confirmed = window.confirm(
            isArchived
                ? `Are you sure you want to restore unit ${unit.unit_number}?`
                : `Are you sure you want to archive unit ${unit.unit_number}?`
        );

        if (!confirmed) return;

        try {
            setUpdatingUnitId(unit.id);
            setError("");
            setSuccess("");

            const response = isArchived
                ? await restoreAdminUnit(unit.id)
                : await archiveAdminUnit(unit.id);

            setSuccess(
                response?.message ||
                `Unit ${isArchived ? "restored" : "archived"} successfully.`
            );

            setRefreshKey((current) => current + 1);

        } catch (err) {
            setError(
                err.message ||
                `Failed to ${action} unit.`
            );
        } finally {
            setUpdatingUnitId(null);
        }
    }

    return (
        <div className="admin-units-page">

            {/* Page heading */}
            <div className="admin-units-header">
                <div>
                    <span className="admin-units-eyebrow">
                        PLATFORM ADMINISTRATION
                    </span>

                    <h1>Unit Oversight</h1>

                    <p>
                        Monitor and manage units across all properties
                        on the Manageasy platform.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-units-refresh-button"
                    onClick={handleRefresh}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* Summary cards */}
            <div className="admin-units-statistics">

                <div className="admin-unit-stat-card">
                    <div className="admin-unit-stat-icon total">
                        <Layers3 size={21} />
                    </div>

                    <div>
                        <span>Total Units</span>
                        <strong>{statistics.total}</strong>
                    </div>
                </div>

                <div className="admin-unit-stat-card">
                    <div className="admin-unit-stat-icon active">
                        <Building2 size={21} />
                    </div>

                    <div>
                        <span>Active Units</span>
                        <strong>{statistics.active}</strong>
                    </div>
                </div>

                <div className="admin-unit-stat-card">
                    <div className="admin-unit-stat-icon maintenance">
                        <AlertCircle size={21} />
                    </div>

                    <div>
                        <span>Maintenance</span>
                        <strong>{statistics.maintenance}</strong>
                    </div>
                </div>

                <div className="admin-unit-stat-card">
                    <div className="admin-unit-stat-icon archived">
                        <Archive size={21} />
                    </div>

                    <div>
                        <span>Archived Units</span>
                        <strong>{statistics.archived}</strong>
                    </div>
                </div>

            </div>

            {/* Search and filters */}
            <div className="admin-units-toolbar">

                <form
                    className="admin-units-search"
                    onSubmit={handleSearch}
                >
                    <Search size={19} />

                    <input
                        type="search"
                        placeholder="Search unit, property, landlord or location..."
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                    />

                    <button type="submit">
                        Search
                    </button>
                </form>

                <select
                    className="admin-units-status-filter"
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                >
                    <option value="all">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="inactive">Inactive</option>
                    <option value="archived">Archived</option>
                </select>

            </div>

            {/* Feedback messages */}
            {error && (
                <div className="admin-units-message error">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="admin-units-message success">
                    <span>{success}</span>
                </div>
            )}

            {/* Units table */}
            <div className="admin-units-table-card">

                <div className="admin-units-table-heading">
                    <div>
                        <h2>All Platform Units</h2>
                        <p>
                            {filteredUnits.length} matching unit
                            {filteredUnits.length === 1 ? "" : "s"}
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="admin-units-state">
                        <RefreshCw className="admin-units-spinner" size={25} />
                        <p>Loading platform units...</p>
                    </div>
                ) : filteredUnits.length === 0 ? (
                    <div className="admin-units-state">
                        <Building2 size={34} />
                        <h3>No units found</h3>
                        <p>
                            No units match your current search or status filter.
                        </p>
                    </div>
                ) : (
                    <div className="admin-units-table-wrapper">
                        <table className="admin-units-table">
                            <thead>
                                <tr>
                                    <th>Unit</th>
                                    <th>Property</th>
                                    <th>Landlord</th>
                                    <th>Location</th>
                                    <th>Monthly Rent</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUnits.map((unit) => (
                                    <tr key={unit.id}>
                                        <td>
                                            <div className="admin-unit-primary">
                                                <strong>
                                                    {unit.unit_number}
                                                </strong>
                                                <span>
                                                    {unit.description || "No description"}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="admin-unit-property">
                                                <Building2 size={16} />
                                                <span>
                                                    {unit.property_name || "Unknown property"}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="admin-unit-landlord">
                                                <strong>
                                                    {unit.landlord_name || "Unknown landlord"}
                                                </strong>
                                                <span>
                                                    {unit.landlord_email || "—"}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="admin-unit-location">
                                                <MapPin size={15} />
                                                <span>
                                                    {[
                                                        unit.town,
                                                        unit.county,
                                                    ].filter(Boolean).join(", ") || unit.address || "—"}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="admin-unit-rent">
                                                <Wallet size={15} />
                                                <strong>
                                                    {formatCurrency(unit.monthly_rent)}
                                                </strong>
                                            </div>
                                        </td>

                                        <td>
                                            <span
                                                className={`admin-unit-status ${unit.status || "unknown"}`}
                                            >
                                                {getStatusLabel(unit.status)}
                                            </span>
                                        </td>

                                        <td>
                                            {formatDate(unit.created_at)}
                                        </td>

                                        <td>
                                            <div className="admin-unit-actions">

                                                <button
                                                    type="button"
                                                    title="View unit details"
                                                    onClick={() => navigate(`/units/${unit.id}`)}
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                {unit.status === "archived" ? (
                                                    <button
                                                        type="button"
                                                        title="Restore unit"
                                                        disabled={updatingUnitId === unit.id}
                                                        onClick={() => handleUnitStatusChange(unit)}
                                                    >
                                                        <RotateCcw size={17} />
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        title="Archive unit"
                                                        disabled={updatingUnitId === unit.id}
                                                        onClick={() => handleUnitStatusChange(unit)}
                                                    >
                                                        <Archive size={17} />
                                                    </button>
                                                )}

                                            </div>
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

export default AdminUnits;
