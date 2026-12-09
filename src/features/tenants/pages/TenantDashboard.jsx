
import { useEffect, useState } from "react";
import {
  Building2,
  CalendarDays,
  FileText,
  Home,
  Mail,
  MapPin,
  Phone,
  UserRound,
  Users,
  Wrench,
  Clock,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { sendRequest } from "../../../services/api";
import "./TenantDashboard.css";

function formatDate(value) {
  if (!value) return "Not provided";

  return new Date(value).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function getInitials(name) {
  return (name || "User")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function TenantDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const data = await sendRequest("/tenant/me/dashboard");
      setDashboard(data);
    } catch (err) {
      setError(err.message || "Unable to load your dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="tenant-dashboard-state">
        <div className="tenant-loading-spinner" />
        <p>Loading your tenant dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tenant-dashboard-state tenant-dashboard-error">
        <AlertCircle size={35} />
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>
        <button type="button" onClick={loadDashboard}>
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  }

  if (!dashboard) return null;

  const { tenant, summary, properties = [] } = dashboard;

  const allLeases = properties.flatMap((property) =>
    (property.leases || []).map((lease) => ({
      ...lease,
      property_name: property.property_name,
    }))
  );

  const activeLeases = allLeases.filter(
    (lease) => lease.status === "active"
  );

  const scheduledLeases = allLeases.filter(
    (lease) => lease.status === "scheduled"
  );

  const maintenanceRequests = allLeases.flatMap(
    (lease) => lease.maintenance_requests || []
  );

  const currentLease = activeLeases[0];

  return (
    <div className="tenant-dashboard">
      {/* Welcome */}
      <section className="tenant-welcome">
        <div>
          <span className="tenant-welcome-label">TENANT PORTAL</span>
          <h2>Welcome back, {tenant.full_name} 👋</h2>
          <p>
            Here's an overview of your accommodation and tenancy.
          </p>
        </div>

        <div className="tenant-welcome-avatar">
          {getInitials(tenant.full_name)}
        </div>
      </section>

      {/* Summary cards */}
      <section className="tenant-statistics">
        <div className="tenant-stat-card">
          <div className="tenant-stat-icon">
            <Building2 size={21} />
          </div>
          <p>My Properties</p>
          <h3>{summary.total_properties}</h3>
          <span>Properties associated with your account</span>
        </div>

        <div className="tenant-stat-card">
          <div className="tenant-stat-icon">
            <FileText size={21} />
          </div>
          <p>Active Leases</p>
          <h3>{summary.active_leases}</h3>
          <span>Currently active tenancy agreements</span>
        </div>

        <div className="tenant-stat-card">
          <div className="tenant-stat-icon">
            <CalendarDays size={21} />
          </div>
          <p>Scheduled Leases</p>
          <h3>{summary.scheduled_leases}</h3>
          <span>Upcoming tenancy agreements</span>
        </div>

        <div className="tenant-stat-card">
          <div className="tenant-stat-icon">
            <Wrench size={21} />
          </div>
          <p>Maintenance Requests</p>
          <h3>{maintenanceRequests.length}</h3>
          <span>Your submitted maintenance requests</span>
        </div>
      </section>

      {/* Current tenancy */}
      <section className="tenant-section">
        <div className="tenant-section-heading">
          <div>
            <h3>My Current Tenancy</h3>
            <p>Your currently active lease information</p>
          </div>
        </div>

        {currentLease ? (
          <div className="tenant-current-lease">
            <div className="tenant-current-lease-icon">
              <Home size={25} />
            </div>

            <div className="tenant-current-lease-details">
              <span>Current property</span>
              <h3>{currentLease.property_name}</h3>
              <p>
                Unit {currentLease.unit?.unit_number || "Not assigned"}
              </p>
            </div>

            <div className="tenant-current-lease-rent">
              <span>Monthly rent</span>
              <strong>{formatMoney(currentLease.monthly_rent)}</strong>
              <span className="tenant-status active">Active lease</span>
            </div>
          </div>
        ) : (
          <div className="tenant-empty-state">
            <FileText size={27} />
            <strong>No active lease</strong>
            <p>
              You currently do not have an active lease agreement.
            </p>
          </div>
        )}
      </section>

      {/* Properties */}
      <section className="tenant-section">
        <div className="tenant-section-heading">
          <div>
            <h3>My Properties</h3>
            <p>Property information and your contacts</p>
          </div>
          <span className="tenant-section-count">
            {properties.length} {properties.length === 1 ? "property" : "properties"}
          </span>
        </div>

        {properties.length === 0 ? (
          <div className="tenant-empty-state">
            <Building2 size={27} />
            <strong>No properties found</strong>
            <p>No active property associations were found.</p>
          </div>
        ) : (
          <div className="tenant-property-list">
            {properties.map((property) => (
              <article
                className="tenant-property-card"
                key={property.association_id}
              >
                <div className="tenant-property-heading">
                  <div className="tenant-property-icon">
                    <Building2 size={22} />
                  </div>

                  <div>
                    <h3>{property.property_name}</h3>
                    <p>
                      <MapPin size={13} />
                      {[
                        property.address,
                        property.town,
                        property.county,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>

                  <span className="tenant-status active">
                    {property.association_status}
                  </span>
                </div>

                {property.description && (
                  <p className="tenant-property-description">
                    {property.description}
                  </p>
                )}

                <div className="tenant-property-contacts">
                  {/* Landlord */}
                  <div className="tenant-contact-card">
                    <div className="tenant-contact-heading">
                      <UserRound size={17} />
                      <h4>Landlord</h4>
                    </div>

                    {property.landlord ? (
                      <>
                        <div className="tenant-contact-person">
                          <div className="tenant-contact-avatar">
                            {getInitials(property.landlord.full_name)}
                          </div>
                          <strong>{property.landlord.full_name}</strong>
                        </div>

                        {property.landlord.email && (
                          <a href={`mailto:${property.landlord.email}`}>
                            <Mail size={14} />
                            {property.landlord.email}
                          </a>
                        )}

                        {property.landlord.phone && (
                          <a href={`tel:${property.landlord.phone}`}>
                            <Phone size={14} />
                            {property.landlord.phone}
                          </a>
                        )}

                        {property.landlord.address && (
                          <p className="tenant-contact-address">
                            <MapPin size={14} />
                            {property.landlord.address}
                          </p>
                        )}
                      </>
                    ) : (
                      <p>Landlord information unavailable.</p>
                    )}
                  </div>

                  {/* Property managers */}
                  <div className="tenant-contact-card">
                    <div className="tenant-contact-heading">
                      <Users size={17} />
                      <h4>Property Managers</h4>
                    </div>

                    {property.managers?.length > 0 ? (
                      property.managers.map((manager) => (
                        <div
                          className="tenant-manager"
                          key={manager.user_id}
                        >
                          <div className="tenant-contact-person">
                            <div className="tenant-contact-avatar manager-avatar">
                              {getInitials(manager.full_name)}
                            </div>
                            <strong>{manager.full_name}</strong>
                          </div>

                          {manager.email && (
                            <a href={`mailto:${manager.email}`}>
                              <Mail size={14} />
                              {manager.email}
                            </a>
                          )}
                        </div>
                      ))
                    ) : (
                      <p>No active property manager assigned.</p>
                    )}
                  </div>
                </div>

                {/* Property leases */}
                <div className="tenant-property-leases">
                  <h4>My leases at this property</h4>

                  {property.leases?.length > 0 ? (
                    property.leases.map((lease) => (
                      <div className="tenant-lease-row" key={lease.id}>
                        <div>
                          <strong>
                            Unit {lease.unit?.unit_number || "N/A"}
                          </strong>
                          <span>
                            {formatDate(lease.start_date)} –{" "}
                            {formatDate(lease.end_date)}
                          </span>
                        </div>

                        <div className="tenant-lease-row-right">
                          <strong>{formatMoney(lease.monthly_rent)}</strong>
                          <span className={`tenant-status ${lease.status}`}>
                            {lease.status}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p>No lease records available.</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Scheduled leases */}
      {scheduledLeases.length > 0 && (
        <section className="tenant-section">
          <div className="tenant-section-heading">
            <div>
              <h3>Upcoming Tenancies</h3>
              <p>Leases scheduled to begin in the future</p>
            </div>
          </div>

          <div className="tenant-simple-list">
            {scheduledLeases.map((lease) => (
              <div className="tenant-simple-row" key={lease.id}>
                <div className="tenant-list-icon">
                  <Clock size={18} />
                </div>
                <div>
                  <strong>{lease.property_name}</strong>
                  <span>
                    Unit {lease.unit?.unit_number || "N/A"} · Starts{" "}
                    {formatDate(lease.start_date)}
                  </span>
                </div>
                <span className="tenant-status scheduled">Scheduled</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Maintenance */}
      <section className="tenant-section">
        <div className="tenant-section-heading">
          <div>
            <h3>Maintenance Requests</h3>
            <p>Updates on issues reported for your accommodation</p>
          </div>
        </div>

        {maintenanceRequests.length > 0 ? (
          <div className="tenant-simple-list">
            {maintenanceRequests.map((request) => (
              <div className="tenant-simple-row" key={request.id}>
                <div className="tenant-list-icon">
                  <Wrench size={18} />
                </div>
                <div>
                  <strong>{request.title}</strong>
                  <span>
                    {request.priority} priority ·{" "}
                    {formatDate(request.created_at)}
                  </span>
                </div>
                <span className={`tenant-status ${request.status}`}>
                  {request.status.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="tenant-empty-state compact">
            <Wrench size={24} />
            <p>You have no maintenance requests at the moment.</p>
          </div>
        )}
      </section>

      {/* Profile */}
      <section className="tenant-section tenant-profile-section">
        <div className="tenant-section-heading">
          <div>
            <h3>My Profile</h3>
            <p>Your registered tenant account information</p>
          </div>
        </div>

        <div className="tenant-profile-information">
          <div className="tenant-profile-avatar">
            {getInitials(tenant.full_name)}
          </div>

          <div>
            <strong>{tenant.full_name}</strong>
            <span>{tenant.email}</span>
            <span>{tenant.phone || "No phone number provided"}</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default TenantDashboard;
