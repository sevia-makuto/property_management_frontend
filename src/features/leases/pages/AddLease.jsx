
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    FileText,
    RefreshCw,
    Save,
} from "lucide-react";

import { sendRequest } from "../../../services/authService";
import "./AddLease.css";

function AddLease() {
    const navigate = useNavigate();

    const [properties, setProperties] = useState([]);
    const [units, setUnits] = useState([]);
    const [tenants, setTenants] = useState([]);

    const [propertyId, setPropertyId] = useState("");
    const [unitId, setUnitId] = useState("");
    const [tenantId, setTenantId] = useState("");

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [monthlyRent, setMonthlyRent] = useState("");
    const [depositAmount, setDepositAmount] = useState("0");

    const [loadingProperties, setLoadingProperties] = useState(true);
    const [loadingPropertyData, setLoadingPropertyData] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load active properties when the page opens.
    useEffect(() => {
        async function loadProperties() {
            try {
                setLoadingProperties(true);
                const data = await sendRequest("/properties?status=active");

                const propertyList = data.properties || [];
                setProperties(propertyList);

                if (propertyList.length > 0) {
                    setPropertyId(propertyList[0].id);
                }
            } catch (err) {
                setError(err.message || "Unable to load properties.");
            } finally {
                setLoadingProperties(false);
            }
        }

        loadProperties();
    }, []);

    // Load units and tenants whenever the selected property changes.
    useEffect(() => {
        if (!propertyId) {
            setUnits([]);
            setTenants([]);
            setUnitId("");
            setTenantId("");
            setMonthlyRent("");
            return;
        }

        async function loadPropertyData() {
            try {
                setLoadingPropertyData(true);
                setError("");

                setUnits([]);
                setTenants([]);
                setUnitId("");
                setTenantId("");
                setMonthlyRent("");

                const [unitData, tenantData] = await Promise.all([
                    sendRequest(`/properties/${propertyId}/units?status=all`),
                    sendRequest(`/properties/${propertyId}/tenants`),
                ]);

                // Only active units can receive a new lease.
                const activeUnits = (unitData.units || []).filter(
                    (unit) => unit.status === "active"
                );

                // Only tenants with active property associations are eligible.
                const eligibleTenants = (tenantData.tenants || []).filter(
                    (tenant) => tenant.association_status === "active"
                );

                setUnits(activeUnits);
                setTenants(eligibleTenants);
            } catch (err) {
                setError(err.message || "Unable to load units and tenants.");
            } finally {
                setLoadingPropertyData(false);
            }
        }

        loadPropertyData();
    }, [propertyId]);

    function handleUnitChange(value) {
        setUnitId(value);

        const selectedUnit = units.find((unit) => unit.id === value);

        // Use the unit's rent as the initial lease rent.
        // The landlord can still change it before submitting.
        setMonthlyRent(
            selectedUnit ? String(selectedUnit.monthly_rent) : ""
        );
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!propertyId) {
            setError("Please select a property.");
            return;
        }

        if (!unitId) {
            setError("Please select a unit.");
            return;
        }

        if (!tenantId) {
            setError("Please select a tenant.");
            return;
        }

        if (!startDate) {
            setError("Please select the lease start date.");
            return;
        }

        if (endDate && endDate <= startDate) {
            setError("The lease end date must be later than the start date.");
            return;
        }

        const rent = Number(monthlyRent);
        const deposit = Number(depositAmount);

        if (!Number.isFinite(rent) || rent <= 0) {
            setError("Monthly rent must be greater than zero.");
            return;
        }

        if (!Number.isFinite(deposit) || deposit < 0) {
            setError("Deposit cannot be negative.");
            return;
        }

        const leaseData = {
            tenant_id: tenantId,
            unit_id: unitId,
            start_date: startDate,
            monthly_rent: rent,
            deposit_amount: deposit,
        };

        // The backend allows end_date to be omitted.
        if (endDate) {
            leaseData.end_date = endDate;
        }

        try {
            setSubmitting(true);

            await sendRequest("/leases", {
                method: "POST",
                body: JSON.stringify(leaseData),
            });

            setSuccess("Lease created successfully.");

            navigate("/leases", {
                state: {
                    message: "Lease created successfully.",
                },
            });
        } catch (err) {
            setError(err.message || "Unable to create the lease.");
        } finally {
            setSubmitting(false);
        }
    }

    const selectedProperty = properties.find(
        (property) => property.id === propertyId
    );

    return (
        <div className="add-lease-page">
            <div className="add-lease-header">
                <button
                    type="button"
                    className="add-lease-back"
                    onClick={() => navigate("/leases")}
                >
                    <ArrowLeft size={18} />
                    Back to Leases
                </button>

                <div className="add-lease-heading">
                    <div className="add-lease-heading-icon">
                        <FileText size={25} />
                    </div>

                    <div>
                        <h1>Create New Lease</h1>
                        <p>
                            Assign a tenant to a unit and define the lease
                            agreement.
                        </p>
                    </div>
                </div>
            </div>

            <form className="add-lease-form" onSubmit={handleSubmit}>
                {error && (
                    <div className="add-lease-alert add-lease-error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="add-lease-alert add-lease-success">
                        {success}
                    </div>
                )}

                <section className="add-lease-section">
                    <div className="add-lease-section-heading">
                        <h2>Property and tenant</h2>
                        <p>Select the property, unit and eligible tenant.</p>
                    </div>

                    <div className="add-lease-field">
                        <label htmlFor="lease-property">Property</label>

                        <select
                            id="lease-property"
                            value={propertyId}
                            onChange={(event) => setPropertyId(event.target.value)}
                            disabled={loadingProperties || properties.length === 0}
                            required
                        >
                            <option value="">
                                {loadingProperties
                                    ? "Loading properties..."
                                    : "Select a property"}
                            </option>

                            {properties.map((property) => (
                                <option key={property.id} value={property.id}>
                                    {property.property_name}
                                </option>
                            ))}
                        </select>

                        {selectedProperty && (
                            <small>
                                {selectedProperty.town || selectedProperty.address || ""}
                            </small>
                        )}
                    </div>

                    <div className="add-lease-field">
                        <label htmlFor="lease-unit">Unit</label>

                        <select
                            id="lease-unit"
                            value={unitId}
                            onChange={(event) => handleUnitChange(event.target.value)}
                            disabled={!propertyId || loadingPropertyData}
                            required
                        >
                            <option value="">
                                {loadingPropertyData
                                    ? "Loading units..."
                                    : "Select an active unit"}
                            </option>

                            {units.map((unit) => (
                                <option key={unit.id} value={unit.id}>
                                    {unit.unit_number} — KES{" "}
                                    {Number(unit.monthly_rent).toLocaleString("en-KE")}
                                </option>
                            ))}
                        </select>

                        {!loadingPropertyData && propertyId && units.length === 0 && (
                            <small className="add-lease-hint">
                                No active units are available for this property.
                            </small>
                        )}
                    </div>

                    <div className="add-lease-field">
                        <label htmlFor="lease-tenant">Tenant</label>

                        <select
                            id="lease-tenant"
                            value={tenantId}
                            onChange={(event) => setTenantId(event.target.value)}
                            disabled={!propertyId || loadingPropertyData}
                            required
                        >
                            <option value="">
                                {loadingPropertyData
                                    ? "Loading tenants..."
                                    : "Select an eligible tenant"}
                            </option>

                            {tenants.map((tenant) => (
                                <option
                                    key={tenant.tenant_profile_id}
                                    value={tenant.tenant_profile_id}
                                >
                                    {tenant.full_name} — {tenant.email}
                                </option>
                            ))}
                        </select>

                        {!loadingPropertyData && propertyId && tenants.length === 0 && (
                            <small className="add-lease-hint">
                                No tenants with an active association were found
                                for this property.
                            </small>
                        )}
                    </div>
                </section>

                <section className="add-lease-section">
                    <div className="add-lease-section-heading">
                        <h2>Lease period</h2>
                        <p>Set when the lease begins and, optionally, ends.</p>
                    </div>

                    <div className="add-lease-grid">
                        <div className="add-lease-field">
                            <label htmlFor="lease-start-date">Start date</label>
                            <input
                                id="lease-start-date"
                                type="date"
                                value={startDate}
                                onChange={(event) => setStartDate(event.target.value)}
                                required
                            />
                        </div>

                        <div className="add-lease-field">
                            <label htmlFor="lease-end-date">
                                End date <span>(optional)</span>
                            </label>
                            <input
                                id="lease-end-date"
                                type="date"
                                min={startDate || undefined}
                                value={endDate}
                                onChange={(event) => setEndDate(event.target.value)}
                            />
                        </div>
                    </div>
                </section>

                <section className="add-lease-section">
                    <div className="add-lease-section-heading">
                        <h2>Financial details</h2>
                        <p>Enter the agreed rent and security deposit.</p>
                    </div>

                    <div className="add-lease-grid">
                        <div className="add-lease-field">
                            <label htmlFor="lease-monthly-rent">
                                Monthly rent (KES)
                            </label>
                            <input
                                id="lease-monthly-rent"
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={monthlyRent}
                                onChange={(event) => setMonthlyRent(event.target.value)}
                                placeholder="e.g. 9000"
                                required
                            />
                        </div>

                        <div className="add-lease-field">
                            <label htmlFor="lease-deposit">
                                Deposit amount (KES)
                            </label>
                            <input
                                id="lease-deposit"
                                type="number"
                                min="0"
                                step="0.01"
                                value={depositAmount}
                                onChange={(event) => setDepositAmount(event.target.value)}
                                placeholder="e.g. 9000"
                            />
                        </div>
                    </div>
                </section>

                <div className="add-lease-footer">
                    <button
                        type="button"
                        className="add-lease-cancel"
                        onClick={() => navigate("/leases")}
                        disabled={submitting}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="add-lease-submit"
                        disabled={
                            submitting ||
                            loadingProperties ||
                            loadingPropertyData ||
                            properties.length === 0
                        }
                    >
                        {submitting ? (
                            <>
                                <RefreshCw size={17} className="add-lease-spinner" />
                                Creating Lease...
                            </>
                        ) : (
                            <>
                                <Save size={17} />
                                Create Lease
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default AddLease;
