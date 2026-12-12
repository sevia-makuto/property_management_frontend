
import {
    LayoutDashboard,
    Building2,
    Home,
    Users,
    UserCog,
    FileText,
    CreditCard,
    Settings,
    HelpCircle,
    House,
    Wrench,
    UserRound,
    Receipt,
    ShieldCheck,
    MailPlus,
    UserRoundCog,
    History,
    Headset,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuth } from "../../features/auth/context/AuthContext";
import "./Sidebar.css";

const landlordNavigation = [
    {
        title: "WORKSPACE",
        items: [
            { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
            { name: "Properties", path: "/properties", icon: Building2 },
            { name: "Units", path: "/units", icon: Home },
        ],
    },
    {
        title: "MANAGEMENT",
        items: [
            { name: "Tenants", path: "/tenants", icon: Users },
            { name: "Managers", path: "/managers", icon: UserCog },
            { name: "Leases", path: "/leases", icon: FileText },
            { name: "Payments", path: "/payments", icon: CreditCard },
            { name: "Maintenance", path: "/maintenance", icon: Wrench },
            { name: "Audit History", path: "/audit-logs", icon: History },
        ],
    },
];

const tenantNavigation = [
    {
        title: "MY ACCOUNT",
        items: [
            { name: "Dashboard", path: "/tenant/dashboard", icon: LayoutDashboard },
            { name: "My Properties", path: "/tenant/properties", icon: Building2 },
            { name: "My Leases", path: "/tenant/leases", icon: FileText },
        ],
    },
    {
        title: "TENANCY",
        items: [
            { name: "Rent Charges", path: "/tenant/rent-charges", icon: Receipt },
            { name: "Payments", path: "/tenant/payments", icon: CreditCard },
            { name: "Maintenance", path: "/tenant/maintenance", icon: Wrench },
        ],
    },
];

const adminNavigation = [
    {
        title: "ADMINISTRATION",
        items: [
            {
                name: "Admin Dashboard",
                path: "/admin/dashboard",
                icon: ShieldCheck,
            },
            {
                name: "Landlord Invitations",
                path: "/admin/landlord-invitations",
                icon: MailPlus,
            },
            {
                name: "User Management",
                path: "/admin/users",
                icon: UserRoundCog,
            },
            {
                name: "Property Oversight",
                path: "/admin/properties",
                icon: Building2,
            },
              {
                name: "Unit Oversight",
                path: "/admin/units",
                icon: Home,
            },
            {
                name: "Audit History",
                path: "/audit-logs",
                icon: History,
            },
             {
                name: "Admin Support",
                path: "/admin/support",
                icon: Headset,
            },
        ],
    },
];

function getInitials(name) {
    return (name || "User")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");
}

function Sidebar() {
    const { user } = useAuth();

    const isTenant = user?.role === "tenant";
    const isAdmin = user?.role === "platform_admin";

    const navigationGroups = isAdmin
        ? adminNavigation
        : isTenant
            ? tenantNavigation
            : landlordNavigation;

    const displayName =
        user?.full_name ||
        user?.tenant_profile?.full_name ||
        user?.landlord_profile?.full_name ||
        "Account User";

    const roleLabel = user?.role
        ? user.role.replaceAll("_", " ")
        : "User";

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="brand-icon">
                    <House size={23} />
                </div>

                <div className="brand-details">
                    <h2>Manageasy</h2>
                    <span>Property management</span>
                </div>
            </div>

            <nav className="sidebar-navigation">
                {navigationGroups.map((group) => (
                    <div className="navigation-group" key={group.title}>
                        <p className="navigation-heading">{group.title}</p>

                        {group.items.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    to={item.path}
                                    key={item.name}
                                    end={
                                        item.path === "/dashboard" ||
                                        item.path === "/tenant/dashboard" ||
                                        item.path === "/admin/dashboard"
                                    }
                                    className={({ isActive }) =>
                                        `navigation-link ${isActive ? "active" : ""}`
                                    }
                                >
                                    <Icon size={19} strokeWidth={1.8} />
                                    <span>{item.name}</span>
                                </NavLink>
                            );
                        })}
                    </div>
                ))}
            </nav>

            <div className="sidebar-bottom">
                <NavLink to="/profile" className="navigation-link">
                    <UserRound size={19} />
                    <span>My Profile</span>
                </NavLink>

                <NavLink to="/settings" className="navigation-link">
                    <Settings size={19} />
                    <span>Settings</span>
                </NavLink>

                <NavLink to="/help" className="navigation-link">
                    <HelpCircle size={19} />
                    <span>Help & Support</span>
                </NavLink>

                <div className="sidebar-profile">
                    <div className="profile-avatar">
                        {getInitials(displayName)}
                    </div>

                    <div className="profile-details">
                        <strong>{displayName}</strong>
                        <span>{roleLabel}</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
