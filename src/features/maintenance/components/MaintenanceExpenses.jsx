
import { useEffect, useState } from "react";

import {
  Receipt,
  Plus,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Wallet,
  History,
} from "lucide-react";

import {
  getMaintenanceExpenses,
  createMaintenanceExpense,
  reviewMaintenanceExpense,
  settleMaintenanceExpense,
} from "../services/maintenanceService";

import "./MaintenanceExpenses.css";

/* ==========================================
   DATE AND AMOUNT HELPERS
========================================== */

function getLocalDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(date) {
  if (!date) return "Not recorded";

  return new Date(date).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "Not recorded";

  return new Date(date).toLocaleString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAmount(amount, currency = "KES") {
  return `${currency} ${Number(amount).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatLabel(value = "") {
  return value.replaceAll("_", " ");
}

/* ==========================================
   MAINTENANCE EXPENSES COMPONENT
========================================== */

function MaintenanceExpenses({ request, user }) {
  const [expenses, setExpenses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [creating, setCreating] = useState(false);
  const [processingExpenseId, setProcessingExpenseId] = useState("");

  /* Expense form fields */

  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("materials");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("KES");
  const [expenseDate, setExpenseDate] = useState(getLocalDate());
  const [paymentMethod, setPaymentMethod] = useState("mobile_money");

  /* Rejection fields */

  const [rejectionExpenseId, setRejectionExpenseId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  /* ==========================================
     USER PERMISSIONS
  ========================================== */

  const isManager = user?.role === "property_manager";
  const isLandlord = user?.role === "landlord";

  // Both landlords and property managers can record expenses.
  const canRecordExpense = isManager || isLandlord;

  // Determine who personally paid for the expense.
  const payerType = isLandlord ? "landlord" : "property_manager";

  /* ==========================================
     LOAD EXPENSE HISTORY
  ========================================== */

  async function loadExpenses() {
    if (!request?.id) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getMaintenanceExpenses(request.id);

      setExpenses(response.expenses || []);
    } catch (err) {
      setError(err.message || "Unable to load maintenance expenses.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExpenses();
  }, [request?.id]);

  /* ==========================================
     CREATE MAINTENANCE EXPENSE
  ========================================== */

  async function handleCreateExpense(event) {
    event.preventDefault();

    if (!canRecordExpense) {
      setError("You are not authorized to record maintenance expenses.");
      return;
    }

    if (!request?.id) {
      setError("Maintenance request information is unavailable.");
      return;
    }

    if (!description.trim()) {
      setError("Please provide an expense description.");
      return;
    }

    if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setError("Enter a valid expense amount.");
      return;
    }

    if (!/^[A-Za-z]{3}$/.test(currency.trim())) {
      setError("Enter a valid three-letter currency code.");
      return;
    }

    if (!expenseDate) {
      setError("Please select the expense date.");
      return;
    }

    if (!user?.id) {
      setError("Your user information is unavailable. Please sign in again.");
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      const expenseData = {
        maintenance_request_id: request.id,
        description: description.trim(),
        category,
        amount: Number(amount),
        currency: currency.trim().toUpperCase(),
        expense_date: expenseDate,

        // Automatically identify the person who paid.
        paid_by_type: payerType,
        paid_by_user_id: user.id,

        payment_method: paymentMethod,
      };

      const response = await createMaintenanceExpense(expenseData);

      setDescription("");
      setAmount("");
      setCategory("materials");
      setCurrency("KES");
      setExpenseDate(getLocalDate());
      setPaymentMethod("mobile_money");

      setSuccess(
        response.message || "Expense recorded successfully."
      );

      await loadExpenses();
    } catch (err) {
      setError(err.message || "Unable to record expense.");
    } finally {
      setCreating(false);
    }
  }

  /* ==========================================
     APPROVE OR REJECT EXPENSE
  ========================================== */

  async function handleReview(expenseId, decision) {
    if (!isLandlord) {
      setError("Only the landlord can review maintenance expenses.");
      return;
    }

    if (decision === "reject") {
      if (rejectionExpenseId !== expenseId) {
        setRejectionExpenseId(expenseId);
        setRejectionReason("");
        setError("");
        return;
      }

      if (rejectionReason.trim().length < 5) {
        setError(
          "Please provide a rejection reason of at least 5 characters."
        );
        return;
      }
    }

    try {
      setProcessingExpenseId(expenseId);
      setError("");
      setSuccess("");

      const reason =
        decision === "reject" ? rejectionReason.trim() : undefined;

      const response = await reviewMaintenanceExpense(
        expenseId,
        decision,
        reason
      );

      setRejectionExpenseId("");
      setRejectionReason("");

      setSuccess(
        response.message ||
          `Expense ${
            decision === "approve" ? "approved" : "rejected"
          } successfully.`
      );

      await loadExpenses();
    } catch (err) {
      setError(err.message || "Unable to review expense.");
    } finally {
      setProcessingExpenseId("");
    }
  }

  /* ==========================================
     PAYMENT AND REIMBURSEMENT
  ========================================== */

  async function handleSettlement(expenseId, action) {
    if (!isLandlord) {
      setError("Only the landlord can manage expense settlements.");
      return;
    }

    const actionLabel =
      action === "paid"
        ? "mark this expense as paid"
        : "record reimbursement for this expense";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabel}?`
    );

    if (!confirmed) return;

    try {
      setProcessingExpenseId(expenseId);
      setError("");
      setSuccess("");

      const response = await settleMaintenanceExpense(
        expenseId,
        action
      );

      setSuccess(
        response.message ||
          (action === "paid"
            ? "Payment recorded successfully."
            : "Reimbursement recorded successfully.")
      );

      await loadExpenses();
    } catch (err) {
      setError(err.message || "Unable to update expense settlement.");
    } finally {
      setProcessingExpenseId("");
    }
  }

  /* ==========================================
     CLOSE REJECTION FORM
  ========================================== */

  function closeRejectionForm() {
    setRejectionExpenseId("");
    setRejectionReason("");
    setError("");
  }

  /* ==========================================
     COMPONENT UI
  ========================================== */

  return (
    <section className="maintenance-expenses">

      {/* SECTION HEADING */}

      <div className="maintenance-expenses-heading">
        <div>
          <h4>
            <Receipt size={18} />
            Maintenance Expenses
          </h4>

          <p>
            Record and track costs associated with this maintenance request.
          </p>
        </div>

        <button
          type="button"
          className="expense-refresh-button"
          onClick={loadExpenses}
          disabled={loading}
          title="Refresh expenses"
        >
          <RefreshCw
            size={16}
            className={loading ? "expense-spinning" : ""}
          />
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="expense-message error">
          <AlertCircle size={17} />
          <span>{error}</span>
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="expense-message success">
          <CheckCircle size={17} />
          <span>{success}</span>
        </div>
      )}

      {/* ==========================================
          LANDLORD AND PROPERTY MANAGER:
          RECORD EXPENSE
      ========================================== */}

      {canRecordExpense && (
        <div className="expense-form-container">

          <h5>
            <Plus size={17} />
            Record New Expense
          </h5>

          <p className="expense-form-description">
            Record an expense you personally paid while handling this repair.
            The expense will be submitted for review and tracking.
          </p>

          <form onSubmit={handleCreateExpense}>

            <div className="expense-form-grid">

              <div className="expense-field expense-field-full">
                <label htmlFor="expense-description">
                  Description
                </label>

                <input
                  id="expense-description"
                  type="text"
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  placeholder="e.g. Replacement bathroom tap"
                  maxLength={500}
                  required
                />
              </div>

              <div className="expense-field">
                <label htmlFor="expense-category">
                  Category
                </label>

                <select
                  id="expense-category"
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value)
                  }
                >
                  <option value="materials">Materials</option>
                  <option value="labour">Labour</option>
                  <option value="transport">Transport</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="expense-field">
                <label htmlFor="expense-amount">
                  Amount
                </label>

                <input
                  id="expense-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(event) =>
                    setAmount(event.target.value)
                  }
                  placeholder="e.g. 800"
                  required
                />
              </div>

              <div className="expense-field">
                <label htmlFor="expense-currency">
                  Currency
                </label>

                <input
                  id="expense-currency"
                  type="text"
                  maxLength={3}
                  value={currency}
                  onChange={(event) =>
                    setCurrency(event.target.value.toUpperCase())
                  }
                  required
                />
              </div>

              <div className="expense-field">
                <label htmlFor="expense-date">
                  Expense Date
                </label>

                <input
                  id="expense-date"
                  type="date"
                  value={expenseDate}
                  onChange={(event) =>
                    setExpenseDate(event.target.value)
                  }
                  required
                />
              </div>

              <div className="expense-field expense-field-full">
                <label htmlFor="expense-payment-method">
                  Payment Method
                </label>

                <select
                  id="expense-payment-method"
                  value={paymentMethod}
                  onChange={(event) =>
                    setPaymentMethod(event.target.value)
                  }
                >
                  <option value="cash">Cash</option>
                  <option value="mobile_money">Mobile Money</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="card">Card</option>
                  <option value="other">Other</option>
                </select>
              </div>

            </div>

            <button
              type="submit"
              className="expense-submit-button"
              disabled={creating}
            >
              {creating ? (
                <>
                  <RefreshCw size={16} className="expense-spinning" />
                  Recording...
                </>
              ) : (
                <>
                  <Plus size={16} />
                  Record Expense
                </>
              )}
            </button>

          </form>
        </div>
      )}

      {/* ==========================================
          EXPENSE HISTORY
      ========================================== */}

      <div className="expense-history-container">

        <h5>
          <History size={17} />
          Expense History
        </h5>

        {loading ? (
          <div className="expense-state">
            <RefreshCw size={23} className="expense-spinning" />
            <p>Loading expenses...</p>
          </div>
        ) : expenses.length === 0 ? (
          <div className="expense-state">
            <Receipt size={30} />
            <p>No expenses have been recorded for this request.</p>
          </div>
        ) : (
          <div className="expense-list">

            {expenses.map((expense) => {
              const busy = processingExpenseId === expense.id;

              return (
                <article
                  className="expense-card"
                  key={expense.id}
                >

                  <div className="expense-card-header">
                    <div>
                      <h6>{expense.description}</h6>

                      <span className="expense-date">
                        {formatDate(expense.expense_date)}
                      </span>
                    </div>

                    <strong className="expense-amount">
                      {formatAmount(
                        expense.amount,
                        expense.currency
                      )}
                    </strong>
                  </div>

                  {/* EXPENSE STATUS */}

                  <div className="expense-badges">

                    <span className="expense-category">
                      {formatLabel(expense.category)}
                    </span>

                    <span
                      className={`expense-status ${expense.approval_status}`}
                    >
                      {formatLabel(expense.approval_status)}
                    </span>

                    <span
                      className={`expense-status payment-${expense.payment_status}`}
                    >
                      {formatLabel(expense.payment_status)}
                    </span>

                  </div>

                  {/* EXPENSE INFORMATION */}

                  <div className="expense-information">

                    <div>
                      <span>Paid by</span>
                      <strong>
                        {expense.paid_by_user_name ||
                          formatLabel(expense.paid_by_type)}
                      </strong>
                    </div>

                    <div>
                      <span>Payment method</span>
                      <strong>
                        {formatLabel(expense.payment_method)}
                      </strong>
                    </div>

                    <div>
                      <span>Recorded by</span>
                      <strong>
                        {expense.recorded_by_name || "Unknown"}
                      </strong>
                    </div>

                    <div>
                      <span>Recorded on</span>
                      <strong>
                        {formatDateTime(expense.recorded_at)}
                      </strong>
                    </div>

                    {expense.reviewed_by_name && (
                      <>
                        <div>
                          <span>Reviewed by</span>
                          <strong>{expense.reviewed_by_name}</strong>
                        </div>

                        <div>
                          <span>Reviewed on</span>
                          <strong>
                            {formatDateTime(expense.reviewed_at)}
                          </strong>
                        </div>
                      </>
                    )}

                    {expense.paid_recorded_by_name && (
                      <>
                        <div>
                          <span>Payment recorded by</span>
                          <strong>
                            {expense.paid_recorded_by_name}
                          </strong>
                        </div>

                        <div>
                          <span>Payment recorded on</span>
                          <strong>
                            {formatDateTime(expense.paid_at)}
                          </strong>
                        </div>
                      </>
                    )}

                    {expense.reimbursed_by_name && (
                      <>
                        <div>
                          <span>Reimbursement recorded by</span>
                          <strong>
                            {expense.reimbursed_by_name}
                          </strong>
                        </div>

                        <div>
                          <span>Reimbursement recorded on</span>
                          <strong>
                            {formatDateTime(expense.reimbursed_at)}
                          </strong>
                        </div>
                      </>
                    )}

                  </div>

                  {/* REJECTION REASON */}

                  {expense.rejection_reason && (
                    <div className="expense-rejection-reason">
                      <strong>Rejection reason</strong>
                      <p>{expense.rejection_reason}</p>
                    </div>
                  )}

                  {/* LANDLORD: APPROVE OR REJECT */}

                  {isLandlord &&
                    expense.approval_status === "pending" && (
                      <div className="expense-actions">

                        <button
                          type="button"
                          className="expense-approve-button"
                          disabled={busy}
                          onClick={() =>
                            handleReview(expense.id, "approve")
                          }
                        >
                          {busy ? (
                            <RefreshCw
                              size={15}
                              className="expense-spinning"
                            />
                          ) : (
                            <CheckCircle size={15} />
                          )}
                          Approve
                        </button>

                        <button
                          type="button"
                          className="expense-reject-button"
                          disabled={busy}
                          onClick={() =>
                            handleReview(expense.id, "reject")
                          }
                        >
                          <XCircle size={15} />
                          Reject
                        </button>

                      </div>
                    )}

                  {/* LANDLORD: REJECTION FORM */}

                  {isLandlord &&
                    rejectionExpenseId === expense.id && (
                      <div className="expense-rejection-form">

                        <label htmlFor={`rejection-${expense.id}`}>
                          Reason for rejection
                        </label>

                        <textarea
                          id={`rejection-${expense.id}`}
                          rows={3}
                          maxLength={1000}
                          value={rejectionReason}
                          onChange={(event) =>
                            setRejectionReason(event.target.value)
                          }
                          placeholder="Explain why this expense is being rejected..."
                        />

                        <div className="expense-rejection-controls">

                          <button
                            type="button"
                            className="expense-reject-button"
                            disabled={busy}
                            onClick={() =>
                              handleReview(expense.id, "reject")
                            }
                          >
                            {busy ? "Rejecting..." : "Confirm Rejection"}
                          </button>

                          <button
                            type="button"
                            className="expense-cancel-button"
                            onClick={closeRejectionForm}
                            disabled={busy}
                          >
                            Cancel
                          </button>

                        </div>
                      </div>
                    )}

                  {/* LANDLORD: MARK AS PAID */}

                  {isLandlord &&
                    expense.approval_status === "approved" &&
                    expense.payment_status === "unpaid" && (
                      <div className="expense-actions">

                        <button
                          type="button"
                          className="expense-settlement-button"
                          disabled={busy}
                          onClick={() =>
                            handleSettlement(expense.id, "paid")
                          }
                        >
                          <Wallet size={15} />
                          Mark as Paid
                        </button>

                      </div>
                    )}

                  {/* LANDLORD: RECORD REIMBURSEMENT */}

                  {isLandlord &&
                    expense.approval_status === "approved" &&
                    expense.payment_status === "paid" && (
                      <div className="expense-actions">

                        <button
                          type="button"
                          className="expense-reimburse-button"
                          disabled={busy}
                          onClick={() =>
                            handleSettlement(expense.id, "reimbursed")
                          }
                        >
                          <CheckCircle size={15} />
                          Record Reimbursement
                        </button>

                      </div>
                    )}

                  {busy && (
                    <p className="expense-processing">
                      Processing expense...
                    </p>
                  )}

                </article>
              );
            })}

          </div>
        )}
      </div>

    </section>
  );
}

export default MaintenanceExpenses;
