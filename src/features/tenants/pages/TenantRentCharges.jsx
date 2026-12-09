
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  RefreshCw,
  Wallet,
  Building2,
  Search,
} from "lucide-react";

import { sendRequest } from "../../../services/api";
import "./TenantRentCharges.css";

const FILTERS = [
  { value: "all", label: "All charges" },
  { value: "upcoming", label: "Upcoming" },
  { value: "unpaid", label: "Unpaid" },
  { value: "partially_paid", label: "Partially paid" },
  { value: "overdue", label: "Overdue" },
  { value: "paid", label: "Paid" },
];

function formatMoney(value) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    minimumFractionDigits: 2,
  }).format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return "Not available";

  // PostgreSQL DATE values may arrive as ISO timestamps.
  // Parse timestamps in the user's local timezone.
  const date = value.includes("T")
    ? new Date(value)
    : new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getStatusLabel(status) {
  const labels = {
    paid: "Paid",
    partially_paid: "Partially paid",
    overdue: "Overdue",
    upcoming: "Upcoming",
    unpaid: "Unpaid",
  };

  return labels[status] || status;
}

function getStatusIcon(status) {
  switch (status) {
    case "paid":
      return <CheckCircle2 size={16} />;

    case "overdue":
      return <AlertCircle size={16} />;

    case "upcoming":
      return <CalendarDays size={16} />;

    case "partially_paid":
      return <Clock size={16} />;

    default:
      return <Wallet size={16} />;
  }
}

function SummaryCard({ title, amount, icon, description }) {
  return (
    <div className="rent-summary-card">
      <div className="rent-summary-top">
        <span>{title}</span>
        <span className="rent-summary-icon">{icon}</span>
      </div>

      <h2>{formatMoney(amount)}</h2>

      <p>{description}</p>
    </div>
  );
}

function TenantRentCharges() {
  const [charges, setCharges] = useState([]);
  const [totals, setTotals] = useState({
    total_charged: "0.00",
    total_paid: "0.00",
    total_credit: "0.00",
    total_outstanding: "0.00",
  });

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCharges = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await sendRequest(
        "/tenant/financial/charges"
      );

      setCharges(response.charges || []);
      setTotals(response.totals || {
        total_charged: "0.00",
        total_paid: "0.00",
        total_credit: "0.00",
        total_outstanding: "0.00",
      });
    } catch (err) {
      setError(err.message || "Unable to load your rent charges.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCharges();
  }, [loadCharges]);

  const filteredCharges = useMemo(() => {
    return charges.filter((charge) => {
      const matchesFilter =
        filter === "all" || charge.status === filter;

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        charge.property?.property_name
          ?.toLowerCase()
          .includes(searchText) ||
        charge.unit?.unit_number
          ?.toLowerCase()
          .includes(searchText) ||
        getStatusLabel(charge.status)
          .toLowerCase()
          .includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [charges, filter, search]);

  const statusCounts = useMemo(() => {
    return charges.reduce(
      (counts, charge) => {
        counts[charge.status] = (counts[charge.status] || 0) + 1;
        return counts;
      },
      {}
    );
  }, [charges]);

  if (loading && charges.length === 0) {
    return (
      <div className="rent-page">
        <div className="rent-loading">
          <RefreshCw className="rent-spin" size={28} />
          <p>Loading your rent charges...</p>
        </div>
      </div>
    );
  }

  if (error && charges.length === 0) {
    return (
      <div className="rent-page">
        <div className="rent-error">
          <AlertCircle size={32} />
          <h3>Unable to load rent charges</h3>
          <p>{error}</p>

          <button onClick={loadCharges}>
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rent-page">
      <div className="rent-page-header">
        <div>
          <h1>My Rent Charges</h1>
          <p>
            View your rent charges, payments, credits and outstanding
            balances.
          </p>
        </div>

        <button
          className="rent-refresh-button"
          onClick={loadCharges}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "rent-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rent-inline-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      <div className="rent-summary-grid">
        <SummaryCard
          title="Total Rent Charged"
          amount={totals.total_charged}
          icon={<Building2 size={20} />}
          description="Total rent billed"
        />

        <SummaryCard
          title="Payments Made"
          amount={totals.total_paid}
          icon={<CreditCard size={20} />}
          description="Payments allocated to rent"
        />

        <SummaryCard
          title="Credits Applied"
          amount={totals.total_credit}
          icon={<Wallet size={20} />}
          description="Credit used to settle rent"
        />

        <SummaryCard
          title="Outstanding Balance"
          amount={totals.total_outstanding}
          icon={<AlertCircle size={20} />}
          description="Rent still outstanding"
        />
      </div>

      <div className="rent-charges-section">
        <div className="rent-section-header">
          <div>
            <h2>Rent Charge History</h2>
            <p>
              {charges.length} rent charge
              {charges.length === 1 ? "" : "s"} recorded
            </p>
          </div>

          <div className="rent-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search property, unit or status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="rent-filter-list">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              className={
                filter === item.value
                  ? "rent-filter active"
                  : "rent-filter"
              }
              onClick={() => setFilter(item.value)}
            >
              {item.label}

              {item.value !== "all" && (
                <span>
                  {statusCounts[item.value] || 0}
                </span>
              )}

              {item.value === "all" && (
                <span>{charges.length}</span>
              )}
            </button>
          ))}
        </div>

        {filteredCharges.length === 0 ? (
          <div className="rent-empty">
            <Wallet size={38} />
            <h3>No rent charges found</h3>
            <p>
              {charges.length === 0
                ? "You do not have any rent charges recorded yet."
                : "Try changing your search or selected filter."}
            </p>
          </div>
        ) : (
          <div className="rent-charge-list">
            {filteredCharges.map((charge) => (
              <div className="rent-charge-card" key={charge.id}>
                <div className="rent-charge-heading">
                  <div>
                    <h3>{charge.property?.property_name}</h3>

                    <p>
                      Unit {charge.unit?.unit_number}
                      {" · "}
                      {charge.property?.town}
                      {charge.property?.county
                        ? `, ${charge.property.county}`
                        : ""}
                    </p>
                  </div>

                  <span
                    className={`rent-status ${charge.status}`}
                  >
                    {getStatusIcon(charge.status)}
                    {getStatusLabel(charge.status)}
                  </span>
                </div>

                <div className="rent-period">
                  <div>
                    <span>Billing period</span>
                    <strong>
                      {formatDate(charge.period_start)}
                      {" – "}
                      {formatDate(charge.period_end)}
                    </strong>
                  </div>

                  <div>
                    <span>Due date</span>
                    <strong>{formatDate(charge.due_date)}</strong>
                  </div>
                </div>

                <div className="rent-amount-grid">
                  <div>
                    <span>Amount due</span>
                    <strong>{formatMoney(charge.amount_due)}</strong>
                  </div>

                  <div>
                    <span>Paid</span>
                    <strong>{formatMoney(charge.amount_paid)}</strong>
                  </div>

                  <div>
                    <span>Credit applied</span>
                    <strong>
                      {formatMoney(charge.credit_applied)}
                    </strong>
                  </div>

                  <div>
                    <span>Outstanding</span>
                    <strong className="rent-outstanding">
                      {formatMoney(charge.outstanding_balance)}
                    </strong>
                  </div>
                </div>

                <div className="rent-charge-footer">
                  <span>
                    Grace period: {charge.grace_period_days} days
                  </span>

                  <span>
                    Total settled: {formatMoney(charge.total_settled)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TenantRentCharges;
