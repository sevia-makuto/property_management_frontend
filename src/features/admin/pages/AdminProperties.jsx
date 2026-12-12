
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Building2,
    Search,
    RefreshCw,
    CheckCircle,
    Archive,
    RotateCcw,
    Eye,
    Plus,
    X,
    MapPin,
    AlertCircle,
} from "lucide-react";

import { getAdminUsers } from "../services/adminUserService";

import {
    getAdminProperties,
    createAdminProperty,
    archiveAdminProperty,
    restoreAdminProperty,
} from "../services/adminPropertyService";

import "./AdminProperties.css";

function getPropertiesFromResponse(response) {
    const data =
        response?.properties ??
        response?.data?.properties ??
        response?.data ??
        response;

    if (!Array.isArray(data)) {
        throw new Error(
            "The server returned an unexpected properties response."
        );
    }

    return data;
}

function getUsersFromResponse(response) {
    const data =
        response?.users ??
        response?.data?.users ??
        response?.data ??
        response;

    if (!Array.isArray(data)) {
        throw new Error(
            "The server returned an unexpected landlords response."
        );
    }

    return data;
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-KE", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function AdminProperties() {
    const navigate = useNavigate();

    const [properties, setProperties] = useState([]);
    const [landlords, setLandlords] = useState([]);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");

    const [loading, setLoading] = useState(true);
    const [updatingPropertyId, setUpdatingPropertyId] = useState(null);

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creating, setCreating] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        property_name: "",
        description: "",
        address: "",
        town: "",
        county: "",
        landlord_id: "",
    });

    async function loadProperties() {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminProperties("all");
            const data = getPropertiesFromResponse(response);

            setProperties(data);
        } catch (err) {
            setError(
                err.message || "Unable to retrieve platform properties."
            );
        } finally {
            setLoading(false);
        }
    }

    async function loadLandlords() {
        try {
            const response = await getAdminUsers({
                role: "landlord",
                status: "active",
            });

            const data = getUsersFromResponse(response);

            setLandlords(
                data.filter((landlord) => landlord.landlord_profile_id)
            );
        } catch (err) {
            setError(
                err.message || "Unable to retrieve active landlords."
            );
        }
    }

    useEffect(() => {
        loadProperties();
        loadLandlords();
    }, []);

    function handleFormChange(event) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    function resetForm() {
        setFormData({
            property_name: "",
            description: "",
            address: "",
            town: "",
            county: "",
            landlord_id: "",
        });
    }

    async function handleCreateProperty(event) {
        event.preventDefault();

        if (!formData.landlord_id) {
            setError("Please select a landlord.");
            return;
        }

        try {
            setCreating(true);
            setError("");
            setSuccess("");

            const response = await createAdminProperty({
                property_name: formData.property_name.trim(),
                description: formData.description.trim(),
                address: formData.address.trim(),
                town: formData.town.trim(),
                county: formData.county.trim(),
                landlord_id: formData.landlord_id,
            });

            setSuccess(
                response?.message || "Property created successfully."
            );

            resetForm();
            setShowCreateForm(false);

            await loadProperties();
        } catch (err) {
            setError(
                err.message || "Unable to create this property."
            );
        } finally {
            setCreating(false);
        }
    }

    async function handlePropertyStatus(property) {
        const isCurrentlyActive = property.is_active;
        const action = isCurrentlyActive ? "archive" : "restore";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} "${property.property_name}"?`
        );

        if (!confirmed) return;

        try {
            setUpdatingPropertyId(property.id);
            setError("");
            setSuccess("");

            const response = isCurrentlyActive
                ? await archiveAdminProperty(property.id)
                : await restoreAdminProperty(property.id);

            setSuccess(
                response?.message ||
                `Property ${action}d successfully.`
            );

            await loadProperties();
        } catch (err) {
            setError(
                err.message ||
                `Unable to ${action} this property.`
            );
        } finally {
            setUpdatingPropertyId(null);
        }
    }

    const filteredProperties = useMemo(() => {
        const searchTerm = search.trim().toLowerCase();

        return properties.filter((property) => {
            const matchesStatus =
                status === "all" ||
                (status === "active" && property.is_active) ||
                (status === "archived" && !property.is_active);

            const searchableText = [
                property.property_name,
                property.address,
                property.town,
                property.county,
                property.landlord_name,
                property.landlord_email,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !searchTerm || searchableText.includes(searchTerm);

            return matchesStatus && matchesSearch;
        });
    }, [properties, search, status]);

    const activeCount = properties.filter(
        (property) => property.is_active
    ).length;

    const archivedCount = properties.filter(
        (property) => !property.is_active
    ).length;

    return (
        <div className="admin-properties-page">

            <div className="admin-properties-header">
                <div>
                    <span className="admin-properties-eyebrow">
                        PLATFORM ADMINISTRATION
                    </span>

                    <h1>Property Oversight</h1>

                    <p>
                        View and manage properties registered across
                        the Manageasy platform.
                    </p>
                </div>

                <div className="admin-properties-header-actions">
                    <button
                        type="button"
                        className="admin-properties-refresh"
                        onClick={loadProperties}
                        disabled={loading}
                    >
                        <RefreshCw
                            size={17}
                            className={
                                loading
                                    ? "admin-properties-spinning"
                                    : ""
                            }
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        className="admin-properties-add"
                        onClick={() => {
                            setError("");
                            setSuccess("");
                            setShowCreateForm((previous) => !previous);
                        }}
                    >
                        {showCreateForm ? (
                            <X size={17} />
                        ) : (
                            <Plus size={17} />
                        )}

                        {showCreateForm ? "Close Form" : "Add Property"}
                    </button>
                </div>
            </div>

            <div className="admin-properties-summary">

                <div className="admin-properties-summary-card">
                    <div className="admin-properties-summary-icon">
                        <Building2 size={21} />
                    </div>

                    <div>
                        <span>Total Properties</span>
                        <strong>{properties.length}</strong>
                    </div>
                </div>

                <div className="admin-properties-summary-card">
                    <div className="admin-properties-summary-icon active">
                        <CheckCircle size={21} />
                    </div>

                    <div>
                        <span>Active Properties</span>
                        <strong>{activeCount}</strong>
                    </div>
                </div>

                <div className="admin-properties-summary-card">
                    <div className="admin-properties-summary-icon archived">
                        <Archive size={21} />
                    </div>

                    <div>
                        <span>Archived Properties</span>
                        <strong>{archivedCount}</strong>
                    </div>
                </div>

            </div>

            {showCreateForm && (
                <section className="admin-properties-create-panel">
                    <div className="admin-properties-panel-heading">
                        <div>
                            <h2>Create a property</h2>
                            <p>
                                Register a property and assign its
                                landlord.
                            </p>
                        </div>
                    </div>

                    {landlords.length === 0 ? (
                        <div className="admin-properties-message error">
                            <AlertCircle size={19} />
                            <span>
                                No active landlords with valid landlord
                                profiles are available.
                            </span>
                        </div>
                    ) : (
                        <form
                            className="admin-properties-create-form"
                            onSubmit={handleCreateProperty}
                        >
                            <div className="admin-properties-form-field">
                                <label htmlFor="property_name">
                                    Property Name *
                                </label>

                                <input
                                    id="property_name"
                                    name="property_name"
                                    type="text"
                                    value={formData.property_name}
                                    onChange={handleFormChange}
                                    placeholder="e.g. Makuto Apartments"
                                    maxLength={150}
                                    required
                                />
                            </div>

                            <div className="admin-properties-form-field">
                                <label htmlFor="landlord_id">
                                    Assign Landlord *
                                </label>

                                <select
                                    id="landlord_id"
                                    name="landlord_id"
                                    value={formData.landlord_id}
                                    onChange={handleFormChange}
                                    required
                                >
                                    <option value="">
                                        Select a landlord
                                    </option>

                                    {landlords.map((landlord) => (
                                        <option
                                            key={landlord.id}
                                            value={landlord.landlord_profile_id}
                                        >
                                            {landlord.full_name} — {landlord.email}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="admin-properties-form-field">
                                <label htmlFor="address">
                                    Address *
                                </label>

                                <input
                                    id="address"
                                    name="address"
                                    type="text"
                                    value={formData.address}
                                    onChange={handleFormChange}
                                    placeholder="Property street or physical address"
                                    maxLength={255}
                                    required
                                />
                            </div>

                            <div className="admin-properties-form-row">
                                <div className="admin-properties-form-field">
                                    <label htmlFor="town">Town *</label>

                                    <input
                                        id="town"
                                        name="town"
                                        type="text"
                                        value={formData.town}
                                        onChange={handleFormChange}
                                        placeholder="Town"
                                        maxLength={100}
                                        required
                                    />
                                </div>

                                <div className="admin-properties-form-field">
                                    <label htmlFor="county">County *</label>

                                    <input
                                        id="county"
                                        name="county"
                                        type="text"
                                        value={formData.county}
                                        onChange={handleFormChange}
                                        placeholder="County"
                                        maxLength={100}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="admin-properties-form-field full">
                                <label htmlFor="description">
                                    Description
                                </label>

                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleFormChange}
                                    placeholder="Briefly describe the property..."
                                    rows={3}
                                    maxLength={2000}
                                />
                            </div>

                            <div className="admin-properties-form-actions">
                                <button
                                    type="button"
                                    className="admin-properties-cancel"
                                    onClick={() => {
                                        setShowCreateForm(false);
                                        resetForm();
                                    }}
                                    disabled={creating}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="admin-properties-submit"
                                    disabled={creating}
                                >
                                    {creating ? (
                                        <>
                                            <RefreshCw
                                                size={16}
                                                className="admin-properties-spinning"
                                            />
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <Plus size={16} />
                                            Create Property
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </section>
            )}

            <section className="admin-properties-panel">

                <div className="admin-properties-panel-heading">
                    <div>
                        <h2>Platform properties</h2>
                        <p>
                            Search properties and manage their status.
                        </p>
                    </div>
                </div>

                <div className="admin-properties-filters">
                    <div className="admin-properties-search">
                        <Search size={18} />

                        <input
                            type="search"
                            placeholder="Search property, landlord or location..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <select
                        value={status}
                        onChange={(event) =>
                            setStatus(event.target.value)
                        }
                        aria-label="Filter properties by status"
                    >
                        <option value="all">All properties</option>
                        <option value="active">Active</option>
                        <option value="archived">Archived</option>
                    </select>
                </div>

                {error && (
                    <div className="admin-properties-message error">
                        <AlertCircle size={19} />
                        <span>{error}</span>
                    </div>
                )}

                {success && (
                    <div className="admin-properties-message success">
                        <CheckCircle size={19} />
                        <span>{success}</span>
                    </div>
                )}

                <div className="admin-properties-table-container">

                    {loading ? (
                        <div className="admin-properties-state">
                            <RefreshCw
                                size={25}
                                className="admin-properties-spinning"
                            />
                            <p>Loading platform properties...</p>
                        </div>
                    ) : filteredProperties.length === 0 ? (
                        <div className="admin-properties-state">
                            <Building2 size={31} />
                            <h3>No properties found</h3>
                            <p>
                                Try changing your search or status filter.
                            </p>
                        </div>
                    ) : (
                        <table className="admin-properties-table">
                            <thead>
                                <tr>
                                    <th>Property</th>
                                    <th>Landlord</th>
                                    <th>Location</th>
                                    <th>Created</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProperties.map((property) => (
                                    <tr key={property.id}>
                                        <td>
                                            <div className="admin-properties-identity">
                                                <div className="admin-properties-avatar">
                                                    <Building2 size={18} />
                                                </div>

                                                <div>
                                                    <strong>
                                                        {property.property_name}
                                                    </strong>

                                                    <span>
                                                        {property.address || "Address not provided"}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="admin-properties-landlord">
                                                <strong>
                                                    {property.landlord_name || "Unknown landlord"}
                                                </strong>

                                                <span>
                                                    {property.landlord_email || "—"}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="admin-properties-location">
                                                <MapPin size={14} />
                                                {[property.town, property.county]
                                                    .filter(Boolean)
                                                    .join(", ") || "—"}
                                            </span>
                                        </td>

                                        <td>
                                            {formatDate(property.created_at)}
                                        </td>

                                        <td>
                                            <span
                                                className={`admin-properties-status ${
                                                    property.is_active
                                                        ? "is-active"
                                                        : "is-archived"
                                                }`}
                                            >
                                                {property.is_active
                                                    ? "Active"
                                                    : "Archived"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="admin-properties-row-actions">
                                                <button
                                                    type="button"
                                                    className="admin-properties-view"
                                                    onClick={() =>
                                                        navigate(
                                                            `/properties/${property.id}`
                                                        )
                                                    }
                                                >
                                                    <Eye size={15} />
                                                    View
                                                </button>

                                                <button
                                                    type="button"
                                                    className={`admin-properties-status-action ${
                                                        property.is_active
                                                            ? "archive"
                                                            : "restore"
                                                    }`}
                                                    onClick={() =>
                                                        handlePropertyStatus(property)
                                                    }
                                                    disabled={
                                                        updatingPropertyId === property.id
                                                    }
                                                >
                                                    {property.is_active ? (
                                                        <Archive size={15} />
                                                    ) : (
                                                        <RotateCcw size={15} />
                                                    )}

                                                    {updatingPropertyId === property.id
                                                        ? "Updating..."
                                                        : property.is_active
                                                            ? "Archive"
                                                            : "Restore"}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                </div>

                <div className="admin-properties-table-footer">
                    Showing {filteredProperties.length} of {properties.length} properties
                </div>

            </section>
        </div>
    );
}

export default AdminProperties;
