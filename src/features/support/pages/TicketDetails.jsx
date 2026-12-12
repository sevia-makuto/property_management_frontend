
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    Hash,
    RefreshCw,
    AlertCircle,
    CheckCircle2,
    Clock3,
    Tag,
    Flag,
} from "lucide-react";

import { useAuth } from "../../auth/context/AuthContext";

import {
    getSupportTicket,
    sendSupportMessage,
} from "../services/supportService";

import TicketConversation from "../components/TicketConversation";

import "./TicketDetails.css";

function extractTicketData(response) {
    const payload = response?.data ?? response;

    const ticket =
        payload?.ticket ||
        payload?.data?.ticket ||
        (payload?.id ? payload : null);

    const messages =
        payload?.messages ||
        payload?.ticket?.messages ||
        payload?.data?.messages ||
        [];

    return {
        ticket,
        messages: Array.isArray(messages) ? messages : [],
    };
}

function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function humanize(value) {
    if (!value) return "Not specified";

    return value
        .replaceAll("_", " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

function TicketDetails() {
    const { id } = useParams();
    const { user } = useAuth();

    const [ticket, setTicket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [sending, setSending] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadTicket = useCallback(async (showLoader = true) => {
        if (!id) {
            setError("The ticket ID is missing.");
            setLoading(false);
            return;
        }

        if (showLoader) {
            setLoading(true);
        } else {
            setRefreshing(true);
        }

        setError("");

        try {
            const response = await getSupportTicket(id);
            const result = extractTicketData(response);

            if (!result.ticket) {
                throw new Error("The ticket could not be found.");
            }

            setTicket(result.ticket);
            setMessages(result.messages);
        } catch (requestError) {
            setError(
                requestError.message ||
                    "Unable to load this support ticket."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [id]);

    useEffect(() => {
        loadTicket();
    }, [loadTicket]);

    async function handleReply(event) {
        event.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage || sending || !ticket) return;

        if (ticket.status === "closed") {
            setError("This ticket is closed and cannot receive replies.");
            return;
        }

        setSending(true);
        setError("");
        setSuccess("");

        try {
            await sendSupportMessage(id, trimmedMessage);

            setMessage("");
            setSuccess("Your reply has been sent successfully.");

            await loadTicket(false);
        } catch (requestError) {
            setError(
                requestError.message ||
                    "Unable to send your reply. Please try again."
            );
        } finally {
            setSending(false);
        }
    }

    if (loading) {
        return (
            <div className="ticket-details-page">
                <div className="ticket-page-loading">
                    <div className="ticket-spinner" />
                    <p>Loading ticket conversation...</p>
                </div>
            </div>
        );
    }

    if (error && !ticket) {
        return (
            <div className="ticket-details-page">
                <Link to="/help/tickets" className="ticket-back-link">
                    <ArrowLeft size={17} />
                    Back to my tickets
                </Link>

                <div className="ticket-error-panel">
                    <AlertCircle size={30} />
                    <h2>Unable to open ticket</h2>
                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={() => loadTicket()}
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    const currentUserId = user?.id ?? user?.user_id;
    const isClosed = ticket?.status === "closed";

    return (
        <div className="ticket-details-page">
            <div className="ticket-details-topbar">
                <Link to="/help/tickets" className="ticket-back-link">
                    <ArrowLeft size={17} />
                    Back to my tickets
                </Link>

                <button
                    type="button"
                    className="ticket-refresh-button"
                    onClick={() => loadTicket(false)}
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "ticket-refreshing" : ""}
                    />
                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {error && (
                <div className="ticket-inline-alert ticket-inline-error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="ticket-inline-alert ticket-inline-success">
                    <CheckCircle2 size={18} />
                    {success}
                </div>
            )}

            <section className="ticket-details-header">
                <div className="ticket-details-header-main">
                    <span className="ticket-overline">
                        SUPPORT REQUEST
                    </span>

                    <h1>{ticket.subject}</h1>

                    <div className="ticket-reference">
                        <Hash size={15} />
                        {ticket.ticket_number || ticket.id}
                    </div>
                </div>

                <span
                    className={`ticket-status-badge status-${ticket.status}`}
                >
                    {humanize(ticket.status)}
                </span>
            </section>

            <div className="ticket-details-layout">
                <main className="ticket-details-main">
                    <section className="ticket-description-card">
                        <div className="ticket-section-heading">
                            <div>
                                <span className="ticket-overline">
                                    ISSUE DESCRIPTION
                                </span>
                                <h2>What you reported</h2>
                            </div>
                        </div>

                        <p className="ticket-description-text">
                            {ticket.description}
                        </p>
                    </section>

                    <TicketConversation
                        messages={messages}
                        currentUserId={currentUserId}
                        message={message}
                        setMessage={setMessage}
                        onSubmit={handleReply}
                        sending={sending}
                        canReply={!isClosed}
                    />
                </main>

                <aside className="ticket-details-sidebar">
                    <section className="ticket-information-card">
                        <h3>Ticket information</h3>

                        <div className="ticket-information-item">
                            <span>
                                <Tag size={16} />
                                Category
                            </span>
                            <strong>{humanize(ticket.category)}</strong>
                        </div>

                        <div className="ticket-information-item">
                            <span>
                                <Flag size={16} />
                                Priority
                            </span>
                            <strong
                                className={`ticket-priority priority-${ticket.priority}`}
                            >
                                {humanize(ticket.priority)}
                            </strong>
                        </div>

                        <div className="ticket-information-item">
                            <span>
                                <CalendarDays size={16} />
                                Submitted
                            </span>
                            <strong>{formatDate(ticket.created_at)}</strong>
                        </div>

                        <div className="ticket-information-item">
                            <span>
                                <Clock3 size={16} />
                                Last updated
                            </span>
                            <strong>{formatDate(ticket.updated_at)}</strong>
                        </div>
                    </section>

                    <section className="ticket-help-card">
                        <div className="ticket-help-icon">
                            <CheckCircle2 size={22} />
                        </div>

                        <h3>Need more assistance?</h3>

                        <p>
                            If you have another issue, you can submit a new
                            support request.
                        </p>

                        <Link to="/help">
                            Contact support
                        </Link>
                    </section>
                </aside>
            </div>
        </div>
    );
}

export default TicketDetails;
