
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Building2,
  MapPin,
  CalendarDays,
  Clock,
  User,
  Mail,
  FileText,
  AlertCircle,
  RefreshCw,
  Edit,
  Save,
  X,
  CheckCircle,
  Archive,
  RotateCcw,
} from "lucide-react";

import { sendRequest } from "../../../services/api";
import "./PropertyDetails.css";

function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [propertyActionLoading, setPropertyActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const [formData, setFormData] = useState({
    property_name: "",
    address: "",
    town: "",
    county: "",
    description: "",
  });

  useEffect(() => {
    let cancelled = false;

    async function fetchProperty() {
      try {
        setLoading(true);
        setError("");

        const response = await sendRequest(`/properties/${id}`);

        if (!cancelled) {
          setProperty(response.property);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to retrieve property details.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (id) {
      fetchProperty();
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  function openEditForm() {
    setFormData({
      property_name: property.property_name || "",
      address: property.address || "",
      town: property.town || "",
      county: property.county || "",
      description: property.description || "",
    });

    setEditError("");
    setSuccessMessage("");
    setEditing(true);
  }

  function closeEditForm() {
    setEditing(false);
    setEditError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleUpdateProperty(event) {
    event.preventDefault();

    setEditError("");
    setSuccessMessage("");

    if (!formData.property_name.trim()) {
      setEditError("Property name is required.");
      return;
    }

    try {
      setSaving(true);

      const response = await sendRequest(`/properties/${id}`, {
        method: "PATCH",
        body: {
          property_name: formData.property_name.trim(),
          address: formData.address.trim(),
          town: formData.town.trim(),
          county: formData.county.trim(),
          description: formData.description.trim(),
        },
      });

      setProperty(response.property);
      setEditing(false);
      setSuccessMessage("Property updated successfully.");

    } catch (err) {
      setEditError(err.message || "Failed to update property.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePropertyStatusChange() {
    const isCurrentlyActive = property.is_active;

    const action = isCurrentlyActive ? "archive" : "restore";

    const confirmationMessage = isCurrentlyActive
      ? `Are you sure you want to archive "${property.property_name}"?`
      : `Are you sure you want to restore "${property.property_name}"?`;

    if (!window.confirm(confirmationMessage)) {
      return;
    }

    try {
      setPropertyActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      const response = await sendRequest(
        `/properties/${id}/${action}`,
        {
          method: "PATCH",
        }
      );

      setProperty((previous) => ({
        ...previous,
        ...response.property,
      }));

      setSuccessMessage(response.message);

    } catch (err) {
      setActionError(
        err.message ||
        `Failed to ${action} property.`
      );
    } finally {
      setPropertyActionLoading(false);
    }
  }

  function formatDate(date) {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-KE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <div className="property-details-state">
        <RefreshCw size={28} className="property-details-spinner" />
        <p>Loading property details...</p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="property-details-state">
        <AlertCircle size={36} />
        <h2>Unable to load property</h2>
        <p>{error || "Property not found."}</p>

        <button
          className="property-details-back"
          onClick={() => navigate("/properties")}
        >
          <ArrowLeft size={18} />
          Back to Properties
        </button>
      </div>
    );
  }

  return (
    <div className="property-details-page">

      <div className="property-details-header">
        <button
          className="property-details-back"
          onClick={() => navigate("/properties")}
        >
          <ArrowLeft size={18} />
          Back to Properties
        </button>

        <span
          className={`property-status ${
            property.is_active ? "active" : "archived"
          }`}
        >
          {property.is_active ? "Active Property" : "Archived Property"}
        </span>
      </div>

      {successMessage && (
        <div
          role="status"
          style={{
            padding: "12px 16px",
            marginBottom: "20px",
            borderRadius: "8px",
            background: "#dcfce7",
            color: "#166534",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <CheckCircle size={20} />
          {successMessage}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          style={{
            padding: "12px 16px",
            marginBottom: "20px",
            borderRadius: "8px",
            background: "#fee2e2",
            color: "#991b1b",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <AlertCircle size={20} />
          {actionError}
        </div>
      )}

      <div className="property-details-title">
        <div className="property-details-icon">
          <Building2 size={32} />
        </div>

        <div>
          <h1>{property.property_name}</h1>

          <p>
            <MapPin size={16} />
            {[property.address, property.town, property.county]
              .filter(Boolean)
              .join(", ") || "Location not provided"}
          </p>
        </div>
      </div>

      {!editing && (
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "24px",
            flexWrap: "wrap",
          }}
        >
          {property.is_active && (
            <>
              <button
                type="button"
                onClick={openEditForm}
                disabled={propertyActionLoading}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "11px 18px",
                  border: "none",
                  borderRadius: "8px",
                  background: "#2563eb",
                  color: "#ffffff",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                <Edit size={18} />
                Edit Property
              </button>

              <button
                type="button"
                onClick={handlePropertyStatusChange}
                disabled={propertyActionLoading}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "11px 18px",
                  border: "none",
                  borderRadius: "8px",
                  background: "#dc2626",
                  color: "#ffffff",
                  fontWeight: "600",
                  cursor: propertyActionLoading ? "not-allowed" : "pointer",
                  opacity: propertyActionLoading ? 0.7 : 1,
                }}
              >
                <Archive size={18} />
                {propertyActionLoading ? "Archiving..." : "Archive Property"}
              </button>
            </>
          )}

          {!property.is_active && (
            <button
              type="button"
              onClick={handlePropertyStatusChange}
              disabled={propertyActionLoading}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "11px 18px",
                border: "none",
                borderRadius: "8px",
                background: "#16a34a",
                color: "#ffffff",
                fontWeight: "600",
                cursor: propertyActionLoading ? "not-allowed" : "pointer",
                opacity: propertyActionLoading ? 0.7 : 1,
              }}
            >
              <RotateCcw size={18} />
              {propertyActionLoading ? "Restoring..." : "Restore Property"}
            </button>
          )}
        </div>
      )}

      {editing && (
        <section
          className="property-details-card"
          style={{ marginBottom: "24px" }}
        >
          <div className="property-card-heading">
            <Edit size={20} />
            <h2>Edit Property Information</h2>
          </div>

          {editError && (
            <div
              role="alert"
              style={{
                padding: "12px",
                marginBottom: "16px",
                background: "#fee2e2",
                color: "#991b1b",
                borderRadius: "8px",
              }}
            >
              {editError}
            </div>
          )}

          <form onSubmit={handleUpdateProperty}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "18px",
              }}
            >
              <label className="property-edit-field">
                Property Name
                <input
                  type="text"
                  name="property_name"
                  value={formData.property_name}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="property-edit-field">
                Address
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                />
              </label>

              <label className="property-edit-field">
                Town
                <input
                  type="text"
                  name="town"
                  value={formData.town}
                  onChange={handleChange}
                />
              </label>

              <label className="property-edit-field">
                County
                <input
                  type="text"
                  name="county"
                  value={formData.county}
                  onChange={handleChange}
                />
              </label>
            </div>

            <label
              className="property-edit-field"
              style={{
                display: "block",
                marginTop: "18px",
              }}
            >
              Description

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
              />
            </label>

            <div
              style={{
                display: "flex",
                gap: "12px",
                marginTop: "22px",
                flexWrap: "wrap",
              }}
            >
              <button
                type="submit"
                disabled={saving}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "11px 18px",
                  border: "none",
                  borderRadius: "8px",
                  background: "#2563eb",
                  color: "#ffffff",
                  cursor: saving ? "not-allowed" : "pointer",
                  opacity: saving ? 0.7 : 1,
                }}
              >
                <Save size={18} />
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={closeEditForm}
                disabled={saving}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "11px 18px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  background: "#ffffff",
                  cursor: "pointer",
                }}
              >
                <X size={18} />
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="property-details-grid">

        <section className="property-details-card">
          <div className="property-card-heading">
            <Building2 size={20} />
            <h2>Property Information</h2>
          </div>

          <div className="property-info-list">
            <div className="property-info-item">
              <span>Property Name</span>
              <strong>{property.property_name || "Not provided"}</strong>
            </div>

            <div className="property-info-item">
              <span>Address</span>
              <strong>{property.address || "Not provided"}</strong>
            </div>

            <div className="property-info-item">
              <span>Town</span>
              <strong>{property.town || "Not provided"}</strong>
            </div>

            <div className="property-info-item">
              <span>County</span>
              <strong>{property.county || "Not provided"}</strong>
            </div>

            <div className="property-info-item">
              <span>Status</span>
              <strong>
                {property.is_active ? "Active" : "Archived"}
              </strong>
            </div>
          </div>
        </section>

        <section className="property-details-card">
          <div className="property-card-heading">
            <FileText size={20} />
            <h2>Description</h2>
          </div>

          <p className="property-description">
            {property.description ||
              "No description has been provided for this property."}
          </p>
        </section>

        <section className="property-details-card">
          <div className="property-card-heading">
            <CalendarDays size={20} />
            <h2>Property Timeline</h2>
          </div>

          <div className="property-info-list">
            <div className="property-info-item">
              <span>
                <CalendarDays size={15} />
                Date Created
              </span>
              <strong>{formatDate(property.created_at)}</strong>
            </div>

            <div className="property-info-item">
              <span>
                <Clock size={15} />
                Last Updated
              </span>
              <strong>{formatDate(property.updated_at)}</strong>
            </div>
          </div>
        </section>

        {property.landlord_name && (
          <section className="property-details-card">
            <div className="property-card-heading">
              <User size={20} />
              <h2>Landlord Information</h2>
            </div>

            <div className="property-info-list">
              <div className="property-info-item">
                <span>Landlord Name</span>
                <strong>{property.landlord_name}</strong>
              </div>

              {property.landlord_email && (
                <div className="property-info-item">
                  <span>
                    <Mail size={15} />
                    Email
                  </span>
                  <strong>{property.landlord_email}</strong>
                </div>
              )}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}

export default PropertyDetails;
