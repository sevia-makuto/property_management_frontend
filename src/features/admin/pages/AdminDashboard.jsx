
import { useEffect, useState } from "react";
import {
    Users,
    Building2,
    Home,
    UserRound,
    Wallet,
    CreditCard,
    TrendingUp,
    AlertCircle,
    Clock,
    CheckCircle,
    Activity,
    RefreshCw,
} from "lucide-react";

import { getAdminDashboard } from "../services/adminDashboardService";
import "./AdminDashboard.css";
import { Link } from "react-router-dom";

function formatMoney(value) {
    const amount = Number(value ?? 0);

    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: "KES",
        minimumFractionDigits: 2,
    }).format(Number.isFinite(amount) ? amount : 0);
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-KE", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function formatLabel(value) {
    if (!value) return "Unknown";

    return String(value)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function StatCard({ title, value, description, icon: Icon }) {
    return (
        <div className="admin-stat-card">
            <div className="admin-stat-content">
                <p>{title}</p>
                <h3>{value ?? 0}</h3>
                <span>{description}</span>
            </div>

            <div className="admin-stat-icon">
                <Icon size={23} />
            </div>
        </div>
    );
}

function FinancialCard({ title, value, icon: Icon }) {
    return (
        <div className="admin-financial-card">
            <div className="admin-financial-heading">
                <span>{title}</span>
                <Icon size={20} />
            </div>

            <h3>{formatMoney(value)}</h3>
        </div>
    );
}

function AdminDashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadDashboard() {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminDashboard();

            // Supports both direct responses and wrapped API responses.
            const data =
                response?.dashboard ??
                response?.data?.dashboard ??
                response?.data ??
                response;

            if (!data || !data.overview) {
                throw new Error(
                    "The dashboard response did not contain the expected data."
                );
            }

            setDashboard(data);
        } catch (err) {
            setError(
                err.message || "Unable to load the administrator dashboard."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDashboard();
    }, []);

    if (loading) {
        return (
            <div className="admin-dashboard-state">
                <RefreshCw className="admin-loading-icon" size={28} />
                <p>Loading administrator dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-dashboard-error">
                <AlertCircle size={25} />

                <div>
                    <h3>Unable to load dashboard</h3>
                    <p>{error}</p>

                    <button onClick={loadDashboard}>
                        <RefreshCw size={16} />
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    const overview = dashboard.overview ?? {};
    const users = overview.users ?? {};
    const properties = overview.properties ?? {};
    const units = overview.units ?? {};
    const tenants = overview.tenants ?? {};
    const financials = dashboard.financials ?? {};
    const support = dashboard.support ?? {};

    const payments = dashboard.recent_payments ?? [];
    const activities = dashboard.recent_activities ?? [];

    return (
        <div className="admin-dashboard">
            <div className="admin-dashboard-header">
                <div>
                    <span className="admin-eyebrow">
                        PLATFORM ADMINISTRATION
                    </span>

                    <h1>Administrator Dashboard</h1>

                    <p>
                        Monitor platform activity, users, properties,
                        finances and support.
                    </p>
                </div>

                <button
                    className="admin-refresh-button"
                    onClick={loadDashboard}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>
            {/* ADMIN QUICK ACTIONS */}

<section className="admin-dashboard-section">
    <div className="admin-section-heading">
        <div>
            <h2>Administration</h2>
            <p>Manage platform accounts and invitations</p>
        </div>
    </div>

    <div className="admin-quick-actions">
        <Link to="/admin/users" className="admin-quick-action">
            <div className="admin-quick-action-icon">
                <Users size={23} />
            </div>

            <div>
                <h3>User Management</h3>
                <p>View users, manage accounts and control account access.</p>
            </div>

            <span className="admin-quick-action-arrow">→</span>
        </Link>
    </div>
</section>

            {/* PLATFORM OVERVIEW */}

            <section className="admin-dashboard-section">
                <div className="admin-section-heading">
                    <div>
                        <h2>Platform overview</h2>
                        <p>Current platform statistics</p>
                    </div>
                </div>

                <div className="admin-stat-grid">
                    <StatCard
                        title="Total Users"
                        value={users.total}
                        description={`${users.active ?? 0} active accounts`}
                        icon={Users}
                    />

                    <StatCard
                        title="Properties"
                        value={properties.total}
                        description={`${properties.active ?? 0} active properties`}
                        icon={Building2}
                    />

                    <StatCard
                        title="Total Units"
                        value={units.total}
                        description={`${units.occupied ?? 0} occupied units`}
                        icon={Home}
                    />

                    <StatCard
                        title="Tenants"
                        value={tenants.total_accounts}
                        description={`${tenants.total_profiles ?? 0} tenant profiles`}
                        icon={UserRound}
                    />
                </div>
            </section>

            {/* USER BREAKDOWN */}

            <section className="admin-dashboard-section">
                <div className="admin-section-heading">
                    <div>
                        <h2>User accounts</h2>
                        <p>Breakdown by account role</p>
                    </div>
                </div>

                <div className="admin-user-breakdown">
                    <div>
                        <span>Landlords</span>
                        <strong>{users.landlords ?? 0}</strong>
                    </div>

                    <div>
                        <span>Property Managers</span>
                        <strong>{users.managers ?? 0}</strong>
                    </div>

                    <div>
                        <span>Tenants</span>
                        <strong>{users.tenants ?? 0}</strong>
                    </div>

                    <div>
                        <span>Platform Admins</span>
                        <strong>{users.platform_admins ?? 0}</strong>
                    </div>

                    <div>
                        <span>Inactive Accounts</span>
                        <strong>{users.inactive ?? 0}</strong>
                    </div>
                </div>
            </section>

            {/* UNIT STATUS */}

            <section className="admin-dashboard-section">
                <div className="admin-section-heading">
                    <div>
                        <h2>Unit status</h2>
                        <p>Current property unit distribution</p>
                    </div>
                </div>

                <div className="admin-user-breakdown">
                    <div>
                        <span>Active</span>
                        <strong>{units.active ?? 0}</strong>
                    </div>

                    <div>
                        <span>Vacant</span>
                        <strong>{units.vacant ?? 0}</strong>
                    </div>

                    <div>
                        <span>Occupied</span>
                        <strong>{units.occupied ?? 0}</strong>
                    </div>

                    <div>
                        <span>Maintenance</span>
                        <strong>{units.maintenance ?? 0}</strong>
                    </div>

                    <div>
                        <span>Inactive</span>
                        <strong>{units.inactive ?? 0}</strong>
                    </div>
                </div>
            </section>

            {/* FINANCIAL OVERVIEW */}

            <section className="admin-dashboard-section">
                <div className="admin-section-heading">
                    <div>
                        <h2>Financial overview</h2>
                        <p>Platform-wide rent and payment figures</p>
                    </div>
                </div>

                <div className="admin-financial-grid">
                    <FinancialCard
                        title="Rent Charged"
                        value={financials.total_rent_charged}
                        icon={Wallet}
                    />

                    <FinancialCard
                        title="Payments Allocated"
                        value={financials.net_payments_allocated}
                        icon={CreditCard}
                    />

                    <FinancialCard
                        title="Credit Applied"
                        value={financials.credit_applied}
                        icon={TrendingUp}
                    />

                    <FinancialCard
                        title="Outstanding Rent"
                        value={financials.outstanding_rent}
                        icon={AlertCircle}
                    />

                    <FinancialCard
                        title="Available Credit"
                        value={financials.available_credit}
                        icon={Wallet}
                    />

                    <FinancialCard
                        title="Net Payable"
                        value={financials.net_payable}
                        icon={TrendingUp}
                    />
                </div>
            </section>

            {/* SUPPORT OVERVIEW */}

            <section className="admin-dashboard-section">
                <div className="admin-section-heading">
                    <div>
                        <h2>Help and support</h2>
                        <p>Platform support ticket status</p>
                    </div>
                </div>

                <div className="admin-support-grid">
                    <div>
                        <Clock size={21} />
                        <span>Open</span>
                        <strong>{support.open ?? 0}</strong>
                    </div>

                    <div>
                        <Activity size={21} />
                        <span>In Progress</span>
                        <strong>{support.in_progress ?? 0}</strong>
                    </div>

                    <div>
                        <Users size={21} />
                        <span>Waiting for User</span>
                        <strong>{support.waiting_for_user ?? 0}</strong>
                    </div>

                    <div>
                        <CheckCircle size={21} />
                        <span>Resolved</span>
                        <strong>{support.resolved ?? 0}</strong>
                    </div>

                    <div>
                        <CheckCircle size={21} />
                        <span>Closed</span>
                        <strong>{support.closed ?? 0}</strong>
                    </div>

                    <div className="admin-urgent-support">
                        <AlertCircle size={21} />
                        <span>Urgent Open</span>
                        <strong>{support.urgent_open ?? 0}</strong>
                    </div>
                </div>
            </section>

            {/* RECENT PAYMENTS */}

            <section className="admin-dashboard-section">
                <div className="admin-section-heading">
                    <div>
                        <h2>Recent payments</h2>
                        <p>Latest recorded payment transactions</p>
                    </div>
                </div>

                <div className="admin-table-container">
                    {payments.length === 0 ? (
                        <p className="admin-empty-state">
                            No recent payments found.
                        </p>
                    ) : (
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Tenant</th>
                                    <th>Property</th>
                                    <th>Amount</th>
                                    <th>Method</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {payments.map((payment) => (
                                    <tr key={payment.id}>
                                        <td>
                                            <strong>
                                                {payment.tenant_name || "Unknown"}
                                            </strong>
                                            <small>
                                                {payment.tenant_email || ""}
                                            </small>
                                        </td>

                                        <td>
                                            {payment.property_name || "—"}
                                        </td>

                                        <td className="admin-money">
                                            {formatMoney(payment.amount)}
                                        </td>

                                        <td>
                                            {formatLabel(payment.payment_method)}
                                        </td>

                                        <td>
                                            <span className={`admin-status status-${String(
                                                payment.status || "unknown"
                                            ).toLowerCase()}`}>
                                                {formatLabel(payment.status)}
                                            </span>
                                        </td>

                                        <td>
                                            {formatDate(
                                                payment.payment_date ||
                                                payment.created_at
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </section>

            {/* RECENT AUDIT ACTIVITY */}

            <section className="admin-dashboard-section">
                <div className="admin-section-heading">
                    <div>
                        <h2>Recent platform activities</h2>
                        <p>Latest recorded audit events</p>
                    </div>
                </div>

                <div className="admin-activity-list">
                    {activities.length === 0 ? (
                        <p className="admin-empty-state">
                            No recent activities found.
                        </p>
                    ) : (
                        activities.map((activity) => (
                            <div
                                className="admin-activity-item"
                                key={activity.id}
                            >
                                <div className="admin-activity-icon">
                                    <Activity size={18} />
                                </div>

                                <div className="admin-activity-details">
                                    <strong>
                                        {formatLabel(activity.action)}
                                    </strong>

                                    <p>
                                        {activity.performed_by ||
                                            activity.performed_by_email ||
                                            "System user"}
                                        {" · "}
                                        {formatLabel(activity.performed_by_role)}
                                    </p>

                                    <span>
                                        {formatLabel(activity.entity_type)}
                                        {activity.entity_id
                                            ? ` · ${activity.entity_id}`
                                            : ""}
                                    </span>
                                </div>

                                <time>
                                    {formatDate(activity.created_at)}
                                </time>
                            </div>
                        ))
                    )}
                </div>
            </section>

            <div className="admin-dashboard-footer">
                Last generated: {formatDate(dashboard.generated_at)}
            </div>
        </div>
    );
}

export default AdminDashboard;
