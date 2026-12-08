
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Building2,
  Search,
  Plus,
  MapPin,
  Home,
  Users,
  ArrowUpRight,
  MoreHorizontal,
  SlidersHorizontal,
} from "lucide-react";

import { sendRequest } from "../../../services/authService";
import "./Properties.css";

function Properties() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all properties belonging to the logged-in user.
  useEffect(() => {
    let cancelled = false;

    async function fetchProperties() {
      try {
        setLoading(true);
        setError("");

        const response = await sendRequest("/properties?status=all");

        if (!cancelled) {
          setProperties(response.properties || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to retrieve properties.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProperties();

    return () => {
      cancelled = true;
    };
  }, []);

  // Search and filter the properties returned by the backend.
  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch = [
        property.property_name,
        property.address,
        property.town,
        property.county,
      ].some((value) => value?.toLowerCase().includes(search));

      const propertyStatus = property.is_active ? "Active" : "Archived";

      const matchesStatus =
        statusFilter === "All" || propertyStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [properties, searchTerm, statusFilter]);

  // Summary statistics calculated from real backend records.
  const activeProperties = properties.filter(
    (property) => property.is_active
  ).length;

  const archivedProperties = properties.length - activeProperties;

  // The current listing endpoint does not return unit or rent information.
  const totalUnits = null;
  const occupiedUnits = null;

  const occupancyRate =
    totalUnits !== null && totalUnits > 0
      ? `${((occupiedUnits / totalUnits) * 100).toFixed(1)}%`
      : "—";

  function getPropertyLocation(property) {
    return [
      property.address,
      property.town,
      property.county,
    ]
      .filter(Boolean)
      .join(", ") || "Location not provided";
  }

  function getPropertyStatus(property) {
    return property.is_active ? "Active" : "Archived";
  }

  return (
    <div className="properties-page">
      {/* Page introduction */}
      <section className="properties-heading">
        <div>
          <h2>Properties</h2>
          <p>
            Manage your properties, monitor occupancy and track rental
            performance.
          </p>
        </div>

        <button
          className="add-property-button"
          type="button"
          onClick={() => navigate("/properties/add")}
        >
          <Plus size={18} />
          Add Property
        </button>
      </section>

      {/* Summary statistics */}
      <section className="property-summary">
        <div className="property-summary-card">
          <div className="property-summary-icon">
            <Building2 size={21} />
          </div>

          <div>
            <span>Active Properties</span>
            <h3>{loading ? "..." : activeProperties}</h3>
          </div>
        </div>

        <div className="property-summary-card">
          <div className="property-summary-icon">
            <Home size={21} />
          </div>

          <div>
            <span>Total Units</span>
            <h3>{loading ? "..." : "—"}</h3>
          </div>
        </div>

        <div className="property-summary-card">
          <div className="property-summary-icon">
            <Users size={21} />
          </div>

          <div>
            <span>Occupied Units</span>
            <h3>{loading ? "..." : "—"}</h3>
          </div>
        </div>

        <div className="property-summary-card">
          <div className="property-summary-icon">
            <ArrowUpRight size={21} />
          </div>

          <div>
            <span>Archived Properties</span>
            <h3>{loading ? "..." : archivedProperties}</h3>
          </div>
        </div>
      </section>

      {/* Search and filters */}
      <section className="properties-toolbar">
        <div className="properties-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search properties or locations..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="properties-filter">
          <SlidersHorizontal size={17} />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter properties by status"
          >
            <option value="All">All properties</option>
            <option value="Active">Active</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
      </section>

      {/* Property results */}
      <section className="properties-results">
        <div className="properties-results-heading">
          <div>
            <h3>Your Properties</h3>
            <p>
              Showing {filteredProperties.length} of {properties.length}{" "}
              properties
            </p>
          </div>
        </div>

        {loading ? (
          <div className="properties-empty-state">
            <Building2 size={35} />
            <h3>Loading properties...</h3>
            <p>Please wait while we retrieve your properties.</p>
          </div>
        ) : error ? (
          <div className="properties-empty-state">
            <Building2 size={35} />
            <h3>Unable to load properties</h3>
            <p>{error}</p>
          </div>
        ) : filteredProperties.length > 0 ? (
          <div className="properties-grid">
            {filteredProperties.map((property) => {
              const status = getPropertyStatus(property);

              return (
                <article className="property-card" key={property.id}>
                  <div className="property-card-top">
                    <div className="property-card-icon">
                      <Building2 size={24} />
                    </div>

                    <div className="property-card-actions">
                      <span
                        className={`property-status ${status.toLowerCase()}`}
                      >
                        {status}
                      </span>

                      <button
                        className="property-menu-button"
                        type="button"
                        aria-label={`More options for ${property.property_name}`}
                      >
                        <MoreHorizontal size={20} />
                      </button>
                    </div>
                  </div>

                  <div className="property-card-information">
                    <h3>{property.property_name}</h3>

                    <p className="property-location">
                      <MapPin size={14} />
                      {getPropertyLocation(property)}
                    </p>

                    <span className="property-type">Property</span>
                  </div>

                  <div className="property-card-stats">
                    <div>
                      <span>Total Units</span>
                      <strong>—</strong>
                    </div>

                    <div>
                      <span>Occupied</span>
                      <strong>—</strong>
                    </div>

                    <div>
                      <span>Vacant</span>
                      <strong>—</strong>
                    </div>
                  </div>

                  <div className="property-occupancy">
                    <div className="property-occupancy-label">
                      <span>Occupancy</span>
                      <strong>Not available</strong>
                    </div>

                    <div className="property-progress-track">
                      <div
                        className="property-progress-fill"
                        style={{ width: "0%" }}
                      />
                    </div>
                  </div>

                  <div className="property-card-footer">
                    <div>
                      <span>Monthly rent</span>
                      <strong>Not available</strong>
                    </div>

                    <button
                      type="button"
                      className="view-property-button"
                      onClick={() =>
                        navigate(`/properties/${property.id}`)
                      }
                    >
                      View details
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="properties-empty-state">
            <Building2 size={35} />
            <h3>
              {properties.length === 0
                ? "No properties yet"
                : "No properties found"}
            </h3>

            <p>
              {properties.length === 0
                ? "Add your first property to start managing it with Manageasy."
                : "Try changing your search or selecting a different status."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default Properties;
