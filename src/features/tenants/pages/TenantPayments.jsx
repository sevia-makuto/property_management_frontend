
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  RefreshCw,
  Search,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  RotateCcw,
  Wallet,
  Receipt,
} from "lucide-react";

import { sendRequest } from "../../../services/api";
import "./TenantPayments.css";

const FILTERS = [
  { label: "All payments", value: "all" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Pending", value: "pending" },
  { label: "Partially reversed", value: "partially_reversed" },
  { label: "Reversed", value: "reversed" },
  { label: "Failed", value: "failed" },
];

const STATUS_DETAILS = {
  confirmed: {
    label: "Confirmed",
    className: "confirmed",
    icon: CheckCircle,
  },
  pending: {
    label: "Pending",
    className: "pending",
    icon: Clock,
  },
  partially_reversed: {
    label: "Partially reversed",
    className: "partially-reversed",
    icon: RotateCcw,
  },
  reversed: {
    label: "Reversed",
    className: "reversed",
    icon: RotateCcw,
  },
  failed: {
    label: "Failed",
    className: "failed",
    icon: XCircle,
  },
};

function formatMoney(value) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    minimumFractionDigits: 2,
  }).format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value) {
  if (!value) return "Not confirmed";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatMethod(method) {
  if (!method) return "Not specified";

  const methods = {
    mpesa: "M-Pesa",
    bank_transfer: "Bank Transfer",
    cash: "Cash",
    card: "Card",
    other: "Other",
  };

  return methods[method] || method.replaceAll("_", " ");
}

function getStatusDetails(status) {
  return (
    STATUS_DETAILS[status] || {
      label: status || "Unknown",
      className: "unknown",
      icon: AlertCircle,
    }
  );
}

function TenantPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState(null);

  const fetchPayments = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await sendRequest(
        "/tenant/financial/payments"
      );

      setPayments(
        Array.isArray(response.payments) ? response.payments : []
      );
    } catch (err) {
      setError(err.message || "Unable to load your payment history.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const summary = useMemo(() => {
    const confirmed = payments.filter(
      (payment) => payment.status === "confirmed"
    );

    const pending = payments.filter(
      (payment) => payment.status === "pending"
    );

    const reversed = payments.filter(
      (payment) =>
        payment.status === "reversed" ||
        payment.status === "partially_reversed"
    );

    const confirmedAmount = confirmed.reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

    return {
      total: payments.length,
      confirmed: confirmed.length,
      pending: pending.length,
      reversed: reversed.length,
      confirmedAmount,
    };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesStatus =
        activeFilter === "all" ||
        payment.status === activeFilter;

      const searchableText = [
        payment.property_name,
        payment.payment_reference,
        payment.payment_method,
        payment.status,
        payment.amount,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [payments, activeFilter, search]);

  const filterCounts = useMemo(() => {
    const counts = { all: payments.length };

    FILTERS.forEach(({ value }) => {
      if (value !== "all") {
        counts[value] = payments.filter(
          (payment) => payment.status === value
        ).length;
      }
    });

    return counts;
  }, [payments]);

  if (loading) {
    return (
      <div className="tenant-payments-page">
        <div className="payments-loading">
          <RefreshCw className="spin-icon" size={28} />
          <p>Loading your payment history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="tenant-payments-page">
      <div className="payments-page-header">
        <div>
          <span className="payments-eyebrow">FINANCIAL RECORDS</span>
          <h1>My Payments</h1>
          <p>
            View and track payments you have made towards your rent.
          </p>
        </div>

        <button
          className="payments-refresh-button"
          onClick={() => fetchPayments(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "spin-icon" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="payments-error">
          <AlertCircle size={19} />
          <span>{error}</span>
          <button onClick={() => fetchPayments()}>
            Try again
          </button>
        </div>
      )}

      {!error && (
        <>
          <div className="payments-summary-grid">
            <div className="payments-summary-card">
              <div className="payments-summary-icon total-icon">
                <Receipt size={21} />
              </div>
              <div>
                <span>Total payments</span>
                <h2>{summary.total}</h2>
                <small>All recorded transactions</small>
              </div>
            </div>

            <div className="payments-summary-card">
              <div className="payments-summary-icon confirmed-icon">
                <CheckCircle size={21} />
              </div>
              <div>
                <span>Confirmed payments</span>
                <h2>{summary.confirmed}</h2>
                <small>Successfully confirmed</small>
              </div>
            </div>

            <div className="payments-summary-card">
              <div className="payments-summary-icon pending-icon">
                <Clock size={21} />
              </div>
              <div>
                <span>Pending payments</span>
                <h2>{summary.pending}</h2>
                <small>Awaiting confirmation</small>
              </div>
            </div>

            <div className="payments-summary-card">
              <div className="payments-summary-icon amount-icon">
                <Wallet size={21} />
              </div>
              <div>
                <span>Confirmed amount</span>
                <h2>{formatMoney(summary.confirmedAmount)}</h2>
                <small>Confirmed transactions only</small>
              </div>
            </div>
          </div>

          <div className="payments-content">
            <div className="payments-content-header">
              <div>
                <h2>Payment history</h2>
                <p>
                  {filteredPayments.length} transaction
                  {filteredPayments.length === 1 ? "" : "s"} found
                </p>
              </div>

              <div className="payments-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search property, reference..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>

            <div className="payments-filters">
              {FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  className={
                    activeFilter === filter.value ? "active" : ""
                  }
                  onClick={() => setActiveFilter(filter.value)}
                >
                  {filter.label}
                  <span>{filterCounts[filter.value] || 0}</span>
                </button>
              ))}
            </div>

            {filteredPayments.length === 0 ? (
              <div className="payments-empty">
                <div className="payments-empty-icon">
                  <CreditCard size={32} />
                </div>
                <h3>No payments found</h3>
                <p>
                  {payments.length === 0
                    ? "Your payment history will appear here once payments are recorded."
                    : "Try changing your search or selected filter."}
                </p>
                {(search || activeFilter !== "all") && (
                  <button
                    onClick={() => {
                      setSearch("");
                      setActiveFilter("all");
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="payments-list">
                {filteredPayments.map((payment) => {
                  const status = getStatusDetails(payment.status);
                  const StatusIcon = status.icon;

                  return (
                    <div className="payment-card" key={payment.id}>
                      <div className="payment-card-main">
                        <div className="payment-method-icon">
                          <CreditCard size={22} />
                        </div>

                        <div className="payment-main-info">
                          <h3>
                            {formatMethod(payment.payment_method)}
                          </h3>
                          <p>
                            {payment.property_name || "Property"}
                          </p>
                          <span>
                            {formatDate(
                              payment.payment_date || payment.created_at
                            )}
                          </span>
                        </div>

                        <div className="payment-amount-section">
                          <strong>
                            {formatMoney(payment.amount)}
                          </strong>
                          <span className={`payment-status ${status.className}`}>
                            <StatusIcon size={14} />
                            {status.label}
                          </span>
                        </div>
                      </div>

                      <div className="payment-card-footer">
                        <div>
                          <span>Reference</span>
                          <strong>
                            {payment.payment_reference || "Not provided"}
                          </strong>
                        </div>

                        <div>
                          <span>Recorded</span>
                          <strong>
                            {formatDate(payment.created_at)}
                          </strong>
                        </div>

                        <button
                          className="payment-details-button"
                          onClick={() => setSelectedPayment(payment)}
                        >
                          View details
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {selectedPayment && (
        <div
          className="payment-modal-overlay"
          onClick={() => setSelectedPayment(null)}
        >
          <div
            className="payment-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="payment-modal-header">
              <div>
                <span>TRANSACTION DETAILS</span>
                <h2>Payment information</h2>
              </div>

              <button
                onClick={() => setSelectedPayment(null)}
                aria-label="Close payment details"
              >
                <XCircle size={22} />
              </button>
            </div>

            <div className="payment-modal-amount">
              <span>Payment amount</span>
              <h2>{formatMoney(selectedPayment.amount)}</h2>
              <span
                className={`payment-status ${
                  getStatusDetails(selectedPayment.status).className
                }`}
              >
                {getStatusDetails(selectedPayment.status).label}
              </span>
            </div>

            <div className="payment-detail-rows">
              <div>
                <span>Property</span>
                <strong>
                  {selectedPayment.property_name || "Not available"}
                </strong>
              </div>

              <div>
                <span>Payment method</span>
                <strong>
                  {formatMethod(selectedPayment.payment_method)}
                </strong>
              </div>

              <div>
                <span>Payment reference</span>
                <strong>
                  {selectedPayment.payment_reference || "Not provided"}
                </strong>
              </div>

              <div>
                <span>Payment date</span>
                <strong>
                  {formatDateTime(selectedPayment.payment_date)}
                </strong>
              </div>

              <div>
                <span>Date recorded</span>
                <strong>
                  {formatDateTime(selectedPayment.created_at)}
                </strong>
              </div>

              <div>
                <span>Confirmed on</span>
                <strong>
                  {formatDateTime(selectedPayment.confirmed_at)}
                </strong>
              </div>

              <div>
                <span>Confirmation source</span>
                <strong>
                  {selectedPayment.confirmation_source || "Not available"}
                </strong>
              </div>

              <div>
                <span>Transaction ID</span>
                <strong className="payment-transaction-id">
                  {selectedPayment.id}
                </strong>
              </div>
            </div>

            <button
              className="payment-modal-close-button"
              onClick={() => setSelectedPayment(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default TenantPayments;
