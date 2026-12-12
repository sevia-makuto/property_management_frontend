
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Search,
    RefreshCw,
    MessageSquare,
    Inbox,
    Clock3,
    CheckCircle2,
    AlertCircle,
    Headphones,
    ChevronRight,
} from "lucide-react";

import { useAuth } from "../../auth/context/AuthContext";

import {
    getAdminSupportTickets,
    getAdminSupportTicket,
    sendSupportMessage,
    updateSupportTicketStatus,
} from "../services/supportService";

import TicketConversation from "../components/TicketConversation";

import "./AdminSupport.css";

const STATUSES = [
    "open",
    "in_progress",
    "waiting_for_user",
    "resolved",
    "closed",
];

const PRIORITIES = ["low", "normal", "high", "urgent"];

function unwrap(response) {
    return response?.data ?? response;
}

function extractTickets(response) {
    const payload = unwrap(response);

    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.tickets)) return payload.tickets;
    if (Array.isArray(payload?.data?.tickets)) return payload.data.tickets;
    if (Array.isArray(payload?.data)) return payload.data;

    return [];
}

function extractTicketDetails(response) {
    const payload = unwrap(response);

    return {
        ticket:
            payload?.ticket ||
            payload?.data?.ticket ||
            (payload?.id ? payload : null),
        messages:
            payload?.messages ||
            payload?.ticket?.messages ||
            payload?.data?.messages ||
            [],
    };
}

