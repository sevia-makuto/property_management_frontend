
import { useEffect, useState } from "react";

import {
    Activity,
    AlertCircle,
    Building2,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock3,
    History,
    RefreshCw,
    Search,
    UserRound,
} from "lucide-react";

import { getAuditLogs } from "../services/auditService";

import "./AuditLogs.css";

const ACTIONS = [
    { value: "PROPERTY_CREATED", label: "Property created" },
    { value: "PROPERTY_UPDATED", label: "Property updated" },
    { value: "PROPERTY_ARCHIVED", label: "Property archived" },
    { value: "PROPERTY_RESTORED", label: "Property restored" },
    { value: "MANAGER_ASSIGNED", label: "Manager assigned" },
    { value: "MANAGER_REVOKED", label: "Manager revoked" },
];

function formatAction(action) {
    if (!action) return "Unknown action";

    return action
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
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

function describeAction(log) {
    const details = log.details || {};
    const propertyName =
        log.property_name ||
        details.propertyName ||
        "a property";

    switch (log.action) {
        case "PROPERTY_CREATED":
            return `Created property ${propertyName}`;

        case "PROPERTY_UPDATED": {
            const changes = details.changes || {};
            const fields = Object.keys(changes);

            return fields.length
                ? `Updated ${fields.join(", ")} for ${propertyName}`
                : `Updated ${propertyName}`;
        }

        case "PROPERTY_ARCHIVED":
            return `Archived property ${propertyName}`;

        case "PROPERTY_RESTORED":
            return `Restored property ${propertyName}`;

        case "MANAGER_ASSIGNED":
            return `Assigned ${details.managerName || "a manager"} to ${propertyName}`;

        case "MANAGER_REVOKED":
            return `Revoked ${details.managerName || "a manager"} from ${propertyName}`;

        default:
            return formatAction(log.action);
    }
}

function AuditLogs() {
    const [logs, setLogs] = useState([]);

    const [search, setSearch] = useState("");
    const [action, setAction] = useState("");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadLogs(options = {}) {
        const nextPage = options.page ?? page;

        const filters = {
            q: options.q ?? search,
            action: options.action ?? action,
            from: options.from ?? from,
            to: options.to ?? to,
            page: nextPage,
            limit: 20,
        };

        try {
            setLoading(true);
            setError("");

            const response = await getAuditLogs(filters);

            if (!Array.isArray(response?.auditLogs)) {
                throw new Error(
                    "The server returned an unexpected audit history response."
                );
            }

            setLogs(response.auditLogs);

            setPagination(
                response.pagination || {
                    page: nextPage,
                    limit: 20,
                    total: response.auditLogs.length,
                    totalPages: 1,
                }
            );

            setPage(nextPage);

        } catch (err) {
            setError(
                err.message || "Unable to retrieve audit history."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadLogs({
            page: 1,
            q: "",
            action: "",
            from: "",
            to: "",
        });
    }, []);

    function handleSearch(event) {
        event.preventDefault();

        loadLogs({
            page: 1,
            q: search,
            action,
            from,
            to,
        });
    }

    function handleReset() {
        setSearch("");
        setAction("");
        setFrom("");
        setTo("");

        loadLogs({
            page: 1,
            q: "",
            action: "",
            from: "",
            to: "",
        });
    }

    const propertyEvents = logs.filter(
        (log) => log.entity_type === "property"
    ).length;

    const managerEvents = logs.filter(
        (log) => log.entity_type === "property_manager_assignment"
    ).length;

    return (
        <div className="audit-page">

            <div className="audit-header">
                <div>
                    <span className="audit-eyebrow">
                        PLATFORM ACTIVITY
                    </span>

                    <h1>Audit History</h1>

                    <p>
                        Track important actions and changes across
                        your property management activities.
                    </p>
                </div>

                <button
                    type="button"
                    className="audit-refresh"
                    onClick={() => loadLogs({ page })}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "audit-spinning" : ""}
                    />
                    Refresh
                </button>
            </div>

            <div className="audit-summary">

                <div className="audit-summary-card">
                    <div className="audit-summary-icon">
                        <History size={21} />
                    </div>

                    <div>
                        <span>Total matching records</span>
                        <strong>{pagination.total}</strong>
                    </div>
                </div>

                <div className="audit-summary-card">
                    <div className="audit-summary-icon property">
                        <Building2 size={21} />
                    </div>

                    <div>
                        <span>Property events on this page</span>
                        <strong>{propertyEvents}</strong>
                    </div>
                </div>

                <div className="audit-summary-card">
                    <div className="audit-summary-icon manager">
                        <UserRound size={21} />
                    </div>

                    <div>
                        <span>Manager events on this page</span>
                        <strong>{managerEvents}</strong>
                    </div>
                </div>

            </div>

            <section className="audit-panel">

                <div className="audit-panel-heading">
                    <div>
                        <h2>Activity records</h2>
                        <p>
                            Search and filter recorded platform activity.
                        </p>
                    </div>
                </div>

                <form
                    className="audit-filters"
                    onSubmit={handleSearch}
                >
                    <div className="audit-search">
                        <Search size={18} />

                        <input
                            type="search"
                            placeholder="Search user, action or property..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <select
                        value={action}
                        onChange={(event) =>
                            setAction(event.target.value)
                        }
                        aria-label="Filter by action"
                    >
                        <option value="">All actions</option>

                        {ACTIONS.map((item) => (
                            <option
                                key={item.value}
                                value={item.value}
                            >
                                {item.label}
                            </option>
                        ))}
                    </select>

                    <label className="audit-date-filter">
                        <CalendarDays size={16} />

                        <input
                            type="date"
                            aria-label="Start date"
                            value={from}
                            max={to || undefined}
                            onChange={(event) =>
                                setFrom(event.target.value)
                            }
                        />
                    </label>

                    <label className="audit-date-filter">
                        <CalendarDays size={16} />

                        <input
                            type="date"
                            aria-label="End date"
                            value={to}
                            min={from || undefined}
                            onChange={(event) =>
                                setTo(event.target.value)
                            }
                        />
                    </label>

                    <button
                        type="submit"
                        className="audit-search-button"
                        disabled={loading}
                    >
                        <Search size={16} />
                        Search
                    </button>

                    <button
                        type="button"
                        className="audit-reset-button"
                        onClick={handleReset}
                        disabled={loading}
                    >
                        Reset
                    </button>
                </form>

                {error && (
                    <div className="audit-message error">
                        <AlertCircle size={19} />
                        <span>{error}</span>
                    </div>
                )}

                <div className="audit-table-container">

                    {loading ? (
                        <div className="audit-state">
                            <RefreshCw
                                size={25}
                                className="audit-spinning"
                            />
                            <p>Loading audit history...</p>
                        </div>
                    ) : logs.length === 0 ? (
                        <div className="audit-state">
                            <Activity size={30} />

                            <h3>No activity records found</h3>

                            <p>
                                Try changing your search or filters.
                            </p>
                        </div>
                    ) : (
                        <table className="audit-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Action</th>
                                    <th>Description</th>
                                    <th>Property</th>
                                    <th>Date and time</th>
                                    <th>Details</th>
                                </tr>
                            </thead>

                            <tbody>
                                {logs.map((log) => (
                                    <tr key={log.id}>
                                        <td>
                                            <div className="audit-user">
                                                <div className="audit-avatar">
                                                    {(log.user_name || "S")
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </div>

                                                <div>
                                                    <strong>
                                                        {log.user_name}
                                                    </strong>

                                                    <span>
                                                        {log.user_email || "System event"}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="audit-action">
                                                {formatAction(log.action)}
                                            </span>
                                        </td>

                                        <td className="audit-description">
                                            {describeAction(log)}
                                        </td>

                                        <td>
                                            {log.property_name || "—"}
                                        </td>

                                        <td>
                                            <span className="audit-date">
                                                <Clock3 size={14} />
                                                {formatDate(log.created_at)}
                                            </span>
                                        </td>

                                        <td>
                                            <details className="audit-details">
                                                <summary>View</summary>

                                                <pre>
                                                    {JSON.stringify(
                                                        log.details || {},
                                                        null,
                                                        2
                                                    )}
                                                </pre>
                                            </details>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                </div>

                <div className="audit-footer">
                    <span>
                        Showing {logs.length} of {pagination.total} records
                    </span>

                    <div className="audit-pagination">
                        <button
                            type="button"
                            onClick={() =>
                                loadLogs({ page: page - 1 })
                            }
                            disabled={loading || page <= 1}
                            aria-label="Previous page"
                        >
                            <ChevronLeft size={17} />
                        </button>

                        <span>
                            Page {pagination.page || page} of{" "}
                            {Math.max(1, pagination.totalPages)}
                        </span>

                        <button
                            type="button"
                            onClick={() =>
                                loadLogs({ page: page + 1 })
                            }
                            disabled={
                                loading ||
                                page >= pagination.totalPages
                            }
                            aria-label="Next page"
                        >
                            <ChevronRight size={17} />
                        </button>
                    </div>
                </div>

            </section>
        </div>
    );
}

export default AuditLogs;
