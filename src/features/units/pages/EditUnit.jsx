
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeft,
    Save,
    AlertCircle,
    RefreshCw,
    CheckCircle,
} from "lucide-react";

import { sendRequest } from "../../../services/api";
import "./EditUnit.css";

function EditUnit() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        unit_number: "",
        monthly_rent: "",
        description: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function fetchUnit() {
            try {
                setLoading(true);
                setError("");

                const response = await sendRequest(`/units/${id}`);

                if (!response.unit) {
                    throw new Error(
                        "Unit information could not be found."
                    );
                }

                const unit = response.unit;

                if (unit.status === "archived") {
                    throw new Error(
                        "Archived units cannot be edited. Restore the unit first."
                    );
                }

                if (!cancelled) {
                    setFormData({
                        unit_number: unit.unit_number || "",
                        monthly_rent: unit.monthly_rent ?? "",
                        description: unit.description || "",
                    });
                }

            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Failed to load unit information."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        if (id) {
            fetchUnit();
        }

        return () => {
            cancelled = true;
        };
    }, [id]);

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.unit_number.trim()) {
            setError("Please enter a unit number.");
            return;
        }

        if (
            formData.monthly_rent === "" ||
            !Number.isFinite(Number(formData.monthly_rent)) ||
            Number(formData.monthly_rent) <= 0
        ) {
            setError(
                "Please enter a valid monthly rent greater than zero."
            );
            return;
        }

        try {
            setSaving(true);

            const response = await sendRequest(`/units/${id}`, {
                method: "PATCH",
                body: {
                    unit_number: formData.unit_number.trim(),
                    monthly_rent: Number(formData.monthly_rent),
                    description: formData.description.trim(),
                },
            });

            setSuccess(
                response.message || "Unit updated successfully."
            );

            navigate(`/units/${id}`, {
                state: {
                    message: "Unit updated successfully.",
                },
            });

        } catch (err) {
            setError(
                err.message || "Failed to update unit."
            );
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="edit-unit-page">
                <div className="edit-unit-loading">
                    <RefreshCw size={22} />
                    Loading unit information...
                </div>
            </div>
        );
    }

    if (error && !formData.unit_number) {
        return (
            <div className="edit-unit-page">
                <button
                    type="button"
                    className="edit-unit-back"
                    onClick={() => navigate("/units")}
                >
                    <ArrowLeft size={18} />
                    Back to Units
                </button>

                <div className="edit-unit-error">
                    <AlertCircle size={20} />
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="edit-unit-page">

            <div className="edit-unit-header">
                <button
                    type="button"
                    className="edit-unit-back"
                    onClick={() => navigate(`/units/${id}`)}
                >
                    <ArrowLeft size={18} />
                    Back to Unit Details
                </button>

                <div>
                    <h1>Edit Unit</h1>
                    <p>
                        Update the information for this property unit.
                    </p>
                </div>
            </div>

            <div className="edit-unit-card">

                <div className="edit-unit-card-heading">
                    <h2>Unit Information</h2>
                    <p>
                        Update the fields below and save your changes.
                    </p>
                </div>

                {error && (
                    <div className="edit-unit-alert error">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="edit-unit-alert success">
                        <CheckCircle size={18} />
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="edit-unit-field">
                        <label htmlFor="unit_number">
                            Unit Number
                        </label>

                        <input
                            id="unit_number"
                            name="unit_number"
                            type="text"
                            value={formData.unit_number}
                            onChange={handleChange}
                            placeholder="e.g. A101"
                            maxLength={50}
                            required
                            disabled={saving}
                        />
                    </div>

                    <div className="edit-unit-field">
                        <label htmlFor="monthly_rent">
                            Monthly Rent (KES)
                        </label>

                        <input
                            id="monthly_rent"
                            name="monthly_rent"
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={formData.monthly_rent}
                            onChange={handleChange}
                            placeholder="e.g. 9000"
                            required
                            disabled={saving}
                        />
                    </div>

                    <div className="edit-unit-field">
                        <label htmlFor="description">
                            Description
                        </label>

                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe this unit..."
                            rows={5}
                            maxLength={2000}
                            disabled={saving}
                        />
                    </div>

                    <div className="edit-unit-actions">

                        <button
                            type="button"
                            className="edit-unit-cancel"
                            onClick={() => navigate(`/units/${id}`)}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="edit-unit-save"
                            disabled={saving}
                        >
                            <Save size={17} />

                            {saving
                                ? "Saving..."
                                : "Save Changes"}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
}

export default EditUnit;
