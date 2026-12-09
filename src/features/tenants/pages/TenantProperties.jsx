
import { useEffect, useState } from "react";
import {
  Building2,
  MapPin,
  User,
  Mail,
  Phone,
  Users,
  RefreshCw,
  Home,
  AlertCircle,
} from "lucide-react";

import { sendRequest } from "../../../services/api";
import "./TenantProperties.css";

function TenantProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProperties();
  }, []);

  async function fetchProperties() {
    try {
      setLoading(true);
      setError("");

      const response = await sendRequest("/tenant/me/dashboard");

      setProperties(response.properties || []);
    } catch (err) {
      setError(err.message || "Unable to load your properties.");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="tenant-properties-loading">
        <RefreshCw className="loading-icon" size={24} />
        <p>Loading your properties...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tenant-properties-error">
        <AlertCircle size={24} />
        <p>{error}</p>
        <button onClick={fetchProperties}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="tenant-properties-page">
      <section className="tenant-properties-header">
        <div>
          <h1>My Properties</h1>
          <p>
            View the properties you are associated with,
            including landlord and property manager contacts.
          </p>
        </div>

        <div className="tenant-properties-count">
          <Building2 size={20} />
          <span>{properties.length} Properties</span>
        </div>
      </section>

      {properties.length === 0 ? (
        <div className="tenant-properties-empty">
          <Home size={42} />
          <h2>No Properties Found</h2>
          <p>
            You are not currently associated with any active properties.
          </p>
        </div>
      ) : (
        <div className="tenant-properties-list">
          {properties.map((property) => (
            <article
              className="tenant-property-card"
              key={property.property_id}
            >
              <div className="tenant-property-card-header">
                <div className="tenant-property-icon">
                  <Building2 size={25} />
                </div>

                <div className="tenant-property-heading">
                  <h2>{property.property_name}</h2>

                  <span
                    className={`tenant-association-status ${
                      property.association_status
                    }`}
                  >
                    {property.association_status}
                  </span>
                </div>
              </div>

              <div className="tenant-property-location">
                <MapPin size={17} />
                <span>
                  {[property.address, property.town, property.county]
                    .filter(Boolean)
                    .join(", ") || "Location not provided"}
                </span>
              </div>

              {property.description && (
                <p className="tenant-property-description">
                  {property.description}
                </p>
              )}

              <div className="tenant-property-contact-sections">
                <section className="tenant-contact-section">
                  <div className="tenant-contact-heading">
                    <User size={19} />
                    <h3>Landlord Details</h3>
                  </div>

                  {property.landlord ? (
                    <div className="tenant-contact-details">
                      <p>
                        <strong>{property.landlord.full_name}</strong>
                      </p>

                      {property.landlord.email && (
                        <p>
                          <Mail size={15} />
                          <span>{property.landlord.email}</span>
                        </p>
                      )}

                      {property.landlord.phone && (
                        <p>
                          <Phone size={15} />
                          <span>{property.landlord.phone}</span>
                        </p>
                      )}

                      {property.landlord.address && (
                        <p>
                          <MapPin size={15} />
                          <span>{property.landlord.address}</span>
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="tenant-no-contact">
                      Landlord details are unavailable.
                    </p>
                  )}
                </section>

                <section className="tenant-contact-section">
                  <div className="tenant-contact-heading">
                    <Users size={19} />
                    <h3>Property Managers</h3>
                  </div>

                  {property.managers?.length > 0 ? (
                    <div className="tenant-managers-list">
                      {property.managers.map((manager) => (
                        <div
                          className="tenant-manager-item"
                          key={manager.user_id}
                        >
                          <strong>{manager.full_name}</strong>

                          {manager.email && (
                            <p>
                              <Mail size={15} />
                              <span>{manager.email}</span>
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="tenant-no-contact">
                      No property manager currently assigned.
                    </p>
                  )}
                </section>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default TenantProperties;