function humanize(value) {
    if (!value) return "Not specified";

    return value
        .replaceAll("_", " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDate(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function AdminSupport() {
    const { user } = useAuth();

    const [tickets, setTickets] = useState([]);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [messages, setMessages] = useState([]);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");

    const [message, setMessage] = useState("");

    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [sending, setSending] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadTickets = useCallback(async (showLoader = true) => {
        if (showLoader) {
            setLoading(true);
        } else {
            setRefreshing(true);
        }

        setError("");

        try {
            const response = await getAdminSupportTickets({
                limit: 100,
                offset: 0,
            });

            setTickets(extractTickets(response));
        } catch (requestError) {
            setError(
                requestError.message ||
                    "Unable to load support tickets."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadTickets();
    }, [loadTickets]);

    async function openTicket(ticketId) {
        setDetailsLoading(true);
        setError("");
        setSuccess("");
        setMessage("");

        try {
            const response = await getAdminSupportTicket(ticketId);
            const result = extractTicketDetails(response);

            if (!result.ticket) {
                throw new Error("Ticket details could not be found.");
            }

            setSelectedTicket(result.ticket);
            setMessages(
                Array.isArray(result.messages) ? result.messages : []
            );
        } catch (requestError) {
            setError(
                requestError.message ||
                    "Unable to open this support ticket."
            );
        } finally {
            setDetailsLoading(false);
        }
    }

    async function handleReply(event) {
        event.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage || !selectedTicket || sending) return;

        if (selectedTicket.status === "closed") {
            setError("Closed tickets cannot receive replies.");
            return;
        }

        setSending(true);
        setError("");
        setSuccess("");

        try {
            await sendSupportMessage(
                selectedTicket.id,
                trimmedMessage
            );

            setMessage("");
            setSuccess("Your reply has been sent.");

            await openTicket(selectedTicket.id);
            await loadTickets(false);
        } catch (requestError) {
            setError(
                requestError.message ||
                    "Unable to send the reply."
            );
        } finally {
            setSending(false);
        }
    }

    async function handleStatusChange(event) {
        const newStatus = event.target.value;

        if (!selectedTicket || updatingStatus) return;

        setUpdatingStatus(true);
        setError("");
        setSuccess("");

        try {
            await updateSupportTicketStatus(
                selectedTicket.id,
                newStatus
            );

            setSelectedTicket((current) => ({
                ...current,
                status: newStatus,
            }));

            setSuccess("Ticket status updated successfully.");

            await loadTickets(false);
        } catch (requestError) {
            setError(
                requestError.message ||
                    "Unable to update the ticket status."
            );
        } finally {
            setUpdatingStatus(false);
        }
    }

    const filteredTickets = useMemo(() => {
        const query = search.trim().toLowerCase();

        return tickets.filter((ticket) => {
            const matchesSearch =
                !query ||
                String(ticket.ticket_number || "")
                    .toLowerCase()
                    .includes(query) ||
                String(ticket.subject || "")
                    .toLowerCase()
                    .includes(query) ||
                String(ticket.description || "")
                    .toLowerCase()
                    .includes(query);

            const matchesStatus =
                statusFilter === "all" ||
                ticket.status === statusFilter;

            const matchesPriority =
                priorityFilter === "all" ||
                ticket.priority === priorityFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority
            );
        });
    }, [tickets, search, statusFilter, priorityFilter]);

    const statistics = useMemo(() => ({
        total: tickets.length,
        open: tickets.filter((ticket) => ticket.status === "open").length,
        inProgress: tickets.filter(
            (ticket) => ticket.status === "in_progress"
        ).length,
        waiting: tickets.filter(
            (ticket) => ticket.status === "waiting_for_user"
        ).length,
        resolved: tickets.filter(
            (ticket) =>
                ticket.status === "resolved" ||
                ticket.status === "closed"
        ).length,
    }), [tickets]);

    return (
        <div className="admin-support-page">
            <header className="admin-support-header">
                <div>
                    <span className="admin-support-overline">
                        PLATFORM ADMINISTRATION
                    </span>

                    <h1>Support management</h1>

                    <p>
                        Manage customer requests and communicate with
                        Manageasy users.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-support-refresh"
                    onClick={() => loadTickets(false)}
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "admin-support-spin" : ""}
                    />
                    Refresh
                </button>
            </header>

            {error && (
                <div className="admin-support-alert admin-support-alert-error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="admin-support-alert admin-support-alert-success">
                    <CheckCircle2 size={18} />
                    {success}
                </div>
            )}

            <section className="admin-support-stats">
                <div className="admin-support-stat">
                    <span className="admin-stat-icon">
                        <Inbox size={20} />
                    </span>
                    <div>
                        <small>Total tickets</small>
                        <strong>{statistics.total}</strong>
                    </div>
                </div>

                <div className="admin-support-stat">
                    <span className="admin-stat-icon stat-open">
                        <MessageSquare size={20} />
                    </span>
                    <div>
                        <small>Open</small>
                        <strong>{statistics.open}</strong>
                    </div>
                </div>

                <div className="admin-support-stat">
                    <span className="admin-stat-icon stat-progress">
                        <Clock3 size={20} />
                    </span>
                    <div>
                        <small>In progress</small>
                        <strong>{statistics.inProgress}</strong>
                    </div>
                </div>

                <div className="admin-support-stat">
                    <span className="admin-stat-icon stat-waiting">
                        <Headphones size={20} />
                    </span>
                    <div>
                        <small>Waiting for user</small>
                        <strong>{statistics.waiting}</strong>
                    </div>
                </div>

                <div className="admin-support-stat">
                    <span className="admin-stat-icon stat-resolved">
                        <CheckCircle2 size={20} />
                    </span>
                    <div>
                        <small>Resolved / closed</small>
                        <strong>{statistics.resolved}</strong>
                    </div>
                </div>
            </section>

            <section className="admin-support-workspace">
                <div className="admin-support-list-panel">
                    <div className="admin-support-list-heading">
                        <div>
                            <h2>Support tickets</h2>
                            <p>{filteredTickets.length} tickets found</p>
                        </div>
                    </div>

                    <div className="admin-support-filters">
                        <div className="admin-support-search">
                            <Search size={17} />
                            <input
                                type="search"
                                placeholder="Search tickets..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                        </div>

                        <div className="admin-support-filter-row">
                            <select
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(event.target.value)
                                }
                                aria-label="Filter by status"
                            >
                                <option value="all">All statuses</option>
                                {STATUSES.map((status) => (
                                    <option value={status} key={status}>
                                        {humanize(status)}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={priorityFilter}
                                onChange={(event) =>
                                    setPriorityFilter(event.target.value)
                                }
                                aria-label="Filter by priority"
                            >
                                <option value="all">All priorities</option>
                                {PRIORITIES.map((priority) => (
                                    <option value={priority} key={priority}>
                                        {humanize(priority)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="admin-support-ticket-list">
                        {loading ? (
                            <div className="admin-support-list-state">
                                Loading tickets...
                            </div>
                        ) : filteredTickets.length === 0 ? (
                            <div className="admin-support-list-state">
                                <Inbox size={28} />
                                <strong>No tickets found</strong>
                                <p>
                                    Try changing your search or filters.
                                </p>
                            </div>
                        ) : (
                            filteredTickets.map((ticket) => (
                                <button
                                    type="button"
                                    key={ticket.id}
                                    className={`admin-support-ticket-row ${
                                        selectedTicket?.id === ticket.id
                                            ? "selected"
                                            : ""
                                    }`}
                                    onClick={() => openTicket(ticket.id)}
                                >
                                    <div className="admin-ticket-row-top">
                                        <strong>
                                            {ticket.ticket_number || ticket.id}
                                        </strong>

                                        <span
                                            className={`admin-ticket-status status-${ticket.status}`}
                                        >
                                            {humanize(ticket.status)}
                                        </span>
                                    </div>

                                    <h3>{ticket.subject}</h3>

                                    <p>
                                        {ticket.description || "No description"}
                                    </p>

                                    <div className="admin-ticket-row-bottom">
                                        <span>
                                            {humanize(ticket.category)}
                                        </span>
                                        <span
                                            className={`admin-ticket-priority priority-${ticket.priority}`}
                                        >
                                            {humanize(ticket.priority)}
                                        </span>
                                        <span>
                                            {formatDate(ticket.created_at)}
                                        </span>
                                    </div>

                                    <ChevronRight
                                        className="admin-ticket-chevron"
                                        size={17}
                                    />
                                </button>
                            ))
                        )}
                    </div>
                </div>

                <div className="admin-support-detail-panel">
                    {!selectedTicket && !detailsLoading ? (
                        <div className="admin-support-detail-empty">
                            <span>
                                <MessageSquare size={30} />
                            </span>
                            <h2>Select a support ticket</h2>
                            <p>
                                Choose a ticket from the list to review its
                                details and communicate with the user.
                            </p>
                        </div>
                    ) : detailsLoading ? (
                        <div className="admin-support-detail-empty">
                            <div className="admin-support-loader" />
                            <p>Loading ticket details...</p>
                        </div>
                    ) : (
                        <>
                            <div className="admin-support-detail-header">
                                <div>
                                    <span className="admin-support-overline">
                                        {selectedTicket.ticket_number ||
                                            selectedTicket.id}
                                    </span>
                                    <h2>{selectedTicket.subject}</h2>
                                    <p>
                                        Submitted{" "}
                                        {formatDate(selectedTicket.created_at)}
                                    </p>
                                </div>
                            </div>

                            <div className="admin-support-detail-controls">
                                <label htmlFor="admin-ticket-status">
                                    Ticket status
                                </label>

                                <select
                                    id="admin-ticket-status"
                                    value={selectedTicket.status}
                                    onChange={handleStatusChange}
                                    disabled={updatingStatus}
                                >
                                    {STATUSES.map((status) => (
                                        <option value={status} key={status}>
                                            {humanize(status)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="admin-support-user-description">
                                <span>USER'S ISSUE</span>
                                <p>{selectedTicket.description}</p>
                            </div>

                            <TicketConversation
                                messages={messages}
                                currentUserId={user?.id ?? user?.user_id}
                                message={message}
                                setMessage={setMessage}
                                onSubmit={handleReply}
                                sending={sending}
                                canReply={selectedTicket.status !== "closed"}
                            />
                        </>
                    )}
                </div>
            </section>
        </div>
    );
}

export default AdminSupport;
