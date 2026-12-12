import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Search,
    MessageCircle,
    FileText,
    CreditCard,
    Users,
    KeyRound,
    Wrench,
    ShieldCheck,
    ArrowRight,
    Send,
    CircleHelp,
    CheckCircle2,
    AlertCircle,
    Headphones,
    Clock3,
} from "lucide-react";

import { useAuth } from "../../auth/context/AuthContext";
import { createSupportTicket } from "../services/supportService";

import "./SupportCentre.css";

const SUPPORT_CATEGORIES = [
    {
        value: "account_login",
        label: "Account & Login",
        description: "Login problems, passwords and account access.",
        icon: KeyRound,
    },
    {
        value: "property_management",
        label: "Property Management",
        description: "Property registration and management.",
        icon: FileText,
    },
    {
        value: "tenants",
        label: "Tenants",
        description: "Tenant invitations and tenant records.",
        icon: Users,
    },
    {
        value: "leases",
        label: "Leases",
        description: "Lease creation, renewals and agreements.",
        icon: FileText,
    },
    {
        value: "rent_payments",
        label: "Rent & Payments",
        description: "Rent charges, payment records and transactions.",
        icon: CreditCard,
    },
    {
        value: "maintenance_module",
        label: "Maintenance",
        description: "Maintenance requests and related issues.",
        icon: Wrench,
    },
    {
        value: "technical_issue",
        label: "Technical Issues",
        description: "Errors, unexpected behaviour and technical problems.",
        icon: ShieldCheck,
    },
    {
        value: "other",
        label: "Other Questions",
        description: "Anything else you need help with.",
        icon: CircleHelp,
    },
];

const INITIAL_FORM = {
    subject: "",
    category: "",
    priority: "normal",
    description: "",
};

