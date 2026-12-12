
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Search,
    Bell,
    ChevronDown,
    Menu,
    LogOut,
    UserRound,
    CheckCheck,
    LoaderCircle,
    BellRing,
} from "lucide-react";

import { useAuth } from "../../features/auth/context/AuthContext";
import { logoutUser } from "../../features/auth/services/authService";

import {
    getNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} from "../../features/notifications/services/notificationService";

import "./Header.css";

function Header({ onMenuClick }) {
    const navigate = useNavigate();
    const { user, setUser } = useAuth();

    const [profileOpen, setProfileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);

    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState("");

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const [loadingNotifications, setLoadingNotifications] = useState(false);
    const [notificationError, setNotificationError] = useState("");
    const [markingAllRead, setMarkingAllRead] = useState(false);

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

    // ==========================================
    // LOAD NOTIFICATIONS
    // ==========================================

    async function loadNotifications() {
        try {
            setLoadingNotifications(true);
            setNotificationError("");

            const result = await getNotifications({
                limit: 20,
                offset: 0,
            });

            setNotifications(result.notifications || []);

            const countResult = await getUnreadNotificationCount();

            setUnreadCount(countResult.unread_count || 0);
        } catch (err) {
            setNotificationError(
                err.message || "Unable to load notifications."
            );
        } finally {
            setLoadingNotifications(false);
        }
    }

    // ==========================================
    // AUTOMATIC NOTIFICATION REFRESH
    // ==========================================

    useEffect(() => {
        if (!user) {
            setUnreadCount(0);
            setNotifications([]);
            setNotificationsOpen(false);
            return;
        }

        let active = true;

        async function refreshNotifications() {
            try {
                // Always refresh unread count.
                const countResult = await getUnreadNotificationCount();

                if (!active) return;

                setUnreadCount(countResult.unread_count || 0);

                // Refresh the notification list only when dropdown is open.
                if (notificationsOpen) {
                    const result = await getNotifications({
                        limit: 20,
                        offset: 0,
                    });

                    if (!active) return;

                    setNotifications(result.notifications || []);
                }
            } catch (err) {
                if (active) {
                    console.error(
                        "Unable to refresh notifications:",
                        err.message
                    );
                }
            }
        }

        // Refresh immediately.
        refreshNotifications();

        // Automatically refresh every 30 seconds.
        const intervalId = setInterval(() => {
            refreshNotifications();
        }, 30000);

        return () => {
            active = false;
            clearInterval(intervalId);
        };
    }, [user, notificationsOpen]);

    // ==========================================
    // OPEN NOTIFICATION DROPDOWN
    // ==========================================

    function handleNotificationToggle() {
        const willOpen = !notificationsOpen;

        setNotificationsOpen(willOpen);
        setProfileOpen(false);

        if (willOpen) {
            loadNotifications();
        }
    }

    // ==========================================
    // GET NOTIFICATION DESTINATION
    // ==========================================

    function getNotificationDestination(notification) {
        if (
            notification.entity_type === "maintenance_request" &&
            notification.entity_id
        ) {
            return `/maintenance?requestId=${encodeURIComponent(
                notification.entity_id
            )}`;
        }

        return notification.action_url || null;
    }

    // ==========================================
    // OPEN NOTIFICATION
    // ==========================================

    async function handleNotificationClick(notification) {
        setNotificationError("");
        setNotificationsOpen(false);

        const destination = getNotificationDestination(notification);

        if (destination) {
            navigate(destination);
        }

        if (!notification.is_read) {
            try {
                await markNotificationAsRead(notification.id);

                setNotifications((previous) =>
                    previous.map((item) =>
                        item.id === notification.id
                            ? { ...item, is_read: true }
                            : item
                    )
                );

                setUnreadCount((previous) =>
                    Math.max(0, previous - 1)
                );
            } catch (err) {
                setNotificationError(
                    err.message ||
                        "The notification opened, but could not be marked as read."
                );
            }
        }
    }

    // ==========================================
    // MARK ALL NOTIFICATIONS AS READ
    // ==========================================

    async function handleMarkAllRead() {
        try {
            setMarkingAllRead(true);
            setNotificationError("");

            await markAllNotificationsAsRead();

            setNotifications((previous) =>
                previous.map((item) => ({
                    ...item,
                    is_read: true,
                }))
            );

            setUnreadCount(0);
        } catch (err) {
            setNotificationError(
                err.message || "Unable to mark notifications as read."
            );
        } finally {
            setMarkingAllRead(false);
        }
    }

    // ==========================================
    // FORMAT NOTIFICATION DATE
    // ==========================================

    function formatNotificationDate(date) {
        if (!date) return "";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "";
        }

        return parsedDate.toLocaleString();
    }

    // ==========================================
    // PROFILE NAVIGATION
    // ==========================================

    function handleProfileNavigation() {
        setProfileOpen(false);
        setError("");
        navigate("/profile");
    }

    // ==========================================
    // LOGOUT
    // ==========================================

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

                {/* NOTIFICATION BUTTON AND DROPDOWN */}

                <div className="header-notification-container">

                    <button
                        className="notification-button"
                        onClick={handleNotificationToggle}
                        aria-label={`Notifications, ${unreadCount} unread`}
                        aria-expanded={notificationsOpen}
                    >
                        <Bell size={20} />

                        {unreadCount > 0 && (
                            <span className="notification-indicator">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </button>

                    {notificationsOpen && (
                        <div className="header-notification-menu">

                            <div className="notification-menu-header">
                                <div>
                                    <h3>Notifications</h3>
                                    <span>{unreadCount} unread</span>
                                </div>

                                {unreadCount > 0 && (
                                    <button
                                        className="mark-all-read-button"
                                        onClick={handleMarkAllRead}
                                        disabled={markingAllRead}
                                    >
                                        <CheckCheck size={15} />

                                        {markingAllRead
                                            ? "Updating..."
                                            : "Mark all read"}
                                    </button>
                                )}
                            </div>

                            {notificationError && (
                                <p
                                    className="notification-error"
                                    role="alert"
                                >
                                    {notificationError}
                                </p>
                            )}

                            {loadingNotifications ? (
                                <div className="notification-loading">
                                    <LoaderCircle size={22} />
                                    <span>Loading notifications...</span>
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="notification-empty">
                                    <BellRing size={30} />

                                    <strong>No notifications yet</strong>

                                    <span>
                                        When something happens, your
                                        notifications will appear here.
                                    </span>
                                </div>
                            ) : (
                                <div className="notification-list">

                                    {notifications.map((notification) => (
                                        <button
                                            key={notification.id}
                                            type="button"
                                            className={`notification-item ${
                                                notification.is_read
                                                    ? "read"
                                                    : "unread"
                                            }`}
                                            onClick={() =>
                                                handleNotificationClick(
                                                    notification
                                                )
                                            }
                                        >
                                            <div className="notification-item-content">

                                                <strong>
                                                    {notification.title}
                                                </strong>

                                                <p>
                                                    {notification.message}
                                                </p>

                                                <span>
                                                    {formatNotificationDate(
                                                        notification.created_at
                                                    )}
                                                </span>

                                            </div>

                                            {!notification.is_read && (
                                                <span className="notification-unread-dot"></span>
                                            )}
                                        </button>
                                    ))}

                                </div>
                            )}

                        </div>
                    )}

                </div>

                {/* USER PROFILE */}

                <div className="header-profile-container">

                    <button
                        className="header-user"
                        onClick={() => {
                            setProfileOpen(!profileOpen);
                            setNotificationsOpen(false);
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

                                {loggingOut
                                    ? "Signing out..."
                                    : "Logout"}
                            </button>

                        </div>
                    )}

                </div>

            </div>

        </header>
    );
}

export default Header;
