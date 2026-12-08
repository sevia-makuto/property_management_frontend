
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Building2,
    Search,
    Plus,
    Home,
    MoreHorizontal,
    SlidersHorizontal,
    Banknote,
    RefreshCw,
    ArrowUpRight,
    Pencil,
    Eye,
} from "lucide-react";

import { sendRequest } from "../../../services/authService";
import "./Units.css";

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: "KES",
        maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
}

function Units() {
    const navigate = useNavigate();

    const [properties, setProperties] = useState([]);
    const [selectedProperty, setSelectedProperty] = useState("");

    // Always keep all units in state.
    const [units, setUnits] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [openMenuId, setOpenMenuId] = useState(null);

    const [propertiesLoading, setPropertiesLoading] = useState(true);
    const [unitsLoading, setUnitsLoading] = useState(false);

    const [error, setError] = useState("");

    // Fetch active properties available to the logged-in user.
    useEffect(() => {
        let cancelled = false;

        async function fetchProperties() {
            try {
                setPropertiesLoading(true);
                setError("");

                const response = await sendRequest(
                    "/properties?status=active"
                );

                if (cancelled) return;

                const propertyList = response.properties || [];

                setProperties(propertyList);

                if (propertyList.length > 0) {
                    setSelectedProperty(propertyList[0].id);
                } else {
                    setSelectedProperty("");
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Unable to retrieve properties."
                    );
                }
            } finally {
                if (!cancelled) {
                    setPropertiesLoading(false);
                }
            }
        }

        fetchProperties();

        return () => {
            cancelled = true;
        };
    }, []);

    // Fetch ALL units whenever the selected property changes.
    // Status filtering is performed on the frontend.
    useEffect(() => {
        if (!selectedProperty) {
            setUnits([]);
            setUnitsLoading(false);
            return;
        }

        let cancelled = false;

        async function fetchUnits() {
            try {
                setUnitsLoading(true);
                setError("");

                const response = await sendRequest(
                    `/properties/${selectedProperty}/units?status=all`
                );

                if (!cancelled) {
                    setUnits(response.units || []);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Unable to retrieve units.");
                    setUnits([]);
                }
            } finally {
                if (!cancelled) {
                    setUnitsLoading(false);
                }
            }
        }

        fetchUnits();

        return () => {
            cancelled = true;
        };
    }, [selectedProperty]);

    // Calculate statistics from ALL units, not filtered units.
    const totalUnits = units.length;

    const activeUnits = units.filter(
        (unit) => unit.status === "active"
    ).length;

    const maintenanceUnits = units.filter(
        (unit) => unit.status === "maintenance"
    ).length;

    const inactiveUnits = units.filter(
        (unit) => unit.status === "inactive"
    ).length;

    const archivedUnits = units.filter(
        (unit) => unit.status === "archived"
    ).length;

    const totalMonthlyRent = units
        .filter((unit) => unit.status === "active")
        .reduce(
            (total, unit) => total + Number(unit.monthly_rent || 0),
            0
        );

    // Apply status filter and search together.
    const filteredUnits = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return units.filter((unit) => {
            const matchesStatus =
                statusFilter === "all" ||
                unit.status === statusFilter;

            const matchesSearch =
                unit.unit_number?.toLowerCase().includes(search) ||
                unit.description?.toLowerCase().includes(search);

            return matchesStatus && matchesSearch;
        });
    }, [units, searchTerm, statusFilter]);

    const selectedPropertyDetails = properties.find(
        (property) => property.id === selectedProperty
    );

    const handleViewDetails = (unitId) => {
        setOpenMenuId(null);
        navigate(`/units/${unitId}`);
    };

    const handleEditUnit = (unitId) => {
        setOpenMenuId(null);
        navigate(`/units/${unitId}/edit`);
    };

    return (
        <div className="units-page">

            {/* Page heading */}
            <section className="units-heading">
                <div>
                    <h2>Units</h2>
                    <p>
                        Manage rental units, monitor their status and track monthly rent.
                    </p>
                </div>

                <button
                    type="button"
                    className="add-unit-button"
                    disabled={!selectedProperty || propertiesLoading}
                    onClick={() =>
                        navigate("/units/add", {
                            state: { propertyId: selectedProperty },
                        })
                    }
                >
                    <Plus size={18} />
                    Add Unit
                </button>
            </section>

            {/* Property selector */}
            <section className="units-property-selector">
                <div className="units-property-selector-label">
                    <Building2 size={20} />

                    <div>
                        <h3>Select Property</h3>
                        <p>
                            Choose the property whose units you want to manage.
                        </p>
                    </div>
                </div>

                <select
                    value={selectedProperty}
                    onChange={(event) => {
                        setSelectedProperty(event.target.value);
                        setOpenMenuId(null);
                    }}
                    disabled={propertiesLoading || properties.length === 0}
                    aria-label="Select property"
                >
                    {properties.length === 0 && (
                        <option value="">
                            No active properties available
                        </option>
                    )}

                    {properties.map((property) => (
                        <option key={property.id} value={property.id}>
                            {property.property_name}
                        </option>
                    ))}
                </select>
            </section>

            {/* Summary statistics */}
            <section className="units-summary">

                <div className="units-summary-card">
                    <div className="units-summary-icon">
                        <Home size={21} />
                    </div>

                    <div>
                        <span>Total Units</span>
                        <h3>{unitsLoading ? "..." : totalUnits}</h3>
                    </div>
                </div>

                <div className="units-summary-card">
                    <div className="units-summary-icon">
                        <Building2 size={21} />
                    </div>

                    <div>
                        <span>Active Units</span>
                        <h3>{unitsLoading ? "..." : activeUnits}</h3>
                    </div>
                </div>

                <div className="units-summary-card">
                    <div className="units-summary-icon">
                        <RefreshCw size={21} />
                    </div>

                    <div>
                        <span>Maintenance</span>
                        <h3>{unitsLoading ? "..." : maintenanceUnits}</h3>
                    </div>
                </div>

                <div className="units-summary-card">
                    <div className="units-summary-icon">
                        <Home size={21} />
                    </div>

                    <div>
                        <span>Inactive Units</span>
                        <h3>{unitsLoading ? "..." : inactiveUnits}</h3>
                    </div>
                </div>

                <div className="units-summary-card">
                    <div className="units-summary-icon">
                        <ArchiveIcon />
                    </div>

                    <div>
                        <span>Archived Units</span>
                        <h3>{unitsLoading ? "..." : archivedUnits}</h3>
                    </div>
                </div>

                <div className="units-summary-card">
                    <div className="units-summary-icon">
                        <Banknote size={21} />
                    </div>

                    <div>
                        <span>Potential Monthly Rent</span>
                        <h3>
                            {unitsLoading
                                ? "..."
                                : formatCurrency(totalMonthlyRent)}
                        </h3>
                    </div>
                </div>

            </section>

            {/* Search and filters */}
            <section className="units-toolbar">
                <div className="units-search">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search unit number or description..."
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                    />
                </div>

                <div className="units-filter">
                    <SlidersHorizontal size={17} />

                    <select
                        value={statusFilter}
                        onChange={(event) => {
                            setStatusFilter(event.target.value);
                            setOpenMenuId(null);
                        }}
                        aria-label="Filter units by status"
                    >
                        <option value="all">All units</option>
                        <option value="active">Active</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="inactive">Inactive</option>
                        <option value="archived">Archived</option>
                    </select>
                </div>
            </section>

            {/* Unit results */}
            <section className="units-results">

                <div className="units-results-heading">
                    <div>
                        <h3>
                            {selectedPropertyDetails
                                ? `${selectedPropertyDetails.property_name} Units`
                                : "Property Units"}
                        </h3>

                        <p>
                            Showing {filteredUnits.length} of {units.length} units
                        </p>
                    </div>
                </div>

                {propertiesLoading ? (
                    <div className="units-empty-state">
                        <Building2 size={35} />
                        <h3>Loading properties...</h3>
                        <p>Please wait while we retrieve your properties.</p>
                    </div>
                ) : properties.length === 0 ? (
                    <div className="units-empty-state">
                        <Building2 size={35} />
                        <h3>No active properties found</h3>
                        <p>Create a property before adding rental units.</p>

                        <button
                            type="button"
                            className="add-unit-button"
                            onClick={() => navigate("/properties/add")}
                        >
                            <Plus size={18} />
                            Add Property
                        </button>
                    </div>
                ) : error ? (
                    <div className="units-empty-state">
                        <Building2 size={35} />
                        <h3>Unable to load units</h3>
                        <p>{error}</p>
                    </div>
                ) : unitsLoading ? (
                    <div className="units-empty-state">
                        <Home size={35} />
                        <h3>Loading units...</h3>
                        <p>Please wait while we retrieve the units.</p>
                    </div>
                ) : filteredUnits.length > 0 ? (
                    <div className="units-grid">
                        {filteredUnits.map((unit) => (
                            <article className="unit-card" key={unit.id}>

                                <div className="unit-card-top">
                                    <div className="unit-card-icon">
                                        <Home size={23} />
                                    </div>

                                    <div className="unit-card-actions">
                                        <span className={`unit-status ${unit.status}`}>
                                            {unit.status}
                                        </span>

                                        <div className="unit-menu-wrapper">
                                            <button
                                                type="button"
                                                className="unit-menu-button"
                                                aria-label={`More options for unit ${unit.unit_number}`}
                                                aria-expanded={openMenuId === unit.id}
                                                onClick={() =>
                                                    setOpenMenuId(
                                                        openMenuId === unit.id
                                                            ? null
                                                            : unit.id
                                                    )
                                                }
                                            >
                                                <MoreHorizontal size={20} />
                                            </button>

                                            {openMenuId === unit.id && (
                                                <div className="unit-menu-dropdown">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleViewDetails(unit.id)
                                                        }
                                                    >
                                                        <Eye size={16} />
                                                        View details
                                                    </button>

                                                    {unit.status !== "archived" && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleEditUnit(unit.id)
                                                            }
                                                        >
                                                            <Pencil size={16} />
                                                            Edit unit
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="unit-card-information">
                                    <h3>{unit.unit_number}</h3>

                                    <p>
                                        {unit.description || "No description provided"}
                                    </p>
                                </div>

                                <div className="unit-card-footer">
                                    <div>
                                        <span>Monthly rent</span>
                                        <strong>
                                            {formatCurrency(unit.monthly_rent)}
                                        </strong>
                                    </div>

                                    <button
                                        type="button"
                                        className="view-unit-button"
                                        onClick={() => handleViewDetails(unit.id)}
                                    >
                                        View details
                                        <ArrowUpRight size={15} />
                                    </button>
                                </div>

                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="units-empty-state">
                        <Home size={35} />

                        <h3>
                            {units.length === 0
                                ? "No units found"
                                : "No matching units"}
                        </h3>

                        <p>
                            {units.length === 0
                                ? "Add your first unit to this property."
                                : "Try changing your search or status filter."}
                        </p>

                        {units.length === 0 && (
                            <button
                                type="button"
                                className="add-unit-button"
                                onClick={() =>
                                    navigate("/units/add", {
                                        state: { propertyId: selectedProperty },
                                    })
                                }
                            >
                                <Plus size={18} />
                                Add Unit
                            </button>
                        )}
                    </div>
                )}

            </section>
        </div>
    );
}

function ArchiveIcon() {
    return <Home size={21} />;
}

export default Units;