function SupportCentre() {
    const { user } = useAuth();

    const [search, setSearch] = useState("");
    const [form, setForm] = useState(INITIAL_FORM);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const filteredCategories = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return SUPPORT_CATEGORIES;
        }

        return SUPPORT_CATEGORIES.filter((category) => {
            return (
                category.label.toLowerCase().includes(query) ||
                category.description.toLowerCase().includes(query)
            );
        });
    }, [search]);

    const firstName =
        user?.full_name?.trim().split(/\s+/)[0] ||
        user?.tenant_profile?.full_name?.trim().split(/\s+/)[0] ||
        user?.landlord_profile?.full_name?.trim().split(/\s+/)[0] ||
        "there";

    function handleCategorySelect(category) {
        setForm((current) => ({
            ...current,
            category,
        }));

        setErrors((current) => ({
            ...current,
            category: "",
        }));

        document.getElementById("support-ticket-form")?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));

        setErrors((current) => ({
            ...current,
            [name]: "",
        }));

        setErrorMessage("");
        setSuccessMessage("");
    }

    function validateForm() {
        const nextErrors = {};

        if (form.subject.trim().length < 5) {
            nextErrors.subject = "Subject must contain at least 5 characters.";
        } else if (form.subject.trim().length > 200) {
            nextErrors.subject = "Subject cannot exceed 200 characters.";
        }

        if (!form.category) {
            nextErrors.category = "Please select a support category.";
        }

        if (form.description.trim().length < 10) {
            nextErrors.description =
                "Please provide at least 10 characters describing the issue.";
        } else if (form.description.trim().length > 10000) {
            nextErrors.description =
                "Description cannot exceed 10,000 characters.";
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setSuccessMessage("");
        setErrorMessage("");

        if (!validateForm()) {
            return;
        }

        setSubmitting(true);

        try {
            const response = await createSupportTicket({
                subject: form.subject.trim(),
                category: form.category,
                priority: form.priority,
                description: form.description.trim(),
            });

            const ticket =
                response?.ticket ||
                response?.data?.ticket ||
                response?.data ||
                response;

            const ticketNumber = ticket?.ticket_number;

            setSuccessMessage(
                ticketNumber
                    ? `Your support request ${ticketNumber} has been submitted successfully.`
                    : response?.message ||
                          "Your support request has been submitted successfully."
            );

            setForm(INITIAL_FORM);
            setErrors({});
        } catch (error) {
            setErrorMessage(
                error.message ||
                    "We could not submit your request. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="support-page">
            <section className="support-hero">
                <div className="support-hero-content">
                    <div className="support-eyebrow">
                        <Headphones size={15} />
                        MANAGEASY SUPPORT CENTRE
                    </div>

                    <h1>
                        How can we help you,
                        <br />
                        <span>{firstName}?</span>
                    </h1>

                    <p>
                        Find answers, get guidance, or contact our support
                        team. We're here to help you get the most out of
                        Manageasy.
                    </p>

                    <div className="support-search">
                        <Search size={20} />

                        <input
                            type="search"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search support categories..."
                            aria-label="Search support categories"
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Clear search"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    <div className="support-hero-note">
                        <span>
                            <CheckCircle2 size={15} />
                            Support requests tracked in one place
                        </span>
                        <span>
                            <ShieldCheck size={15} />
                            Secure account support
                        </span>
                    </div>
                </div>

                <div className="support-hero-decoration" aria-hidden="true">
                    <div className="support-decoration-circle">
                        <MessageCircle size={66} strokeWidth={1.3} />
                    </div>
                    <div className="support-decoration-small">
                        <CheckCircle2 size={25} />
                    </div>
                </div>
            </section>

            <section className="support-section">
                <div className="support-section-heading">
                    <div>
                        <span className="support-overline">
                            BROWSE HELP
                        </span>
                        <h2>What do you need help with?</h2>
                        <p>
                            Choose a category to find the right support.
                        </p>
                    </div>
                </div>

                <div className="support-category-grid">
                    {filteredCategories.map((category) => {
                        const Icon = category.icon;

                        return (
                            <button
                                type="button"
                                className={`support-category-card ${
                                    form.category === category.value
                                        ? "selected"
                                        : ""
                                }`}
                                key={category.value}
                                onClick={() =>
                                    handleCategorySelect(category.value)
                                }
                            >
                                <span className="support-category-icon">
                                    <Icon size={21} />
                                </span>

                                <span className="support-category-copy">
                                    <strong>{category.label}</strong>
                                    <small>{category.description}</small>
                                </span>

                                <ArrowRight
                                    className="support-category-arrow"
                                    size={18}
                                />
                            </button>
                        );
                    })}
                </div>

                {filteredCategories.length === 0 && (
                    <div className="support-no-results">
                        <Search size={24} />
                        <strong>No matching categories</strong>
                        <p>
                            Try another search term or select Other Questions.
                        </p>
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                        >
                            Clear search
                        </button>
                    </div>
                )}
            </section>

            <section className="support-action-grid">
                <div className="support-action-card">
                    <div className="support-action-icon">
                        <MessageCircle size={23} />
                    </div>

                    <div>
                        <span className="support-overline">
                            NEED PERSONAL HELP?
                        </span>
                        <h3>Submit a support request</h3>
                        <p>
                            Tell us what is happening and our support team
                            can review your request.
                        </p>
                    </div>

                    <a href="#support-ticket-form">
                        Create a ticket <ArrowRight size={16} />
                    </a>
                </div>

                <div className="support-action-card support-action-card-muted">
                    <div className="support-action-icon">
                        <Clock3 size={23} />
                    </div>

                    <div>
                        <span className="support-overline">
                            YOUR REQUESTS
                        </span>
                        <h3>Track your support tickets</h3>
                        <p>
                            Review your submitted requests and continue
                            conversations with support.
                        </p>
                    </div>

                    <Link to="/help/tickets">
                        View my tickets <ArrowRight size={16} />
                    </Link>
                </div>
            </section>

            <section
                className="support-ticket-section"
                id="support-ticket-form"
            >
                <div className="support-form-heading">
                    <div>
                        <span className="support-overline">
                            CONTACT SUPPORT
                        </span>
                        <h2>Tell us how we can help</h2>
                        <p>
                            Provide a few details so we can understand
                            and respond to your request.
                        </p>
                    </div>

                    <div className="support-form-heading-icon">
                        <Send size={24} />
                    </div>
                </div>

                {successMessage && (
                    <div className="support-alert support-alert-success">
                        <CheckCircle2 size={20} />
                        <div>
                            <strong>Request submitted</strong>
                            <p>{successMessage}</p>
                            <Link to="/help/tickets">
                                View my tickets
                            </Link>
                        </div>
                    </div>
                )}

                {errorMessage && (
                    <div className="support-alert support-alert-error">
                        <AlertCircle size={20} />
                        <div>
                            <strong>Unable to submit request</strong>
                            <p>{errorMessage}</p>
                        </div>
                    </div>
                )}

                <form
                    className="support-ticket-form"
                    onSubmit={handleSubmit}
                    noValidate
                >
                    <div className="support-form-grid">
                        <div className="support-field support-field-full">
                            <label htmlFor="support-subject">
                                Subject <span>*</span>
                            </label>
                            <input
                                id="support-subject"
                                name="subject"
                                type="text"
                                value={form.subject}
                                onChange={handleChange}
                                placeholder="Briefly describe your issue"
                                maxLength={200}
                                aria-invalid={Boolean(errors.subject)}
                            />
                            {errors.subject && (
                                <small className="support-field-error">
                                    {errors.subject}
                                </small>
                            )}
                        </div>

                        <div className="support-field">
                            <label htmlFor="support-category">
                                Category <span>*</span>
                            </label>
                            <select
                                id="support-category"
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                aria-invalid={Boolean(errors.category)}
                            >
                                <option value="">Select a category</option>
                                {SUPPORT_CATEGORIES.map((category) => (
                                    <option
                                        value={category.value}
                                        key={category.value}
                                    >
                                        {category.label}
                                    </option>
                                ))}
                            </select>
                            {errors.category && (
                                <small className="support-field-error">
                                    {errors.category}
                                </small>
                            )}
                        </div>

                        <div className="support-field">
                            <label htmlFor="support-priority">
                                Priority
                            </label>
                            <select
                                id="support-priority"
                                name="priority"
                                value={form.priority}
                                onChange={handleChange}
                            >
                                <option value="low">Low</option>
                                <option value="normal">Normal</option>
                                <option value="high">High</option>
                                <option value="urgent">Urgent</option>
                            </select>
                            <small className="support-field-hint">
                                Choose urgent only when the issue needs
                                immediate attention.
                            </small>
                        </div>

                        <div className="support-field support-field-full">
                            <label htmlFor="support-description">
                                Describe your issue <span>*</span>
                            </label>
                            <textarea
                                id="support-description"
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Explain what happened, what you were trying to do, and any error message you received..."
                                rows={6}
                                maxLength={10000}
                                aria-invalid={Boolean(errors.description)}
                            />
                            <div className="support-description-footer">
                                {errors.description ? (
                                    <small className="support-field-error">
                                        {errors.description}
                                    </small>
                                ) : (
                                    <small className="support-field-hint">
                                        Please include enough detail to help
                                        us understand the problem.
                                    </small>
                                )}

                                <small>
                                    {form.description.length}/10000
                                </small>
                            </div>
                        </div>
                    </div>

                    <div className="support-form-footer">
                        <p>
                            <ShieldCheck size={16} />
                            Your request will be associated with your
                            Manageasy account.
                        </p>

                        <button
                            type="submit"
                            className="support-submit-button"
                            disabled={submitting}
                        >
                            {submitting ? (
                                "Submitting..."
                            ) : (
                                <>
                                    Submit request
                                    <ArrowRight size={17} />
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </section>

            <footer className="support-footer">
                <div>
                    <Headphones size={19} />
                    <strong>Manageasy Support</strong>
                </div>
                <p>
                    Need help managing your properties? We're here to
                    support you.
                </p>
            </footer>
        </div>
    );
}

export default SupportCentre;