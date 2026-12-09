
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../auth/context/AuthContext";
import { logoutUser } from "../../auth/services/authService";

function AccountSettings() {
    const { user, setUser } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const roleLabels = {
        landlord: "Landlord",
        property_manager: "Property Manager",
        tenant: "Tenant",
        platform_admin: "Platform Administrator",
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleDateString("en-KE", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const handleLogout = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to log out?"
        );

        if (!confirmed) return;

        try {
            setLoading(true);
            setError("");

            await logoutUser();

            setUser(null);
            navigate("/login", { replace: true });

        } catch (err) {
            setError(
                err.message || "Unable to log out. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return (
            <div className="settings-section">
                <p>Account information is unavailable.</p>
            </div>
        );
    }

    return (
        <div className="settings-section">

            <div className="settings-section-header">
                <h2>Account Information</h2>
                <p>
                    View your account details and manage your session.
                </p>
            </div>

            {error && (
                <div className="settings-error">
                    {error}
                </div>
            )}

            <div className="settings-account-card">

                <div className="settings-account-header">
                    <div className="settings-account-avatar">
                        {user.full_name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div>
                        <h3>{user.full_name || "User"}</h3>
                        <p>{user.email}</p>
                    </div>
                </div>

                <div className="settings-account-details">

                    <div className="settings-account-detail">
                        <span>Full Name</span>
                        <strong>{user.full_name || "Not available"}</strong>
                    </div>

                    <div className="settings-account-detail">
                        <span>Email Address</span>
                        <strong>{user.email || "Not available"}</strong>
                    </div>

                    <div className="settings-account-detail">
                        <span>Account Role</span>
                        <strong>
                            {roleLabels[user.role] || user.role}
                        </strong>
                    </div>

                    <div className="settings-account-detail">
                        <span>Account Status</span>
                        <strong className={
                            user.is_active
                                ? "settings-status-active"
                                : "settings-status-inactive"
                        }>
                            {user.is_active ? "Active" : "Inactive"}
                        </strong>
                    </div>

                    <div className="settings-account-detail">
                        <span>Member Since</span>
                        <strong>
                            {formatDate(user.created_at)}
                        </strong>
                    </div>

                </div>
            </div>

            <div className="settings-account-logout">

                <div>
                    <h3>Sign Out</h3>
                    <p>
                        Log out of your Manageasy account on this device.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loading}
                    className="settings-logout-button"
                >
                    {loading ? "Logging out..." : "Log Out"}
                </button>

            </div>

        </div>
    );
}

export default AccountSettings;
