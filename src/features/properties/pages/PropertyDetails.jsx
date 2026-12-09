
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
} from "lucide-react";

import { sendRequest } from "../../../services/authService";
import "./PropertyDetails.css";

function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          setError(
            err.message || "Failed to retrieve property details."
          );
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
            {property.description || "No description has been provided for this property."}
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
