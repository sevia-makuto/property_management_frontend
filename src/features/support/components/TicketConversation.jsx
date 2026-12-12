
import {
    MessageCircle,
    Send,
    UserRound,
    Headphones,
} from "lucide-react";

function formatDate(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function TicketConversation({
    messages = [],
    currentUserId,
    message,
    setMessage,
    onSubmit,
    sending,
    canReply,
}) {
    return (
        <section className="ticket-conversation">
            <div className="ticket-section-heading">
                <div>
                    <span className="ticket-overline">COMMUNICATION</span>
                    <h2>Conversation</h2>
                    <p>
                        Messages between you and the Manageasy support team.
                    </p>
                </div>

                <span className="ticket-message-count">
                    <MessageCircle size={16} />
                    {messages.length} {messages.length === 1 ? "message" : "messages"}
                </span>
            </div>

            <div className="ticket-message-list">
                {messages.length === 0 ? (
                    <div className="ticket-empty-conversation">
                        <MessageCircle size={28} />
                        <strong>No replies yet</strong>
                        <p>
                            Your conversation with the support team will
                            appear here.
                        </p>
                    </div>
                ) : (
                    messages.map((item, index) => {
                        const senderId =
                            item.sender_id ??
                            item.sender?.id ??
                            item.user_id;

                        const isCurrentUser =
                            currentUserId != null &&
                            senderId != null &&
                            String(senderId) === String(currentUserId);

                        const senderName =
                            item.sender_name ||
                            item.sender?.full_name ||
                            item.full_name ||
                            (isCurrentUser ? "You" : "Support team");

                        return (
                            <article
                                className={`ticket-message ${
                                    isCurrentUser
                                        ? "ticket-message-own"
                                        : "ticket-message-support"
                                }`}
                                key={item.id || `${item.created_at || "message"}-${index}`}
                            >
                                <div className="ticket-message-avatar">
                                    {isCurrentUser ? (
                                        <UserRound size={18} />
                                    ) : (
                                        <Headphones size={18} />
                                    )}
                                </div>

                                <div className="ticket-message-content">
                                    <div className="ticket-message-meta">
                                        <strong>{senderName}</strong>
                                        <time>
                                            {formatDate(item.created_at)}
                                        </time>
                                    </div>

                                    <div className="ticket-message-bubble">
                                        {item.message || ""}
                                    </div>
                                </div>
                            </article>
                        );
                    })
                )}
            </div>

            {canReply ? (
                <form
                    className="ticket-reply-form"
                    onSubmit={onSubmit}
                >
                    <label htmlFor="ticket-reply">
                        Write a reply
                    </label>

                    <textarea
                        id="ticket-reply"
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Type your message here..."
                        rows={4}
                        maxLength={5000}
                        required
                    />

                    <div className="ticket-reply-footer">
                        <small>{message.length}/5000 characters</small>

                        <button
                            type="submit"
                            disabled={sending || !message.trim()}
                        >
                            {sending ? "Sending..." : "Send reply"}
                            <Send size={16} />
                        </button>
                    </div>
                </form>
            ) : (
                <div className="ticket-closed-notice">
                    <MessageCircle size={19} />
                    <div>
                        <strong>This ticket is closed</strong>
                        <p>
                            This conversation can no longer receive replies.
                            Please submit a new support request if you need
                            further assistance.
                        </p>
                    </div>
                </div>
            )}
        </section>
    );
}

export default TicketConversation;
