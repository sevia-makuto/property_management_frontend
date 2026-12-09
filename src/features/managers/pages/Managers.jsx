
import { useEffect, useState } from "react";

import {
  Users,
  Building2,
  UserPlus,
  Search,
  RefreshCw,
  Mail,
  CalendarDays,
  ShieldCheck,
  UserX,
  UserCheck,
  AlertCircle,
} from "lucide-react";

import {
  getManagerProperties,
  getPropertyManagers,
  invitePropertyManager,
  revokePropertyManager,
  assignExistingManager,
} from "../services/managerService";

import "./Managers.css";

function Managers() {
  const [properties, setProperties] = useState([]);
  const [managersByProperty, setManagersByProperty] = useState({});

  const [searchTerm, setSearchTerm] = useState("");
  const [inviteEmails, setInviteEmails] = useState({});

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadManagers() {
    try {
      setLoading(true);
      setError("");

      const response = await getManagerProperties();
      const propertyList = response.properties || [];

      setProperties(propertyList);

      const managerResults = await Promise.all(
        propertyList.map(async (property) => {
          try {
            const result = await getPropertyManagers(
              property.id,
              "all"
            );

            return [
              property.id,
              result.managers || [],
            ];
          } catch (err) {
            return [property.id, []];
          }
        })
      );

      setManagersByProperty(
        Object.fromEntries(managerResults)
      );
    } catch (err) {
      setError(err.message || "Unable to load managers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadManagers();
  }, []);

  async function handleInvite(propertyId) {
    const email = inviteEmails[propertyId]?.trim();

    if (!email) {
      setError("Enter the manager's email address.");
      return;
    }

    try {
      setActionLoading(`invite-${propertyId}`);
      setError("");
      setSuccess("");

      const response = await invitePropertyManager(
        propertyId,
        email
      );

      setSuccess(
        response.message ||
          "Manager invitation created successfully."
      );

      setInviteEmails((previous) => ({
        ...previous,
        [propertyId]: "",
      }));

      await loadManagers();
    } catch (err) {
      setError(err.message || "Unable to invite manager.");
    } finally {
      setActionLoading("");
    }
  }

  async function handleRevoke(propertyId, managerId) {
    const confirmed = window.confirm(
      "Are you sure you want to revoke this manager's assignment?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(`revoke-${managerId}`);
      setError("");
      setSuccess("");

      const response = await revokePropertyManager(
        propertyId,
        managerId
      );

      setSuccess(
        response.message ||
          "Manager assignment revoked successfully."
      );

      await loadManagers();
    } catch (err) {
      setError(err.message || "Unable to revoke manager.");
    } finally {
      setActionLoading("");
    }
  }

  async function handleReinstate(propertyId, managerId) {
    const confirmed = window.confirm(
      "Are you sure you want to reinstate this manager for this property?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(`reinstate-${managerId}`);
      setError("");
      setSuccess("");

      const response = await assignExistingManager(
        propertyId,
        managerId
      );

      setSuccess(
        response.message ||
          "Manager has been reinstated successfully."
      );

      await loadManagers();
    } catch (err) {
      setError(
        err.message || "Unable to reinstate manager."
      );
    } finally {
      setActionLoading("");
    }
  }

  const activeManagerCount = Object.values(
    managersByProperty
  )
    .flat()
    .filter(
      (manager) =>
        manager.assignment_status === "active"
    ).length;

  const filteredProperties = properties.filter((property) => {
    const search = searchTerm.toLowerCase();

    const propertyMatches = [
      property.property_name,
      property.address,
      property.town,
      property.county,
    ].some((value) =>
      value?.toLowerCase().includes(search)
    );

    const managerMatches = (
      managersByProperty[property.id] || []
    ).some((manager) =>
      [
        manager.full_name,
        manager.email,
      ].some((value) =>
        value?.toLowerCase().includes(search)
      )
    );

    return !search || propertyMatches || managerMatches;
  });

  return (
    <div className="managers-page">
      <section className="managers-heading">
        <div>
          <h2>Managers</h2>
          <p>
            Manage the people responsible for operating your properties.
          </p>
        </div>

        <button
          type="button"
          className="managers-refresh-button"
          onClick={loadManagers}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </section>

      {error && (
        <div className="managers-alert managers-alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="managers-alert managers-alert-success">
          <ShieldCheck size={18} />
          <span>{success}</span>
        </div>
      )}

      <section className="managers-summary">
        <article className="managers-summary-card">
          <div className="managers-summary-icon">
            <Building2 size={22} />
          </div>
          <div>
            <span>Your Properties</span>
            <h3>{loading ? "..." : properties.length}</h3>
          </div>
        </article>

        <article className="managers-summary-card">
          <div className="managers-summary-icon">
            <Users size={22} />
          </div>
          <div>
            <span>Active Assignments</span>
            <h3>{loading ? "..." : activeManagerCount}</h3>
          </div>
        </article>
      </section>

      <section className="managers-toolbar">
        <div className="managers-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search properties or managers..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
          />
        </div>
      </section>

      <section className="managers-property-list">
        <div className="managers-section-heading">
          <div>
            <h3>Property Managers</h3>
            <p>
              Manage manager assignments separately for each property.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="managers-empty-state">
            <Users size={32} />
            <h3>Loading managers...</h3>
            <p>Please wait while we retrieve your records.</p>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="managers-empty-state">
            <Building2 size={32} />
            <h3>No properties found</h3>
            <p>Try another search term.</p>
          </div>
        ) : (
          <div className="managers-property-grid">
            {filteredProperties.map((property) => {
              const managers =
                managersByProperty[property.id] || [];

              const activeManagers = managers.filter(
                (manager) =>
                  manager.assignment_status === "active"
              );

              return (
                <article
                  className="managers-property-card"
                  key={property.id}
                >
                  <div className="managers-property-header">
                    <div className="managers-property-icon">
                      <Building2 size={22} />
                    </div>

                    <div>
                      <h3>{property.property_name}</h3>
                      <p>
                        {[
                          property.town,
                          property.county,
                        ]
                          .filter(Boolean)
                          .join(", ") ||
                          "Location not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="managers-assignment-count">
                    <Users size={17} />
                    <span>
                      {activeManagers.length} active manager
                      {activeManagers.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div className="managers-list">
                    {managers.length === 0 ? (
                      <p className="managers-no-assignment">
                        No manager assignments yet.
                      </p>
                    ) : (
                      managers.map((manager) => {
                        const isActive =
                          manager.assignment_status === "active";

                        const isRevoked =
                          manager.assignment_status === "revoked";

                        return (
                          <div
                            className="manager-item"
                            key={manager.assignment_id}
                          >
                            <div className="manager-avatar">
                              <Users size={19} />
                            </div>

                            <div className="manager-information">
                              <h4>
                                {manager.full_name ||
                                  "Unnamed manager"}
                              </h4>

                              <p>
                                <Mail size={13} />
                                {manager.email}
                              </p>

                              <p>
                                <CalendarDays size={13} />
                                Assigned:{" "}
                                {manager.assigned_at
                                  ? new Date(
                                      manager.assigned_at
                                    ).toLocaleDateString()
                                  : "Not available"}
                              </p>

                              <span
                                className={`manager-status ${
                                  isActive ? "active" : "revoked"
                                }`}
                              >
                                {manager.assignment_status}
                              </span>
                            </div>

                            {isActive && (
                              <button
                                type="button"
                                className="manager-revoke-button"
                                title="Revoke assignment"
                                disabled={
                                  actionLoading ===
                                  `revoke-${manager.manager_id}`
                                }
                                onClick={() =>
                                  handleRevoke(
                                    property.id,
                                    manager.manager_id
                                  )
                                }
                              >
                                <UserX size={17} />
                              </button>
                            )}

                            {isRevoked && (
                              <button
                                type="button"
                                className="manager-reinstate-button"
                                title="Reinstate manager"
                                disabled={
                                  actionLoading ===
                                  `reinstate-${manager.manager_id}`
                                }
                                onClick={() =>
                                  handleReinstate(
                                    property.id,
                                    manager.manager_id
                                  )
                                }
                              >
                                <UserCheck size={17} />
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="managers-invite-section">
                    <label>
                      Invite a manager
                    </label>

                    <div className="managers-invite-form">
                      <input
                        type="email"
                        placeholder="manager@example.com"
                        value={
                          inviteEmails[property.id] || ""
                        }
                        onChange={(event) =>
                          setInviteEmails((previous) => ({
                            ...previous,
                            [property.id]: event.target.value,
                          }))
                        }
                      />

                      <button
                        type="button"
                        disabled={
                          actionLoading ===
                          `invite-${property.id}`
                        }
                        onClick={() =>
                          handleInvite(property.id)
                        }
                      >
                        <UserPlus size={16} />
                        Invite
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Managers;
