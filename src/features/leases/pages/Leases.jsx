
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    RefreshCw,
    FileText,
    CalendarDays,
    CheckCircle2,
    Clock3,
    XCircle,
    ArrowUpRight,
    Plus,
} from "lucide-react";

import { sendRequest } from "../../../services/authService";
import "./Leases.css";

function formatMoney(amount) {
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: "KES",
        maximumFractionDigits: 0,
    }).format(Number(amount || 0));
}

function formatDate(date) {
    if (!date) return "Not specified";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function getStatusClass(status) {
    return `lease-status lease-status-${status}`;
}

function Leases() {
    const navigate = useNavigate();

    const [leases, setLeases] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function fetchLeases() {
        try {
            setLoading(true);
            setError("");

            const data = await sendRequest("/leases?status=all");
            setLeases(data.leases || []);
        } catch (err) {
            setError(err.message || "Failed to load leases.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchLeases();
    }, []);

    const filteredLeases = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return leases.filter((lease) => {
            const matchesStatus =
                statusFilter === "all" || lease.status === statusFilter;

            const searchableText = [
                lease.tenant_name,
                lease.tenant_email,
                lease.property_name,
                lease.unit_number,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return (
                matchesStatus &&
                searchableText.includes(search)
            );
        });
    }, [leases, searchTerm, statusFilter]);

    const statistics = useMemo(() => {
        const active = leases.filter(
            (lease) => lease.status === "active"
        ).length;

        const scheduled = leases.filter(
            (lease) => lease.status === "scheduled"
        ).length;

        const ended = leases.filter(
            (lease) => lease.status === "ended"
        ).length;

        const cancelled = leases.filter(
            (lease) => lease.status === "cancelled"
        ).length;

        const activeMonthlyRent = leases
            .filter((lease) => lease.status === "active")
            .reduce(
                (total, lease) => total + Number(lease.monthly_rent || 0),
                0
            );

        return {
            total: leases.length,
            active,
            scheduled,
            ended,
            cancelled,
            activeMonthlyRent,
        };
    }, [leases]);

    return (
        <div className="leases-page">
            <div className="leases-header">
                <div>
                    <span className="leases-eyebrow">
                        PROPERTY MANAGEMENT
                    </span>

                    <h1>Leases</h1>

                    <p>
                        Manage and monitor your property rental agreements.
                    </p>
                </div>

                <div className="leases-header-actions">
                    <button
                        type="button"
                        className="leases-add-button"
                        onClick={() => navigate("/leases/add")}
                    >
                        <Plus size={18} />
                        Add Lease
                    </button>

                    <button
                        type="button"
                        className="leases-refresh-button"
                        onClick={fetchLeases}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>
            </div>

            <div className="leases-summary-grid">
                <div className="lease-summary-card">
                    <div className="lease-summary-icon">
                        <FileText size={21} />
                    </div>
                    <div>
                        <span>Total leases</span>
                        <h2>{statistics.total}</h2>
                    </div>
                </div>

                <div className="lease-summary-card">
                    <div className="lease-summary-icon active">
                        <CheckCircle2 size={21} />
                    </div>
                    <div>
                        <span>Active leases</span>
                        <h2>{statistics.active}</h2>
                    </div>
                </div>

                <div className="lease-summary-card">
                    <div className="lease-summary-icon scheduled">
                        <Clock3 size={21} />
                    </div>
                    <div>
                        <span>Scheduled leases</span>
                        <h2>{statistics.scheduled}</h2>
                    </div>
                </div>

                <div className="lease-summary-card">
                    <div className="lease-summary-icon ended">
                        <CalendarDays size={21} />
                    </div>
                    <div>
                        <span>Ended leases</span>
                        <h2>{statistics.ended}</h2>
                    </div>
                </div>

                <div className="lease-summary-card">
                    <div className="lease-summary-icon cancelled">
                        <XCircle size={21} />
                    </div>
                    <div>
                        <span>Cancelled leases</span>
                        <h2>{statistics.cancelled}</h2>
                    </div>
                </div>

                <div className="lease-summary-card lease-rent-card">
                    <div className="lease-summary-icon">
                        <span className="lease-currency-symbol">KSh</span>
                    </div>
                    <div>
                        <span>Active monthly rent</span>
                        <h2>{formatMoney(statistics.activeMonthlyRent)}</h2>
                    </div>
                </div>
            </div>

            <div className="leases-content">
                <div className="leases-toolbar">
                    <div className="leases-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search tenant, property or unit..."
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                        />
                    </div>

                    <select
                        className="leases-status-filter"
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value)
                        }
                    >
                        <option value="all">All statuses</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="active">Active</option>
                        <option value="ended">Ended</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>

                {error && (
                    <div className="leases-error">
                        <p>{error}</p>
                        <button type="button" onClick={fetchLeases}>
                            Try again
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="leases-message">
                        <RefreshCw size={22} className="leases-spinner" />
                        <p>Loading leases...</p>
                    </div>
                ) : !error && filteredLeases.length === 0 ? (
                    <div className="leases-empty">
                        <FileText size={35} />
                        <h3>No leases found</h3>
                        <p>
                            {leases.length === 0
                                ? "There are no leases to display yet."
                                : "Try changing your search or status filter."}
                        </p>
                    </div>
                ) : !error ? (
                    <div className="leases-table-wrapper">
                        <table className="leases-table">
                            <thead>
                                <tr>
                                    <th>Tenant</th>
                                    <th>Property / Unit</th>
                                    <th>Lease period</th>
                                    <th>Monthly rent</th>
                                    <th>Deposit</th>
                                    <th>Status</th>
                                    <th></th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredLeases.map((lease) => (
                                    <tr key={lease.lease_id}>
                                        <td>
                                            <div className="lease-tenant-name">
                                                {lease.tenant_name || "Unknown tenant"}
                                            </div>
                                            <div className="lease-tenant-email">
                                                {lease.tenant_email || "No email"}
                                            </div>
                                        </td>

                                        <td>
                                            <div className="lease-property-name">
                                                {lease.property_name || "Unknown property"}
                                            </div>
                                            <div className="lease-unit-number">
                                                Unit {lease.unit_number || "N/A"}
                                            </div>
                                        </td>

                                        <td>
                                            <div className="lease-date">
                                                {formatDate(lease.start_date)}
                                            </div>
                                            <div className="lease-date-end">
                                                to {formatDate(lease.end_date)}
                                            </div>
                                        </td>

                                        <td className="lease-money">
                                            {formatMoney(lease.monthly_rent)}
                                        </td>

                                        <td className="lease-money">
                                            {formatMoney(lease.deposit_amount)}
                                        </td>

                                        <td>
                                            <span className={getStatusClass(lease.status)}>
                                                {lease.status}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="lease-view-button"
                                                title="View lease details"
                                                onClick={() =>
                                                    navigate(`/leases/${lease.lease_id}`)
                                                }
                                            >
                                                <ArrowUpRight size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="leases-results-count">
                            Showing {filteredLeases.length} of {leases.length} leases
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
}

export default Leases;
