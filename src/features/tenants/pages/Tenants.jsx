
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Building2,
    Users,
    UserCheck,
    UserX,
    Clock3,
    Search,
    UserPlus,
    Eye,
    RefreshCw,
    AlertCircle,
    Mail,
    Phone,
} from "lucide-react";

import { sendRequest } from "../../../services/api";
import "./Tenants.css";

function Tenants() {
    const navigate = useNavigate();

    const [properties, setProperties] = useState([]);
    const [selectedProperty, setSelectedProperty] = useState("");
    const [tenants, setTenants] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [loadingProperties, setLoadingProperties] = useState(true);
    const [loadingTenants, setLoadingTenants] = useState(false);
    const [error, setError] = useState("");

    // ==========================================
    // 1. LOAD ACTIVE PROPERTIES
    // ==========================================

    useEffect(() => {
        let cancelled = false;

        async function loadProperties() {
            try {
                setLoadingProperties(true);
                setError("");

                const data = await sendRequest("/properties?status=active");

                if (cancelled) return;

                const propertyList = data.properties || [];

                setProperties(propertyList);

                if (propertyList.length > 0) {
                    setSelectedProperty(propertyList[0].id);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Failed to load properties.");
                }
            } finally {
                if (!cancelled) {
                    setLoadingProperties(false);
                }
            }
        }

        loadProperties();

        return () => {
            cancelled = true;
        };
    }, []);

    // ==========================================
    // 2. LOAD TENANTS FOR SELECTED PROPERTY
    // ==========================================

    useEffect(() => {
        if (!selectedProperty) {
            setTenants([]);
            return;
        }

        let cancelled = false;

        async function loadTenants() {
            try {
                setLoadingTenants(true);
                setError("");

                const data = await sendRequest(
                    `/properties/${selectedProperty}/tenants`
                );

                if (!cancelled) {
                    setTenants(data.tenants || []);
                }
            } catch (err) {
                if (!cancelled) {
                    setTenants([]);
                    setError(err.message || "Failed to load tenants.");
                }
            } finally {
                if (!cancelled) {
                    setLoadingTenants(false);
                }
            }
        }

        loadTenants();

        return () => {
            cancelled = true;
        };
    }, [selectedProperty]);

    // ==========================================
    // 3. CALCULATE TENANT SUMMARY
    // ==========================================

    const summary = useMemo(() => {
        return {
            total: tenants.length,

            active: tenants.filter(
                (tenant) => tenant.association_status === "active"
            ).length,

            pending: tenants.filter(
                (tenant) => tenant.association_status === "pending"
            ).length,

            inactive: tenants.filter(
                (tenant) => tenant.association_status === "inactive"
            ).length,
        };
    }, [tenants]);

    // ==========================================
    // 4. SEARCH AND FILTER TENANTS
    // ==========================================

    const filteredTenants = useMemo(() => {
        return tenants.filter((tenant) => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                tenant.full_name?.toLowerCase().includes(search) ||
                tenant.email?.toLowerCase().includes(search) ||
                tenant.phone?.toLowerCase().includes(search);

            const matchesStatus =
                statusFilter === "all" ||
                tenant.association_status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [tenants, searchTerm, statusFilter]);

    // ==========================================
    // 5. FORMAT DATE
    // ==========================================

    function formatDate(date) {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    }

    // ==========================================
    // 6. REFRESH TENANTS
    // ==========================================

    async function refreshTenants() {
        if (!selectedProperty) return;

        try {
            setLoadingTenants(true);
            setError("");

            const data = await sendRequest(
                `/properties/${selectedProperty}/tenants`
            );

            setTenants(data.tenants || []);
        } catch (err) {
            setError(err.message || "Failed to refresh tenants.");
        } finally {
            setLoadingTenants(false);
        }
    }

    // ==========================================
    // 7. LOADING PROPERTIES
    // ==========================================

    if (loadingProperties) {
        return (
            <div className="tenants-page">
                <div className="tenants-loading">
                    <RefreshCw className="loading-spinner" size={24} />
                    <p>Loading your properties...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="tenants-page">

            {/* PAGE HEADING */}

            <div className="tenants-heading">
                <div>
                    <h1>Tenants</h1>
                    <p>
                        Manage tenants associated with your properties.
                    </p>
                </div>

                <button
                    className="tenants-primary-button"
                    disabled={!selectedProperty}
                    onClick={() =>
                        navigate("/tenants/invite", {
                            state: { propertyId: selectedProperty },
                        })
                    }
                >
                    <UserPlus size={18} />
                    Invite Tenant
                </button>
            </div>

            {/* PROPERTY SELECTOR */}

            <div className="tenants-property-selector">
                <div className="tenants-property-icon">
                    <Building2 size={22} />
                </div>

                <div className="tenants-property-info">
                    <label htmlFor="tenant-property">
                        Select Property
                    </label>

                    <select
                        id="tenant-property"
                        value={selectedProperty}
                        onChange={(e) => setSelectedProperty(e.target.value)}
                    >
                        {properties.map((property) => (
                            <option
                                key={property.id}
                                value={property.id}
                            >
                                {property.property_name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* NO PROPERTIES */}

            {properties.length === 0 && (
                <div className="tenants-empty-state">
                    <Building2 size={42} />

                    <h3>No active properties found</h3>

                    <p>
                        Create a property before managing its tenants.
                    </p>

                    <button
                        className="tenants-primary-button"
                        onClick={() => navigate("/properties/add")}
                    >
                        Add Property
                    </button>
                </div>
            )}

            {/* TENANT CONTENT */}

            {properties.length > 0 && (
                <>

                    {/* SUMMARY CARDS */}

                    <div className="tenants-summary">

                        <div className="tenants-summary-card">
                            <div className="tenants-summary-icon total">
                                <Users size={21} />
                            </div>

                            <div>
                                <p>Total Tenants</p>
                                <h2>{summary.total}</h2>
                            </div>
                        </div>

                        <div className="tenants-summary-card">
                            <div className="tenants-summary-icon active">
                                <UserCheck size={21} />
                            </div>

                            <div>
                                <p>Active Tenants</p>
                                <h2>{summary.active}</h2>
                            </div>
                        </div>

                        <div className="tenants-summary-card">
                            <div className="tenants-summary-icon pending">
                                <Clock3 size={21} />
                            </div>

                            <div>
                                <p>Pending Tenants</p>
                                <h2>{summary.pending}</h2>
                            </div>
                        </div>

                        <div className="tenants-summary-card">
                            <div className="tenants-summary-icon inactive">
                                <UserX size={21} />
                            </div>

                            <div>
                                <p>Inactive Tenants</p>
                                <h2>{summary.inactive}</h2>
                            </div>
                        </div>

                    </div>

                    {/* SEARCH AND FILTER */}

                    <div className="tenants-toolbar">

                        <div className="tenants-search">
                            <Search size={19} />

                            <input
                                type="text"
                                placeholder="Search tenant name, email or phone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="tenants-toolbar-actions">

                            <select
                                className="tenants-filter"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">All Statuses</option>
                                <option value="active">Active</option>
                                <option value="pending">Pending</option>
                                <option value="inactive">Inactive</option>
                            </select>

                            <button
                                className="tenants-refresh-button"
                                onClick={refreshTenants}
                                disabled={loadingTenants}
                                title="Refresh tenants"
                            >
                                <RefreshCw
                                    size={18}
                                    className={
                                        loadingTenants ? "loading-spinner" : ""
                                    }
                                />
                            </button>

                        </div>

                    </div>

                    {/* RESULTS */}

                    <div className="tenants-results">
                        <div>
                            <h2>Property Tenants</h2>

                            <p>
                                {filteredTenants.length} tenant
                                {filteredTenants.length !== 1 ? "s" : ""} found
                            </p>
                        </div>
                    </div>

                    {/* ERROR */}

                    {error && (
                        <div className="tenants-error">
                            <AlertCircle size={19} />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* LOADING */}

                    {loadingTenants ? (
                        <div className="tenants-loading">
                            <RefreshCw
                                className="loading-spinner"
                                size={24}
                            />
                            <p>Loading tenants...</p>
                        </div>
                    ) : filteredTenants.length === 0 ? (

                        <div className="tenants-empty-state">
                            <Users size={42} />

                            <h3>
                                {tenants.length === 0
                                    ? "No tenants found"
                                    : "No matching tenants"}
                            </h3>

                            <p>
                                {tenants.length === 0
                                    ? "This property does not have any tenant associations yet."
                                    : "Try changing your search or status filter."}
                            </p>

                            {tenants.length === 0 && (
                                <button
                                    className="tenants-primary-button"
                                    onClick={() =>
                                        navigate("/tenants/invite", {
                                            state: {
                                                propertyId: selectedProperty,
                                            },
                                        })
                                    }
                                >
                                    <UserPlus size={18} />
                                    Invite First Tenant
                                </button>
                            )}
                        </div>

                    ) : (

                        /* TENANT TABLE */

                        <div className="tenants-table-wrapper">
                            <table className="tenants-table">

                                <thead>
                                    <tr>
                                        <th>Tenant</th>
                                        <th>Contact</th>
                                        <th>Association Date</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredTenants.map((tenant) => (
                                        <tr key={tenant.association_id}>

                                            <td>
                                                <div className="tenant-name-cell">
                                                    <div className="tenant-avatar">
                                                        {tenant.full_name
                                                            ?.charAt(0)
                                                            .toUpperCase() || "T"}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {tenant.full_name}
                                                        </strong>

                                                        <span>
                                                            {tenant.email}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="tenant-contact-cell">
                                                    <span>
                                                        <Mail size={14} />
                                                        {tenant.email}
                                                    </span>

                                                    <span>
                                                        <Phone size={14} />
                                                        {tenant.phone || "No phone"}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                {formatDate(tenant.associated_at)}
                                            </td>

                                            <td>
                                                <span
                                                    className={`tenant-status ${tenant.association_status}`}
                                                >
                                                    {tenant.association_status}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    className="tenant-view-button"
                                                    title="View tenant details"
                                                    onClick={() =>
                                                        navigate(
                                                            `/tenants/${tenant.tenant_profile_id}`,
                                                            {
                                                                state: {
                                                                    propertyId: selectedProperty,
                                                                },
                                                            }
                                                        )
                                                    }
                                                >
                                                    <Eye size={17} />
                                                    View
                                                </button>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>
                    )}

                </>
            )}

        </div>
    );
}

export default Tenants;
