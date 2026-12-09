
import { useEffect, useState } from "react";

import {
  Wallet,
  Clock,
  CheckCircle,
  RotateCcw,
  Search,
  RefreshCw,
  Building2,
  CalendarDays,
  CreditCard,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Receipt,
  X,
  AlertTriangle,
  History,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import {
  getLandlordPaymentSummary,
  getLandlordPayments,
  reverseLandlordPayment,
} from "../services/paymentService";

import "./Payments.css";

function Payments() {
  const [summary, setSummary] = useState(null);
  const [payments, setPayments] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    total_pages: 0,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtersApplied, setFiltersApplied] = useState({});

  // Reversal history expansion.
  const [expandedReversalId, setExpandedReversalId] =
    useState(null);

  // Reversal dialog state.
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [reversalAmount, setReversalAmount] = useState("");
  const [reversalReason, setReversalReason] = useState("");
  const [externalReference, setExternalReference] = useState("");
  const [reversalError, setReversalError] = useState("");
  const [reversalLoading, setReversalLoading] = useState(false);

  async function loadPayments(page = 1, filters = filtersApplied) {
    try {
      setLoading(true);
      setError("");

      const [summaryResponse, paymentsResponse] =
        await Promise.all([
          getLandlordPaymentSummary(),
          getLandlordPayments({
            ...filters,
            page,
            limit: 20,
          }),
        ]);

      setSummary(summaryResponse.summary || null);

      setPayments(paymentsResponse.payments || []);

      setPagination(
        paymentsResponse.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          total_pages: 0,
        }
      );
    } catch (err) {
      setError(
        err.message || "Unable to load payment records."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayments(1, {});
  }, []);

  function handleApplyFilters() {
    const filters = {
      search: searchTerm.trim(),
      status: statusFilter,
      paymentMethod: methodFilter,
      fromDate,
      toDate,
    };

    if (fromDate && toDate && fromDate > toDate) {
      setError(
        "The starting date cannot be later than the ending date."
      );
      return;
    }

    setFiltersApplied(filters);
    loadPayments(1, filters);
  }

  function handleClearFilters() {
    setSearchTerm("");
    setStatusFilter("");
    setMethodFilter("");
    setFromDate("");
    setToDate("");

    setFiltersApplied({});
    setExpandedReversalId(null);
    loadPayments(1, {});
  }

  function handlePageChange(newPage) {
    if (
      newPage < 1 ||
      newPage > pagination.total_pages
    ) {
      return;
    }

    setExpandedReversalId(null);
    loadPayments(newPage, filtersApplied);
  }

  function formatMoney(value) {
    const amount = Number(value || 0);

    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 2,
    }).format(amount);
  }

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatDateTime(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-KE", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getStatusClass(status) {
    switch (status) {
      case "confirmed":
        return "confirmed";

      case "partially_reversed":
        return "partially-reversed";

      case "reversed":
        return "reversed";

      case "pending":
        return "pending";

      case "failed":
        return "failed";

      default:
        return "unknown";
    }
  }

  function getPaymentStatusLabel(status) {
    if (!status) return "Unknown";

    return status
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  }

  function getRemainingAmount(payment) {
    const originalAmount = Number(payment.amount || 0);
    const alreadyReversed = Number(
      payment.total_reversed || 0
    );

    return Math.max(
      originalAmount - alreadyReversed,
      0
    );
  }

  function handleToggleReversalHistory(paymentId) {
    setExpandedReversalId((currentId) =>
      currentId === paymentId ? null : paymentId
    );
  }

  function handleOpenReversal(payment) {
    setSelectedPayment(payment);

    setReversalAmount(
      getRemainingAmount(payment).toFixed(2)
    );

    setReversalReason("");
    setExternalReference("");
    setReversalError("");
  }

  function handleCloseReversal() {
    if (reversalLoading) return;

    setSelectedPayment(null);
    setReversalAmount("");
    setReversalReason("");
    setExternalReference("");
    setReversalError("");
  }

  async function handleSubmitReversal(event) {
    event.preventDefault();

    if (!selectedPayment) return;

    const amount = Number(reversalAmount);
    const reason = reversalReason.trim();
    const remainingAmount =
      getRemainingAmount(selectedPayment);

    if (
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setReversalError(
        "Enter a valid reversal amount greater than zero."
      );
      return;
    }

    if (amount > remainingAmount + 0.000001) {
      setReversalError(
        `The reversal cannot exceed the remaining amount of ${formatMoney(
          remainingAmount
        )}.`
      );
      return;
    }

    if (!reason) {
      setReversalError(
        "Please provide a reason for reversing this payment."
      );
      return;
    }

    if (reason.length > 500) {
      setReversalError(
        "The reversal reason cannot exceed 500 characters."
      );
      return;
    }

    if (externalReference.trim().length > 150) {
      setReversalError(
        "The external reference cannot exceed 150 characters."
      );
      return;
    }

    try {
      setReversalLoading(true);
      setReversalError("");

      await reverseLandlordPayment(
        selectedPayment.id,
        {
          amount,
          reason,
          externalReference:
            externalReference.trim() || null,
        }
      );

      const currentPage = pagination.page;

      setSelectedPayment(null);
      setReversalAmount("");
      setReversalReason("");
      setExternalReference("");

      await loadPayments(
        currentPage,
        filtersApplied
      );
    } catch (err) {
      setReversalError(
        err.message || "Unable to reverse this payment."
      );
    } finally {
      setReversalLoading(false);
    }
  }

  return (
    <div className="payments-page">
      <section className="payments-heading">
        <div>
          <h2>Payments</h2>
          <p>
            Monitor rent payments and track the financial
            activity across your properties.
          </p>
        </div>

        <button
          type="button"
          className="payments-refresh-button"
          onClick={() => loadPayments(1, filtersApplied)}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </section>

      {error && (
        <div className="payments-alert payments-alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <section className="payments-summary">
        <article className="payments-summary-card">
          <div className="payments-summary-icon">
            <Wallet size={22} />
          </div>

          <div>
            <span>Total Received</span>
            <h3>
              {loading
                ? "..."
                : formatMoney(summary?.total_received)}
            </h3>
          </div>
        </article>

        <article className="payments-summary-card">
          <div className="payments-summary-icon">
            <Clock size={22} />
          </div>

          <div>
            <span>Pending Amount</span>
            <h3>
              {loading
                ? "..."
                : formatMoney(summary?.pending_amount)}
            </h3>
          </div>
        </article>

        <article className="payments-summary-card">
          <div className="payments-summary-icon">
            <CheckCircle size={22} />
          </div>

          <div>
            <span>Rent Collected</span>
            <h3>
              {loading
                ? "..."
                : formatMoney(summary?.rent_collected)}
            </h3>
          </div>
        </article>

        <article className="payments-summary-card">
          <div className="payments-summary-icon">
            <RotateCcw size={22} />
          </div>

          <div>
            <span>Total Reversed</span>
            <h3>
              {loading
                ? "..."
                : formatMoney(summary?.total_reversed)}
            </h3>
          </div>
        </article>

        <article className="payments-summary-card">
          <div className="payments-summary-icon">
            <CreditCard size={22} />
          </div>

          <div>
            <span>Tenant Credit</span>
            <h3>
              {loading
                ? "..."
                : formatMoney(
                    summary?.available_tenant_credit
                  )}
            </h3>
          </div>
        </article>

        <article className="payments-summary-card">
          <div className="payments-summary-icon">
            <Receipt size={22} />
          </div>

          <div>
            <span>Total Payments</span>
            <h3>
              {loading
                ? "..."
                : summary?.total_payment_count ?? 0}
            </h3>
          </div>
        </article>
      </section>

      <section className="payments-toolbar">
        <div className="payments-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search tenant, property or reference..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleApplyFilters();
              }
            }}
          />
        </div>

        <div className="payments-filter">
          <label htmlFor="payment-status">
            Status
          </label>

          <select
            id="payment-status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="partially_reversed">
              Partially reversed
            </option>
            <option value="reversed">Reversed</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className="payments-filter">
          <label htmlFor="payment-method">
            Method
          </label>

          <select
            id="payment-method"
            value={methodFilter}
            onChange={(event) =>
              setMethodFilter(event.target.value)
            }
          >
            <option value="">All methods</option>
            <option value="cash">Cash</option>
            <option value="bank_transfer">
              Bank transfer
            </option>
            <option value="card">Card</option>
            <option value="mpesa">M-Pesa</option>
            <option value="other">Other</option>
          </select>
        </div>
      </section>

      <section className="payments-date-filters">
        <div>
          <label htmlFor="payment-from-date">
            From date
          </label>

          <input
            id="payment-from-date"
            type="date"
            value={fromDate}
            onChange={(event) =>
              setFromDate(event.target.value)
            }
          />
        </div>

        <div>
          <label htmlFor="payment-to-date">
            To date
          </label>

          <input
            id="payment-to-date"
            type="date"
            value={toDate}
            onChange={(event) =>
              setToDate(event.target.value)
            }
          />
        </div>

        <button
          type="button"
          className="payments-apply-button"
          onClick={handleApplyFilters}
          disabled={loading}
        >
          Apply Filters
        </button>

        <button
          type="button"
          className="payments-clear-button"
          onClick={handleClearFilters}
          disabled={loading}
        >
          Clear
        </button>
      </section>

      <section className="payments-history">
        <div className="payments-section-heading">
          <div>
            <h3>Payment History</h3>
            <p>
              View payments and their complete reversal records.
            </p>
          </div>

          <span className="payments-record-count">
            {pagination.total} records
          </span>
        </div>

        {loading ? (
          <div className="payments-empty-state">
            <Wallet size={32} />
            <h3>Loading payments...</h3>
            <p>
              Please wait while we retrieve your payment records.
            </p>
          </div>
        ) : payments.length === 0 ? (
          <div className="payments-empty-state">
            <Receipt size={32} />
            <h3>No payments found</h3>
            <p>
              There are no payment records matching your search.
            </p>
          </div>
        ) : (
          <>
            <div className="payments-table-wrapper">
              <table className="payments-table">
                <thead>
                  <tr>
                    <th>Tenant / Property</th>
                    <th>Reference</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Net Received</th>
                    <th>Payment Date</th>
                    <th>Reversal Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment) => {
                    const canReverse =
                      payment.status === "confirmed" ||
                      payment.status === "partially_reversed";

                    const remainingAmount =
                      getRemainingAmount(payment);

                    const reversalHistory =
                      Array.isArray(payment.reversal_history)
                        ? payment.reversal_history
                        : [];

                    const hasReversals =
                      reversalHistory.length > 0;

                    const isHistoryExpanded =
                      expandedReversalId === payment.id;

                    return (
                      <>
                        <tr key={payment.id}>
                          <td>
                            <div className="payments-tenant">
                              <strong>
                                {payment.tenant?.full_name ||
                                  "Unknown tenant"}
                              </strong>

                              <span>
                                <Building2 size={13} />
                                {payment.property?.property_name ||
                                  "Unknown property"}
                              </span>
                            </div>
                          </td>

                          <td>
                            {payment.payment_reference || "—"}
                          </td>

                          <td>
                            <span className="payments-method">
                              {payment.payment_method
                                ?.replaceAll("_", " ")
                                .replace(/\b\w/g, (letter) =>
                                  letter.toUpperCase()
                                ) || "Unknown"}
                            </span>
                          </td>

                          <td className="payments-amount">
                            {formatMoney(payment.amount)}
                          </td>

                          <td className="payments-net-received">
                            {formatMoney(payment.net_received)}
                          </td>

                          <td>
                            <span className="payments-date">
                              <CalendarDays size={14} />
                              {formatDate(payment.payment_date)}
                            </span>
                          </td>

                          <td>
                            {payment.latest_reversal_date ? (
                              <span className="payments-reversal-date">
                                <RotateCcw size={14} />
                                {formatDate(
                                  payment.latest_reversal_date
                                )}
                              </span>
                            ) : (
                              <span>—</span>
                            )}

                            {hasReversals && (
                              <small className="payments-reversal-count">
                                {reversalHistory.length}{" "}
                                {reversalHistory.length === 1
                                  ? "reversal"
                                  : "reversals"}
                              </small>
                            )}
                          </td>

                          <td>
                            <span
                              className={`payments-status ${getStatusClass(
                                payment.status
                              )}`}
                            >
                              {getPaymentStatusLabel(
                                payment.status
                              )}
                            </span>
                          </td>

                          <td>
                            <div className="payments-actions">
                              {canReverse && remainingAmount > 0 && (
                                <button
                                  type="button"
                                  className="payments-reverse-button"
                                  onClick={() =>
                                    handleOpenReversal(payment)
                                  }
                                  disabled={reversalLoading}
                                >
                                  <RotateCcw size={14} />

                                  {payment.status === "partially_reversed"
                                    ? "Reverse Remaining"
                                    : "Reverse Payment"}
                                </button>
                              )}

                              {hasReversals && (
                                <button
                                  type="button"
                                  className="payments-history-button"
                                  onClick={() =>
                                    handleToggleReversalHistory(
                                      payment.id
                                    )
                                  }
                                >
                                  <History size={14} />

                                  {isHistoryExpanded
                                    ? "Hide History"
                                    : "View History"}

                                  {isHistoryExpanded ? (
                                    <ChevronUp size={14} />
                                  ) : (
                                    <ChevronDown size={14} />
                                  )}
                                </button>
                              )}

                              {!canReverse &&
                                !hasReversals && (
                                  <span>—</span>
                                )}
                            </div>
                          </td>
                        </tr>

                        {isHistoryExpanded && (
                          <tr
                            key={`${payment.id}-history`}
                            className="payments-history-expanded-row"
                          >
                            <td colSpan={9}>
                              <div className="payments-reversal-history">
                                <div className="payments-reversal-history-heading">
                                  <div>
                                    <h4>
                                      <History size={17} />
                                      Reversal History
                                    </h4>

                                    <p>
                                      Payment reference:{" "}
                                      {payment.payment_reference ||
                                        "No reference"}
                                    </p>
                                  </div>

                                  <strong>
                                    Total reversed:{" "}
                                    {formatMoney(
                                      payment.total_reversed
                                    )}
                                  </strong>
                                </div>

                                <div className="payments-reversal-history-list">
                                  {reversalHistory.map(
                                    (reversal, index) => (
                                      <article
                                        className="payments-reversal-history-item"
                                        key={reversal.id || index}
                                      >
                                        <div className="payments-reversal-history-top">
                                          <strong>
                                            Reversal #{reversalHistory.length - index}
                                          </strong>

                                          <span>
                                            {formatDateTime(
                                              reversal.created_at
                                            )}
                                          </span>
                                        </div>

                                        <div className="payments-reversal-history-details">
                                          <div>
                                            <span>
                                              Reversed amount
                                            </span>

                                            <strong>
                                              {formatMoney(
                                                reversal.amount
                                              )}
                                            </strong>
                                          </div>

                                          <div>
                                            <span>
                                              Reason
                                            </span>

                                            <strong>
                                              {reversal.reason ||
                                                "Not provided"}
                                            </strong>
                                          </div>

                                          <div>
                                            <span>
                                              External refund reference
                                            </span>

                                            <strong>
                                              {reversal.external_reference ||
                                                "Not provided"}
                                            </strong>
                                          </div>

                                          <div>
                                            <span>
                                              Reversed by (user ID)
                                            </span>

                                            <strong>
                                              {reversal.reversed_by ||
                                                "Not available"}
                                            </strong>
                                          </div>
                                        </div>
                                      </article>
                                    )
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="payments-pagination">
              <span>
                Page {pagination.page} of{" "}
                {pagination.total_pages}
              </span>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    handlePageChange(pagination.page - 1)
                  }
                  disabled={
                    loading || pagination.page <= 1
                  }
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handlePageChange(pagination.page + 1)
                  }
                  disabled={
                    loading ||
                    pagination.page >= pagination.total_pages
                  }
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Payment reversal dialog */}
      {selectedPayment && (
        <div className="payments-modal-overlay">
          <div
            className="payments-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payments-reversal-title"
          >
            <div className="payments-modal-header">
              <div>
                <h3 id="payments-reversal-title">
                  Reverse Payment
                </h3>

                <p>
                  Review the payment details and enter
                  the amount you want to reverse.
                </p>
              </div>

              <button
                type="button"
                className="payments-modal-close"
                onClick={handleCloseReversal}
                disabled={reversalLoading}
                aria-label="Close reversal dialog"
              >
                <X size={19} />
              </button>
            </div>

            <div className="payments-reversal-details">
              <div className="payments-reversal-detail">
                <span>Original payment</span>
                <strong>
                  {formatMoney(selectedPayment.amount)}
                </strong>
              </div>

              <div className="payments-reversal-detail">
                <span>Already reversed</span>
                <strong>
                  {formatMoney(
                    selectedPayment.total_reversed
                  )}
                </strong>
              </div>

              <div className="payments-reversal-detail remaining">
                <span>Remaining reversible amount</span>
                <strong>
                  {formatMoney(
                    getRemainingAmount(selectedPayment)
                  )}
                </strong>
              </div>

              <div className="payments-reversal-detail">
                <span>Tenant</span>
                <strong>
                  {selectedPayment.tenant?.full_name ||
                    "Unknown tenant"}
                </strong>
              </div>
            </div>

            <form
              className="payments-reversal-form"
              onSubmit={handleSubmitReversal}
            >
              <div className="payments-reversal-field">
                <label htmlFor="reversal-amount">
                  Reversal amount (KES)
                </label>

                <input
                  id="reversal-amount"
                  type="number"
                  min="0.01"
                  max={getRemainingAmount(selectedPayment)}
                  step="0.01"
                  value={reversalAmount}
                  onChange={(event) =>
                    setReversalAmount(event.target.value)
                  }
                  placeholder="Enter amount"
                  required
                  disabled={reversalLoading}
                />

                <small>
                  Maximum amount:{" "}
                  {formatMoney(
                    getRemainingAmount(selectedPayment)
                  )}
                </small>
              </div>

              <div className="payments-reversal-field">
                <label htmlFor="reversal-reason">
                  Reason for reversal
                </label>

                <textarea
                  id="reversal-reason"
                  value={reversalReason}
                  onChange={(event) =>
                    setReversalReason(event.target.value)
                  }
                  placeholder="Explain why this payment is being reversed..."
                  maxLength={500}
                  required
                  disabled={reversalLoading}
                />
              </div>

              <div className="payments-reversal-field">
                <label htmlFor="reversal-reference">
                  External refund reference (optional)
                </label>

                <input
                  id="reversal-reference"
                  type="text"
                  value={externalReference}
                  onChange={(event) =>
                    setExternalReference(event.target.value)
                  }
                  placeholder="Enter bank or M-Pesa refund reference"
                  maxLength={150}
                  disabled={reversalLoading}
                />

                <small>
                  Enter the reference if you have already
                  processed an external refund.
                </small>
              </div>

              <div className="payments-reversal-warning">
                <AlertTriangle size={17} />

                <span>
                  This action updates Manageasy payment
                  records and their allocations. It does
                  not automatically send money back through
                  M-Pesa or a bank.
                </span>
              </div>

              {reversalError && (
                <div className="payments-reversal-error">
                  <AlertCircle size={17} />
                  {" "}
                  {reversalError}
                </div>
              )}

              <div className="payments-modal-actions">
                <button
                  type="button"
                  className="payments-modal-cancel"
                  onClick={handleCloseReversal}
                  disabled={reversalLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="payments-modal-submit"
                  disabled={reversalLoading}
                >
                  <RotateCcw size={15} />

                  {reversalLoading
                    ? "Processing..."
                    : "Confirm Reversal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payments;
