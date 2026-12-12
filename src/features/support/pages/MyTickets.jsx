import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    RefreshCw,
    Search,
    Ticket,
    MessageCircle,
    Clock3,
    CheckCircle2,
    AlertCircle,
    Plus,
} from "lucide-react";

import { getMySupportTickets } from "../services/supportService";
import TicketCard from "../components/TicketCard";

import "./MyTickets.css";

const FILTERS = [
    { value: "all", label: "All tickets" },
    { value: "open", label: "Open" },
    { value: "in_progress", label: "In progress" },
    { value: "waiting_for_user", label: "Awaiting response" },
    { value: "resolved", label: "Resolved" },
    { value: "closed", label: "Closed" },
];

function extractTickets(response) {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.tickets)) return response.tickets;
    if (Array.isArray(response?.data?.tickets)) {
        return response.data.tickets;
    }
    if (Array.isArray(response?.data)) return response.data;

    return [];
}

function MyTickets() {
    const [tickets, setTickets] = useState([]);
    const [activeFilter, setActiveFilter] = useState("all");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const loadTickets = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError("");

        try {
            const response = await getMySupportTickets({
                limit: 100,
                offset: 0,
            });

            setTickets(extractTickets(response));
        } catch (requestError) {
            setError(
                requestError.message ||
                    "We could not load your support tickets."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadTickets();
    }, [loadTickets]);

    const counts = useMemo(() => {
        const result = { all: tickets.length };

        FILTERS.forEach((filter) => {
            if (filter.value !== "all") {
                result[filter.value] = tickets.filter(
                    (ticket) => ticket.status === filter.value
                ).length;
            }
        });

        return result;
    }, [tickets]);

    const filteredTickets = useMemo(() => {
        const query = search.trim().toLowerCase();

        return tickets.filter((ticket) => {
            const matchesStatus =
                activeFilter === "all" ||
                ticket.status === activeFilter;

            const searchableText = [
                ticket.ticket_number,
                ticket.subject,
                ticket.description,
                ticket.category,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return matchesStatus && searchableText.includes(query);
        });
    }, [tickets, activeFilter, search]);

    const summary = useMemo(() => ({
        open: tickets.filter((ticket) =>
            ["open", "in_progress", "waiting_for_user"].includes(
                ticket.status
            )
        ).length,
        resolved: tickets.filter(
            (ticket) => ticket.status === "resolved"
        ).length,
        closed: tickets.filter(
            (ticket) => ticket.status === "closed"
        ).length,
    }), [tickets]);

    return (
        <div className="my-tickets-page">
            <div className="my-tickets-breadcrumb">
                <Link to="/help">
                    <ArrowLeft size={16} />
                    Support Centre
                </Link>
                <span>/</span>
                <span>My Tickets</span>
            </div>

            <section className="my-tickets-heading">
                <div>
                    <span className="support-overline">
                        SUPPORT ACTIVITY
                    </span>
                    <h1>My support tickets</h1>
                    <p>
                        Keep track of your requests and conversations
                        with the Manageasy support team.
                    </p>
                </div>

                <div className="my-tickets-heading-actions">
                    <button
                        type="button"
                        className="tickets-refresh-button"
                        onClick={() => loadTickets(true)}
                        disabled={loading || refreshing}
                    >
                        <RefreshCw
                            size={16}
                            className={refreshing ? "refresh-spinning" : ""}
                        />
                        Refresh
                    </button>

                    <Link to="/help" className="tickets-new-button">
                        <Plus size={17} />
                        New ticket
                    </Link>
                </div>
            </section>

            <section className="my-tickets-summary">
                <div className="ticket-summary-card">
                    <span className="ticket-summary-icon summary-total">
                        <Ticket size={20} />
                    </span>
                    <div>
                        <small>Total requests</small>
                        <strong>{tickets.length}</strong>
                    </div>
                </div>

                <div className="ticket-summary-card">
                    <span className="ticket-summary-icon summary-open">
                        <Clock3 size={20} />
                    </span>
                    <div>
                        <small>Active requests</small>
                        <strong>{summary.open}</strong>
                    </div>
                </div>

                <div className="ticket-summary-card">
                    <span className="ticket-summary-icon summary-resolved">
                        <CheckCircle2 size={20} />
                    </span>
                    <div>
                        <small>Resolved</small>
                        <strong>{summary.resolved}</strong>
                    </div>
                </div>

                <div className="ticket-summary-card">
                    <span className="ticket-summary-icon summary-closed">
                        <MessageCircle size={20} />
                    </span>
                    <div>
                        <small>Closed</small>
                        <strong>{summary.closed}</strong>
                    </div>
                </div>
            </section>

            <section className="my-tickets-content">
                <div className="my-tickets-toolbar">
                    <div>
                        <h2>Your requests</h2>
                        <p>
                            {tickets.length}{" "}
                            {tickets.length === 1 ? "ticket" : "tickets"}{" "}
                            submitted
                        </p>
                    </div>

                    <div className="my-tickets-search">
                        <Search size={18} />
                        <input
                            type="search"
                            placeholder="Search your tickets..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            aria-label="Search your tickets"
                        />
                    </div>
                </div>

                <div className="ticket-filter-list">
                    {FILTERS.map((filter) => (
                        <button
                            type="button"
                            key={filter.value}
                            className={
                                activeFilter === filter.value
                                    ? "ticket-filter active"
                                    : "ticket-filter"
                            }
                            onClick={() => setActiveFilter(filter.value)}
                        >
                            {filter.label}
                            <span>{counts[filter.value] || 0}</span>
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="tickets-error">
                        <AlertCircle size={20} />
                        <div>
                            <strong>Unable to load tickets</strong>
                            <p>{error}</p>
                            <button
                                type="button"
                                onClick={() => loadTickets()}
                            >
                                Try again
                            </button>
                        </div>
                    </div>
                )}

                {loading && (
                    <div className="tickets-loading">
                        <span className="tickets-spinner" />
                        <p>Loading your support tickets...</p>
                    </div>
                )}

                {!loading && !error && filteredTickets.length > 0 && (
                    <div className="my-ticket-list">
                        {filteredTickets.map((ticket) => (
                            <TicketCard
                                key={ticket.id}
                                ticket={ticket}
                            />
                        ))}
                    </div>
                )}

                {!loading && !error && filteredTickets.length === 0 && (
                    <div className="tickets-empty">
                        <div className="tickets-empty-icon">
                            <Ticket size={29} />
                        </div>

                        <h3>
                            {tickets.length === 0
                                ? "You haven't submitted any tickets yet"
                                : "No matching tickets found"}
                        </h3>

                        <p>
                            {tickets.length === 0
                                ? "If you need assistance, submit a support request and it will appear here."
                                : "Try another search term or choose a different status filter."}
                        </p>

                        {tickets.length === 0 ? (
                            <Link to="/help" className="tickets-new-button">
                                <Plus size={17} />
                                Submit a ticket
                            </Link>
                        ) : (
                            <button
                                type="button"
                                className="tickets-clear-button"
                                onClick={() => {
                                    setSearch("");
                                    setActiveFilter("all");
                                }}
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                )}
            </section>

            <div className="my-tickets-help-note">
                <MessageCircle size={19} />
                <p>
                    Need more help? Visit the{" "}
                    <Link to="/help">Support Centre</Link> to submit
                    another request.
                </p>
            </div>
        </div>
    );
}

export default MyTickets;