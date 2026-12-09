
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../auth/context/AuthContext";

import {
  Building2,
  Home,
  Users,
  DoorOpen,
  TrendingUp,
  Clock,
  AlertCircle,
  RefreshCw,
  Pencil,
  X,
  Save,
} from "lucide-react";

import { getManagerDashboard } from "../managers/services/managerService";
import { getLandlordDashboard } from "../landlords/services/landlordDashboardService";
import { updatePropertyManagerProfile } from "../auth/services/authService";

import "./Dashboard.css";

const formatCurrency = (amount) => {
  const value = Number(amount || 0);

  return `KES ${value.toLocaleString("en-KE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (dateValue) => {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatAction = (action) => {
  if (!action) return "Activity recorded";

  return String(action)
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getPaymentStatus = (status) => {
  const statuses = {
    confirmed: "Paid",
    partially_reversed: "Partially Reversed",
    reversed: "Reversed",
    pending: "Pending",
    failed: "Failed",
  };

  return statuses[status] || formatAction(status);
};

function Dashboard() {
  const { user, refreshUser } = useAuth();

  const isLandlord = user?.role === "landlord";
  const isManager = user?.role === "property_manager";

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // PROFILE EDITING STATE
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      let response;

      if (isLandlord) {
        response = await getLandlordDashboard();
      } else if (isManager) {
        response = await getManagerDashboard();
      } else {
        throw new Error(
          "Your account does not have permission to access this dashboard."
        );
      }

      const result = response?.data ?? response;

      setDashboardData(result);
    } catch (err) {
      console.error("Failed to load dashboard:", err);

      setError(
        err.message || "Unable to load dashboard information."
      );

      setDashboardData(null);
    } finally {
      setLoading(false);
    }
  }, [isLandlord, isManager]);

  useEffect(() => {
    if (user?.role) {
      loadDashboard();
    }
  }, [user?.role, loadDashboard]);

  // OPEN PROFILE EDITOR
  const openProfileEditor = () => {
    setProfileName(user?.full_name || "");
    setProfilePhone(user?.phone || "");
    setProfileError("");
    setProfileSuccess("");
    setShowProfileModal(true);
  };

  // CLOSE PROFILE EDITOR
  const closeProfileEditor = () => {
    if (profileSaving) return;

    setShowProfileModal(false);
    setProfileError("");
    setProfileSuccess("");
  };

  // SAVE PROPERTY MANAGER PROFILE
  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    setProfileError("");
    setProfileSuccess("");

    const trimmedName = profileName.trim();
    const trimmedPhone = profilePhone.trim();

    if (trimmedName.length < 3) {
      setProfileError(
        "Full name must have at least 3 characters."
      );
      return;
    }

    if (trimmedPhone.length < 7) {
      setProfileError(
        "Phone number must have at least 7 characters."
      );
      return;
    }

    if (trimmedName.length > 100) {
      setProfileError(
        "Full name cannot exceed 100 characters."
      );
      return;
    }

    if (trimmedPhone.length > 20) {
      setProfileError(
        "Phone number cannot exceed 20 characters."
      );
      return;
    }

    try {
      setProfileSaving(true);

      await updatePropertyManagerProfile({
        full_name: trimmedName,
        phone: trimmedPhone,
      });

      // Retrieve the latest profile from the backend.
      await refreshUser();

      setProfileSuccess("Your profile was updated successfully.");

    } catch (err) {
      console.error("Profile update failed:", err);

      setProfileError(
        err.message || "Unable to update your profile."
      );

    } finally {
      setProfileSaving(false);
    }
  };

  const stats = dashboardData?.stats || {};
  const properties = dashboardData?.properties || [];
  const payments = dashboardData?.recentPayments || [];
  const activities = dashboardData?.recentActivities || [];

  const totalProperties = Number(stats.total_properties || 0);
  const totalUnits = Number(stats.total_units || 0);
  const occupiedUnits = Number(stats.occupied_units || 0);
  const vacantUnits = Number(stats.vacant_units || 0);
  const maintenanceUnits = Number(stats.maintenance_units || 0);
  const totalTenants = Number(stats.total_tenants || 0);

  const collectedRent = Number(stats.collected_rent || 0);
  const outstandingRent = Number(stats.outstanding_rent || 0);

  const occupancyRate =
    totalUnits > 0
      ? (occupiedUnits / totalUnits) * 100
      : 0;

  const collectionTotal = collectedRent + outstandingRent;

  const collectionRate =
    collectionTotal > 0
      ? (collectedRent / collectionTotal) * 100
      : 0;

  const propertyTitle = isLandlord
    ? "My Properties"
    : "My Assigned Properties";

  const propertyDescription = isLandlord
    ? "Properties that you own"
    : "Properties currently assigned to you";

  const propertyEmptyMessage = isLandlord
    ? "You have not added any properties yet."
    : "No active properties have been assigned to you yet.";

  const statistics = [
    {
      title: isLandlord ? "My Properties" : "Assigned Properties",
      value: totalProperties,
      description: isLandlord
        ? "Properties under your ownership"
        : "Properties under your management",
      icon: Building2,
    },
    {
      title: "Total Units",
      value: totalUnits,
      description: "Units across your properties",
      icon: Home,
    },
    {
      title: "Occupied Units",
      value: occupiedUnits,
      description: `${occupancyRate.toFixed(1)}% occupancy`,
      icon: Users,
    },
    {
      title: "Vacant Units",
      value: vacantUnits,
      description: `${maintenanceUnits} units under maintenance`,
      icon: DoorOpen,
    },
  ];

  if (loading) {
    return (
      <div className="dashboard">
        <div className="dashboard-loading">
          <RefreshCw size={24} className="loading-icon" />
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="dashboard-error">
          <AlertCircle size={24} />
          <h3>Unable to load dashboard</h3>
          <p>{error}</p>

          <button
            type="button"
            className="dashboard-primary-button"
            onClick={loadDashboard}
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">

      {/* WELCOME SECTION */}
      <section className="dashboard-welcome">
        <div>
          <h2>
            Welcome back,{" "}
            {user?.full_name
              ? user.full_name.split(" ")[0]
              : "Account User"}
          </h2>

          <p>
            {isLandlord
              ? "Here's an overview of your properties and rental business."
              : "Here's an overview of your assigned properties."}
          </p>
        </div>

        {isManager && (
          <button
            type="button"
            className="dashboard-primary-button"
            onClick={openProfileEditor}
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        )}
      </section>

      {/* PROPERTY MANAGER PROFILE MODAL */}
      {isManager && showProfileModal && (
        <div className="profile-modal-overlay">
          <div
            className="profile-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
          >
            <div className="profile-modal-header">
              <div>
                <h3 id="profile-modal-title">
                  Edit Your Profile
                </h3>
                <p>Update your personal account information.</p>
              </div>

              <button
                type="button"
                className="profile-modal-close"
                onClick={closeProfileEditor}
                disabled={profileSaving}
                aria-label="Close profile editor"
              >
                <X size={21} />
              </button>
            </div>

            <form
              className="profile-edit-form"
              onSubmit={handleProfileSubmit}
            >
              <div className="profile-form-group">
                <label htmlFor="manager-full-name">
                  Full Name
                </label>

                <input
                  id="manager-full-name"
                  type="text"
                  value={profileName}
                  onChange={(event) =>
                    setProfileName(event.target.value)
                  }
                  placeholder="Enter your full name"
                  minLength={3}
                  maxLength={100}
                  required
                />
              </div>

              <div className="profile-form-group">
                <label htmlFor="manager-email">
                  Email Address
                </label>

                <input
                  id="manager-email"
                  type="email"
                  value={user?.email || ""}
                  readOnly
                  disabled
                />

                <small>
                  Your email address cannot be changed here.
                </small>
              </div>

              <div className="profile-form-group">
                <label htmlFor="manager-phone">
                  Phone Number
                </label>

                <input
                  id="manager-phone"
                  type="tel"
                  value={profilePhone}
                  onChange={(event) =>
                    setProfilePhone(event.target.value)
                  }
                  placeholder="Enter your phone number"
                  minLength={7}
                  maxLength={20}
                  required
                />
              </div>

              {profileError && (
                <div className="profile-form-error">
                  <AlertCircle size={17} />
                  <span>{profileError}</span>
                </div>
              )}

              {profileSuccess && (
                <div className="profile-form-success">
                  {profileSuccess}
                </div>
              )}

              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={closeProfileEditor}
                  disabled={profileSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="dashboard-primary-button"
                  disabled={profileSaving}
                >
                  {profileSaving ? (
                    <>
                      <RefreshCw
                        size={17}
                        className="loading-icon"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STATISTICS */}
      <section className="dashboard-statistics">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-card-top">
                <div className="stat-icon">
                  <Icon size={21} />
                </div>

                <span className="stat-trend">
                  <TrendingUp size={14} />
                  Live data
                </span>
              </div>

              <p className="stat-title">{stat.title}</p>

              <h3>{stat.value.toLocaleString("en-KE")}</h3>

              <p className="stat-description">
                {stat.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* PROPERTIES */}
      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h3>{propertyTitle}</h3>
            <p>{propertyDescription}</p>
          </div>
        </div>

        {properties.length === 0 ? (
          <p>{propertyEmptyMessage}</p>
        ) : (
          <div className="assigned-properties-list">
            {properties.map((property) => (
              <div
                className="assigned-property-item"
                key={property.id}
              >
                <div className="stat-icon">
                  <Building2 size={20} />
                </div>

                <div>
                  <strong>{property.property_name}</strong>
                  <p>
                    {[property.town, property.county]
                      .filter(Boolean)
                      .join(", ") ||
                      property.address ||
                      "Location unavailable"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* FINANCIAL AND OCCUPANCY OVERVIEW */}
      <section className="dashboard-overview-grid">
        <div className="dashboard-panel rent-panel">
          <div className="panel-heading">
            <div>
              <h3>Rent Overview</h3>
              <p>Rental income summary</p>
            </div>

            <span className="panel-period">All records</span>
          </div>

          <div className="rent-total">
            <div>
              <span>Total Collected</span>
              <h2>{formatCurrency(collectedRent)}</h2>
            </div>

            <div className="rent-growth">
              <ArrowUpRightIcon />
              {collectionRate.toFixed(1)}%
            </div>
          </div>

          <div className="rent-progress">
            <div className="progress-label">
              <span>Collection progress</span>
              <strong>{collectionRate.toFixed(1)}%</strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${collectionRate}%` }}
              />
            </div>
          </div>

          <div className="rent-breakdown">
            <div>
              <span className="breakdown-dot collected-dot" />
              <span>Collected</span>
              <strong>{formatCurrency(collectedRent)}</strong>
            </div>

            <div>
              <span className="breakdown-dot outstanding-dot" />
              <span>Outstanding</span>
              <strong>{formatCurrency(outstandingRent)}</strong>
            </div>
          </div>
        </div>

        <div className="dashboard-panel occupancy-panel">
          <div className="panel-heading">
            <div>
              <h3>Occupancy Overview</h3>
              <p>Unit availability across your properties</p>
            </div>
          </div>

          <div className="occupancy-content">
            <div
              className="occupancy-circle"
              style={{
                background: `conic-gradient(#2563eb ${occupancyRate}%, #e5e7eb ${occupancyRate}% 100%)`,
              }}
            >
              <div className="occupancy-circle-inner">
                <strong>{occupancyRate.toFixed(1)}%</strong>
                <span>Occupied</span>
              </div>
            </div>

            <div className="occupancy-legend">
              <div>
                <span className="breakdown-dot occupied-dot" />
                <span>Occupied</span>
                <strong>{occupiedUnits}</strong>
              </div>

              <div>
                <span className="breakdown-dot vacant-dot" />
                <span>Vacant</span>
                <strong>{vacantUnits}</strong>
              </div>

              <div>
                <span className="breakdown-dot outstanding-dot" />
                <span>Maintenance</span>
                <strong>{maintenanceUnits}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TENANT INFORMATION */}
      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h3>Tenant Overview</h3>
            <p>Active tenants across your properties</p>
          </div>
        </div>

        <h2>{totalTenants.toLocaleString("en-KE")}</h2>
        <p>Total Active Tenants</p>
      </section>

      {/* ACTIVITY AND PAYMENTS */}
      <section className="dashboard-bottom-grid">
        <div className="dashboard-panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Activities</h3>
              <p>Latest recorded activities</p>
            </div>
          </div>

          <div className="activity-list">
            {activities.length === 0 ? (
              <p>No recent activities found.</p>
            ) : (
              activities.map((activity) => {
                const details =
                  activity.details &&
                  typeof activity.details === "object"
                    ? Object.values(activity.details)
                        .filter(
                          (value) =>
                            typeof value === "string" ||
                            typeof value === "number"
                        )
                        .join(" · ")
                    : activity.details || "";

                return (
                  <div
                    className="activity-item"
                    key={activity.id}
                  >
                    <div className="activity-icon info">
                      <Clock size={18} />
                    </div>

                    <div className="activity-details">
                      <strong>
                        {formatAction(activity.action)}
                      </strong>

                      <p>
                        {details ||
                          `${formatAction(activity.entity_type)} activity`}
                      </p>

                      <span>
                        {formatDate(activity.created_at)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="dashboard-panel payments-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Payments</h3>
              <p>Latest rental payment records</p>
            </div>
          </div>

          <div className="payments-list">
            {payments.length === 0 ? (
              <p>No payment records found.</p>
            ) : (
              payments.map((payment) => {
                const tenantName =
                  payment.tenant_name || "Unknown Tenant";

                const status = getPaymentStatus(payment.status);

                return (
                  <div
                    className="payment-item"
                    key={payment.id}
                  >
                    <div className="payment-avatar">
                      {tenantName
                        .split(" ")
                        .map((name) => name[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>

                    <div className="payment-details">
                      <strong>{tenantName}</strong>

                      <span>
                        {payment.property_name || "Property"}{" "}
                        · Unit {payment.unit_number || "N/A"}
                      </span>

                      <span>
                        {formatDate(payment.payment_date)}
                      </span>
                    </div>

                    <div className="payment-amount">
                      <strong>
                        {formatCurrency(payment.amount)}
                      </strong>

                      <span
                        className={`payment-status ${String(
                          payment.status || ""
                        ).toLowerCase()}`}
                      >
                        {status}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function ArrowUpRightIcon() {
  return <TrendingUp size={16} />;
}

export default Dashboard;
