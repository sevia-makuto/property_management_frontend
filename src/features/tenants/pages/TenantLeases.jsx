
import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  CalendarDays,
  Home,
  Wallet,
  RefreshCw,
  AlertCircle,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { sendRequest } from "../../../services/api";
import "./TenantLeases.css";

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

function getStatusIcon(status) {
  switch (status) {
    case "active":
      return <CheckCircle2 size={15} />;
    case "scheduled":
      return <Clock size={15} />;
    case "ended":
      return <CheckCircle2 size={15} />;
    case "cancelled":
      return <XCircle size={15} />;
    default:
      return <FileText size={15} />;
  }
}

function TenantLeases() {
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  async function loadLeases() {
    try {
      setLoading(true);
      setError("");

      const response = await sendRequest("/tenant/me/dashboard");

      const allLeases = (response.properties || []).flatMap(
        (property) =>
          (property.leases || []).map((lease) => ({
            ...lease,
            property_name: property.property_name,
            property_address: property.address,
            property_town: property.town,
            property_county: property.county,
          }))
      );

      setLeases(allLeases);
    } catch (err) {
      setError(err.message || "Unable to load your leases.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeases();
  }, []);

  const counts = useMemo(() => ({
    all: leases.length,
    active: leases.filter((lease) => lease.status === "active").length,
    scheduled: leases.filter((lease) => lease.status === "scheduled").length,
    ended: leases.filter((lease) => lease.status === "ended").length,
    cancelled: leases.filter((lease) => lease.status === "cancelled").length,
  }), [leases]);

  const filteredLeases = useMemo(() => {
    return leases.filter((lease) => {
      const matchesStatus =
        activeFilter === "all" || lease.status === activeFilter;

      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        !search ||
        lease.property_name?.toLowerCase().includes(search) ||
        lease.unit?.unit_number?.toLowerCase().includes(search) ||
        lease.status?.toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [leases, activeFilter, searchTerm]);

  if (loading) {
    return (
      <div className="tenant-leases-state">
        <RefreshCw className="tenant-leases-spinner" size={25} />
        <p>Loading your lease agreements...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tenant-leases-state tenant-leases-error">
        <AlertCircle size={32} />
        <h3>Unable to load leases</h3>
        <p>{error}</p>
        <button type="button" onClick={loadLeases}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="tenant-leases-page">
      {/* Page heading */}
      <section className="tenant-leases-header">
        <div>
          <h1>My Leases</h1>
          <p>
            View and track your rental agreements and tenancy history.
          </p>
        </div>
      </section>

      {/* Summary cards */}
      <section className="tenant-lease-statistics">
        <div className="tenant-lease-stat-card">
          <div className="tenant-lease-stat-icon">
            <FileText size={21} />
          </div>
          <span>Total Leases</span>
          <h3>{counts.all}</h3>
        </div>

        <div className="tenant-lease-stat-card">
          <div className="tenant-lease-stat-icon">
            <CheckCircle2 size={21} />
          </div>
          <span>Active Leases</span>
          <h3>{counts.active}</h3>
        </div>

        <div className="tenant-lease-stat-card">
          <div className="tenant-lease-stat-icon">
            <Clock size={21} />
          </div>
          <span>Scheduled</span>
          <h3>{counts.scheduled}</h3>
        </div>

        <div className="tenant-lease-stat-card">
          <div className="tenant-lease-stat-icon">
            <CalendarDays size={21} />
          </div>
          <span>Ended</span>
          <h3>{counts.ended}</h3>
        </div>
      </section>

      {/* Filters */}
      <section className="tenant-lease-controls">
        <div className="tenant-lease-filters">
          {["all", "active", "scheduled", "ended", "cancelled"].map(
            (filter) => (
              <button
                type="button"
                key={filter}
                className={
                  activeFilter === filter
                    ? "tenant-lease-filter active"
                    : "tenant-lease-filter"
                }
                onClick={() => setActiveFilter(filter)}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
                <span>{counts[filter]}</span>
              </button>
            )
          )}
        </div>

        <div className="tenant-lease-search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search property or unit..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
      </section>

      {/* Lease records */}
      <section className="tenant-lease-list">
        <div className="tenant-lease-list-heading">
          <h2>Lease Agreements</h2>
          <span>{filteredLeases.length} records</span>
        </div>

        {filteredLeases.length === 0 ? (
          <div className="tenant-leases-empty">
            <FileText size={40} />
            <h3>No leases found</h3>
            <p>
              No lease agreements match your selected filter or search.
            </p>
          </div>
        ) : (
          filteredLeases.map((lease) => (
            <article className="tenant-lease-card" key={lease.id}>
              <div className="tenant-lease-card-top">
                <div className="tenant-lease-property">
                  <div className="tenant-lease-property-icon">
                    <Home size={23} />
                  </div>

                  <div>
                    <h3>{lease.property_name}</h3>
                    <p>
                      Unit {lease.unit?.unit_number || "Not assigned"}
                    </p>
                  </div>
                </div>

                <span className={`tenant-lease-status ${lease.status}`}>
                  {getStatusIcon(lease.status)}
                  {lease.status}
                </span>
              </div>

              <div className="tenant-lease-details">
                <div>
                  <span>Start Date</span>
                  <strong>{formatDate(lease.start_date)}</strong>
                </div>

                <div>
                  <span>End Date</span>
                  <strong>{formatDate(lease.end_date)}</strong>
                </div>

                <div>
                  <span>Monthly Rent</span>
                  <strong>{formatMoney(lease.monthly_rent)}</strong>
                </div>

                <div>
                  <span>Security Deposit</span>
                  <strong>{formatMoney(lease.deposit_amount)}</strong>
                </div>
              </div>

              <div className="tenant-lease-card-footer">
                <div>
                  <Wallet size={16} />
                  <span>
                    Unit rent: {formatMoney(lease.unit?.monthly_rent)}
                  </span>
                </div>

                {lease.renewal_of_lease_id && (
                  <span className="tenant-lease-renewal">
                    Renewal agreement
                  </span>
                )}
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

export default TenantLeases;
