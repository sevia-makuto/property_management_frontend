
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    Search,
    RefreshCw,
    UserRound,
    ShieldCheck,
    Building2,
    Home,
    CheckCircle,
    XCircle,
    AlertCircle,
    Power,
    Eye,
} from "lucide-react";

import {
    getAdminUsers,
    updateAdminUserStatus,
} from "../services/adminUserService";

import "./AdminUsers.css";

function formatRole(role) {
    if (!role) return "Unknown";

    return role
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-KE", {
        dateStyle: "medium",
    });
}

function getRoleIcon(role) {
    switch (role) {
        case "platform_admin":
            return ShieldCheck;
        case "landlord":
            return Building2;
        case "property_manager":
            return UserRound;
        case "tenant":
            return Home;
        default:
            return Users;
    }
}

function AdminUsers() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [status, setStatus] = useState("all");

    const [loading, setLoading] = useState(true);
    const [updatingUserId, setUpdatingUserId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function loadUsers(filters = {}) {
        try {
            setLoading(true);
            setError("");

            const response = await getAdminUsers({
                q: filters.q ?? search,
                role: filters.role ?? role,
                status: filters.status ?? status,
            });

            const data =
                response?.users ??
                response?.data?.users ??
                response?.data ??
                response;

            if (!Array.isArray(data)) {
                throw new Error(
                    "The server returned an unexpected users response."
                );
            }

            setUsers(data);
        } catch (err) {
            setError(
                err.message || "Unable to retrieve platform users."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadUsers({
            q: "",
            role: "",
            status: "all",
        });
    }, []);

    function handleSearch(event) {
        event.preventDefault();

        loadUsers({
            q: search,
            role,
            status,
        });
    }

    function handleRoleChange(value) {
        setRole(value);

        loadUsers({
            q: search,
            role: value,
            status,
        });
    }

    function handleStatusChange(value) {
        setStatus(value);

        loadUsers({
            q: search,
            role,
            status: value,
        });
    }

    async function handleStatusUpdate(user) {
        const nextStatus = !user.is_active;
        const action = nextStatus ? "activate" : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${user.full_name}'s account?`
        );

        if (!confirmed) return;

        try {
            setUpdatingUserId(user.id);
            setError("");
            setSuccess("");

            const response = await updateAdminUserStatus(
                user.id,
                nextStatus
            );

            setSuccess(
                response?.message ||
                `User account ${action}d successfully.`
            );

            await loadUsers({
                q: search,
                role,
                status,
            });
        } catch (err) {
            setError(
                err.message ||
                `Unable to ${action} this user account.`
            );
        } finally {
            setUpdatingUserId(null);
        }
    }

    const activeCount = users.filter(
        (user) => user.is_active
    ).length;

    const inactiveCount = users.filter(
        (user) => !user.is_active
    ).length;

    return (
        <div className="admin-users-page">

            <div className="admin-users-header">
                <div>
                    <span className="admin-users-eyebrow">
                        PLATFORM ADMINISTRATION
                    </span>

                    <h1>User Management</h1>

                    <p>
                        View, search and manage accounts across the
                        Manageasy platform.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-users-refresh"
                    onClick={() => loadUsers()}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "admin-users-spinning" : ""}
                    />
                    Refresh
                </button>
            </div>

            <div className="admin-users-summary">

                <div className="admin-users-summary-card">
                    <div className="admin-users-summary-icon">
                        <Users size={21} />
                    </div>

                    <div>
                        <span>Displayed Users</span>
                        <strong>{users.length}</strong>
                    </div>
                </div>

                <div className="admin-users-summary-card">
                    <div className="admin-users-summary-icon active">
                        <CheckCircle size={21} />
                    </div>

                    <div>
                        <span>Active Accounts</span>
                        <strong>{activeCount}</strong>
                    </div>
                </div>

                <div className="admin-users-summary-card">
                    <div className="admin-users-summary-icon inactive">
                        <XCircle size={21} />
                    </div>

                    <div>
                        <span>Inactive Accounts</span>
                        <strong>{inactiveCount}</strong>
                    </div>
                </div>

            </div>

            <section className="admin-users-panel">

                <div className="admin-users-panel-heading">
                    <div>
                        <h2>Platform users</h2>
                        <p>Search and filter registered accounts.</p>
                    </div>
                </div>

                <form
                    className="admin-users-filters"
                    onSubmit={handleSearch}
                >
                    <div className="admin-users-search">
                        <Search size={18} />

                        <input
                            type="search"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <select
                        value={role}
                        onChange={(event) =>
                            handleRoleChange(event.target.value)
                        }
                        aria-label="Filter users by role"
                    >
                        <option value="">All roles</option>
                        <option value="platform_admin">
                            Platform Admin
                        </option>
                        <option value="landlord">Landlord</option>
                        <option value="property_manager">
                            Property Manager
                        </option>
                        <option value="tenant">Tenant</option>
                    </select>

                    <select
                        value={status}
                        onChange={(event) =>
                            handleStatusChange(event.target.value)
                        }
                        aria-label="Filter users by account status"
                    >
                        <option value="all">All statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>

                    <button
                        type="submit"
                        className="admin-users-search-button"
                        disabled={loading}
                    >
                        <Search size={16} />
                        Search
                    </button>
                </form>

                {error && (
                    <div className="admin-users-message error">
                        <AlertCircle size={19} />
                        <span>{error}</span>
                    </div>
                )}

                {success && (
                    <div className="admin-users-message success">
                        <CheckCircle size={19} />
                        <span>{success}</span>
                    </div>
                )}

                <div className="admin-users-table-container">

                    {loading ? (
                        <div className="admin-users-state">
                            <RefreshCw
                                size={25}
                                className="admin-users-spinning"
                            />
                            <p>Loading platform users...</p>
                        </div>
                    ) : users.length === 0 ? (
                        <div className="admin-users-state">
                            <Users size={30} />
                            <h3>No users found</h3>
                            <p>
                                Try changing your search or filters.
                            </p>
                        </div>
                    ) : (
                        <table className="admin-users-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Role</th>
                                    <th>Phone</th>
                                    <th>Joined</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.map((user) => {
                                    const RoleIcon = getRoleIcon(user.role);

                                    return (
                                        <tr key={user.id}>
                                            <td>
                                                <div className="admin-users-identity">
                                                    <div className="admin-users-avatar">
                                                        {user.full_name
                                                            ?.charAt(0)
                                                            ?.toUpperCase() || "U"}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {user.full_name}
                                                        </strong>
                                                        <span>
                                                            {user.email}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="admin-users-role">
                                                    <RoleIcon size={15} />
                                                    {formatRole(user.role)}
                                                </span>
                                            </td>

                                            <td>{user.phone || "—"}</td>

                                            <td>
                                                {formatDate(user.created_at)}
                                            </td>

                                            <td>
                                                <span
                                                    className={`admin-users-status ${
                                                        user.is_active
                                                            ? "is-active"
                                                            : "is-inactive"
                                                    }`}
                                                >
                                                    {user.is_active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="admin-users-row-actions">
                                                    <button
                                                        type="button"
                                                        className="admin-users-view-button"
                                                        onClick={() =>
                                                            navigate(
                                                                `/admin/users/${user.id}`
                                                            )
                                                        }
                                                    >
                                                        <Eye size={15} />
                                                        View Details
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={`admin-users-action ${
                                                            user.is_active
                                                                ? "deactivate"
                                                                : "activate"
                                                        }`}
                                                        onClick={() =>
                                                            handleStatusUpdate(user)
                                                        }
                                                        disabled={
                                                            updatingUserId === user.id
                                                        }
                                                    >
                                                        <Power size={15} />

                                                        {updatingUserId === user.id
                                                            ? "Updating..."
                                                            : user.is_active
                                                                ? "Deactivate"
                                                                : "Activate"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}

                </div>

                <div className="admin-users-table-footer">
                    Showing {users.length} user
                    {users.length === 1 ? "" : "s"} (maximum 100 per request)
                </div>

            </section>

        </div>
    );
}

export default AdminUsers;
