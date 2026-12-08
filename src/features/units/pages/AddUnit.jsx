
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Building2,
    Home,
    Banknote,
    FileText,
    Save,
} from "lucide-react";

import { sendRequest } from "../../../services/authService";
import "./AddUnit.css";

function AddUnit() {
    const navigate = useNavigate();
    const location = useLocation();

    const initialPropertyId = location.state?.propertyId || "";

    const [properties, setProperties] = useState([]);
    const [propertyId, setPropertyId] = useState(initialPropertyId);

    const [unitNumber, setUnitNumber] = useState("");
    const [monthlyRent, setMonthlyRent] = useState("");
    const [description, setDescription] = useState("");

    const [loadingProperties, setLoadingProperties] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchProperties() {
            try {
                const response = await sendRequest(
                    "/properties?status=active"
                );

                const propertyList = response.properties || [];

                setProperties(propertyList);

                if (
                    initialPropertyId &&
                    propertyList.some(
                        (property) => property.id === initialPropertyId
                    )
                ) {
                    setPropertyId(initialPropertyId);
                } else if (propertyList.length > 0) {
                    setPropertyId(propertyList[0].id);
                }
            } catch (err) {
                setError(err.message || "Unable to load properties.");
            } finally {
                setLoadingProperties(false);
            }
        }

        fetchProperties();
    }, [initialPropertyId]);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!propertyId) {
            setError("Please select a property.");
            return;
        }

        if (!unitNumber.trim()) {
            setError("Please enter a unit number.");
            return;
        }

        if (!monthlyRent || Number(monthlyRent) <= 0) {
            setError("Please enter a valid monthly rent.");
            return;
        }

        try {
            setSubmitting(true);

            await sendRequest(
                `/properties/${propertyId}/units`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        unit_number: unitNumber.trim(),
                        monthly_rent: Number(monthlyRent),
                        description: description.trim(),
                    }),
                }
            );

            navigate("/units", {
                state: { propertyId },
            });
        } catch (err) {
            setError(err.message || "Unable to create unit.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="add-unit-page">

            <div className="add-unit-heading">
                <button
                    type="button"
                    className="back-button"
                    onClick={() => navigate("/units")}
                >
                    <ArrowLeft size={18} />
                    Back to Units
                </button>

                <h2>Add New Unit</h2>
                <p>
                    Add a rental unit to one of your existing properties.
                </p>
            </div>

            <form
                className="add-unit-form"
                onSubmit={handleSubmit}
            >
                <div className="add-unit-form-heading">
                    <div className="add-unit-heading-icon">
                        <Home size={24} />
                    </div>

                    <div>
                        <h3>Unit Information</h3>
                        <p>Enter the details of your new rental unit.</p>
                    </div>
                </div>

                {error && (
                    <div className="add-unit-error">
                        {error}
                    </div>
                )}

                <div className="add-unit-field">
                    <label htmlFor="property">
                        <Building2 size={17} />
                        Select Property
                    </label>

                    <select
                        id="property"
                        value={propertyId}
                        onChange={(event) =>
                            setPropertyId(event.target.value)
                        }
                        disabled={loadingProperties || properties.length === 0}
                        required
                    >
                        <option value="">
                            {loadingProperties
                                ? "Loading properties..."
                                : "Select a property"}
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
                </div>

                <div className="add-unit-field">
                    <label htmlFor="unitNumber">
                        <Home size={17} />
                        Unit Number
                    </label>

                    <input
                        id="unitNumber"
                        type="text"
                        placeholder="e.g. A01, B12, M01"
                        value={unitNumber}
                        onChange={(event) =>
                            setUnitNumber(event.target.value)
                        }
                        maxLength={50}
                        required
                    />
                </div>

                <div className="add-unit-field">
                    <label htmlFor="monthlyRent">
                        <Banknote size={17} />
                        Monthly Rent (KES)
                    </label>

                    <input
                        id="monthlyRent"
                        type="number"
                        placeholder="e.g. 9000"
                        value={monthlyRent}
                        onChange={(event) =>
                            setMonthlyRent(event.target.value)
                        }
                        min="0.01"
                        step="0.01"
                        required
                    />
                </div>

                <div className="add-unit-field">
                    <label htmlFor="description">
                        <FileText size={17} />
                        Description
                        <span className="optional-label">Optional</span>
                    </label>

                    <textarea
                        id="description"
                        placeholder="Describe the unit, its features or location..."
                        value={description}
                        onChange={(event) =>
                            setDescription(event.target.value)
                        }
                        rows={4}
                        maxLength={2000}
                    />
                </div>

                {!loadingProperties && properties.length === 0 && (
                    <p className="add-unit-error">
                        You need an active property before creating a unit.
                    </p>
                )}

                <div className="add-unit-actions">
                    <button
                        type="button"
                        className="cancel-unit-button"
                        onClick={() => navigate("/units")}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="save-unit-button"
                        disabled={
                            submitting ||
                            loadingProperties ||
                            properties.length === 0
                        }
                    >
                        <Save size={18} />
                        {submitting ? "Saving..." : "Save Unit"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default AddUnit;
