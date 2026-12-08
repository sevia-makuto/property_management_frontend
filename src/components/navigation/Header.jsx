
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    Bell,
    ChevronDown,
    Menu,
    LogOut,
    UserRound,
} from "lucide-react";

import { useAuth } from "../../features/auth/context/AuthContext";
import { logoutUser } from "../../features/auth/services/authService";

import "./Header.css";

function Header({ onMenuClick }) {
    const navigate = useNavigate();
    const { user, setUser } = useAuth();

    const [profileOpen, setProfileOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState("");

    const fullName = user?.full_name || "Account User";

    const initials = fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();

    const role = user?.role
        ? user.role.replaceAll("_", " ")
        : "User";

    function handleProfileNavigation() {
        setProfileOpen(false);
        setError("");
        navigate("/profile");
    }

    async function handleLogout() {
        setError("");

        try {
            setLoggingOut(true);

            await logoutUser();

            setUser(null);

            navigate("/login", { replace: true });

        } catch (err) {
            setError(
                err.message || "Unable to log out. Please try again."
            );
        } finally {
            setLoggingOut(false);
        }
    }

    return (
        <header className="app-header">

            <div className="header-left">

                <button
                    className="mobile-menu-button"
                    onClick={onMenuClick}
                    aria-label="Open navigation menu"
                >
                    <Menu size={22} />
                </button>

                <div className="header-page-info">
                    <h1>Dashboard</h1>
                    <p>Welcome back! Here's what's happening today.</p>
                </div>

            </div>

            <div className="header-actions">

                <div className="header-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search anything..."
                        aria-label="Search"
                    />

                    <span className="search-shortcut">⌘ K</span>
                </div>

                <button
                    className="notification-button"
                    aria-label="Notifications"
                >
                    <Bell size={20} />
                    <span className="notification-indicator"></span>
                </button>

                <div className="header-profile-container">

                    <button
                        className="header-user"
                        onClick={() => {
                            setProfileOpen(!profileOpen);
                            setError("");
                        }}
                        aria-expanded={profileOpen}
                        aria-label="Open account menu"
                    >
                        <div className="header-avatar">
                            {initials || "U"}
                        </div>

                        <div className="header-user-info">
                            <strong>{fullName}</strong>
                            <span>{role}</span>
                        </div>

                        <ChevronDown size={16} />
                    </button>

                    {profileOpen && (
                        <div className="header-profile-menu">

                            <div className="profile-menu-info">
                                <strong>{fullName}</strong>
                                <span>{user?.email}</span>
                            </div>

                            <button
                                className="profile-menu-item"
                                onClick={handleProfileNavigation}
                            >
                                <UserRound size={17} />
                                My Profile
                            </button>

                            {error && (
                                <p
                                    className="profile-menu-error"
                                    role="alert"
                                >
                                    {error}
                                </p>
                            )}

                            <button
                                className="profile-logout-button"
                                onClick={handleLogout}
                                disabled={loggingOut}
                            >
                                <LogOut size={17} />
                                {loggingOut ? "Signing out..." : "Logout"}
                            </button>

                        </div>
                    )}

                </div>

            </div>

        </header>
    );
}

export default Header;
