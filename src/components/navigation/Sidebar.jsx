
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
  ChevronDown,
  House,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const navigationGroups = [
  {
    title: "WORKSPACE",
    items: [
      {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Properties",
        path: "/properties",
        icon: Building2,
      },
      {
        name: "Units",
        path: "/units",
        icon: Home,
      },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        name: "Tenants",
        path: "/tenants",
        icon: Users,
      },
      {
        name: "Managers",
        path: "/managers",
        icon: UserCog,
      },
      {
        name: "Leases",
        path: "/leases",
        icon: FileText,
      },
      {
        name: "Payments",
        path: "/payments",
        icon: CreditCard,
      },
    ],
  },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="brand-icon">
          <House size={23} />
        </div>

        <div className="brand-details">
          <h2>Manageasy</h2>
          <span>Property management</span>
        </div>
      </div>

      {/* Navigation */}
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

      {/* Bottom navigation */}
      <div className="sidebar-bottom">
        <NavLink to="/settings" className="navigation-link">
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <NavLink to="/help" className="navigation-link">
          <HelpCircle size={19} />
          <span>Help & Support</span>
        </NavLink>

        <div className="sidebar-profile">
          <div className="profile-avatar">SM</div>

          <div className="profile-details">
            <strong>Account User</strong>
            <span>Landlord</span>
          </div>

          <ChevronDown size={17} />
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
