import { Link } from "react-router-dom";
import {
    ArrowUpRight,
    CalendarDays,
    Clock3,
    Hash,
    MessageCircle,
} from "lucide-react";

function formatDate(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return new Intl.DateTimeFormat("en-KE", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
}

function formatLabel(value) {
    return (value || "unknown")
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function TicketCard({ ticket }) {
    const status = ticket.status || "open";
    const priority = ticket.priority || "normal";

    return (
        <article className="my-ticket-card">
            <div className="my-ticket-card-top">
                <div className="my-ticket-reference">
                    <Hash size={14} />
                    <span>{ticket.ticket_number || "Ticket"}</span>
                </div>

                <span className={`ticket-status status-${status}`}>
                    {formatLabel(status)}
                </span>
            </div>

            <Link
                to={`/help/tickets/${ticket.id}`}
                className="my-ticket-title"
            >
                {ticket.subject || "Untitled support request"}
            </Link>

            <p className="my-ticket-description">
                {ticket.description || "No description provided."}
            </p>

            <div className="my-ticket-meta">
                <span>
                    <CalendarDays size={15} />
                    Submitted {formatDate(ticket.created_at)}
                </span>

                <span>
                    <Clock3 size={15} />
                    Updated {formatDate(ticket.updated_at)}
                </span>
            </div>

            <div className="my-ticket-card-footer">
                <div className="my-ticket-tags">
                    <span className="ticket-category">
                        {formatLabel(ticket.category)}
                    </span>

                    <span className={`ticket-priority priority-${priority}`}>
                        {formatLabel(priority)} priority
                    </span>
                </div>

                <Link
                    to={`/help/tickets/${ticket.id}`}
                    className="my-ticket-open"
                    aria-label={`Open ticket ${ticket.ticket_number || ""}`}
                >
                    <MessageCircle size={16} />
                    View conversation
                    <ArrowUpRight size={15} />
                </Link>
            </div>
        </article>
    );
}

export default TicketCard;