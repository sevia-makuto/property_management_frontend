
import { useState } from "react";
import {
  User,
  Shield,
  Bell,
  Settings as SettingsIcon,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../auth/context/AuthContext";

import ProfileSettings from "./Components/ProfileSettings";
import SecuritySettings from "./Components/SecuritySettings";
import NotificationSettings from "./Components/NotificationSettings";
import AccountSettings from "./Components/AccountSettings";

import "./Settings.css";

const settingsSections = [
  {
    id: "profile",
    label: "Profile Settings",
    description: "Manage your personal information",
    icon: User,
  },
  {
    id: "security",
    label: "Security",
    description: "Manage your password and security",
    icon: Shield,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Manage your notification preferences",
    icon: Bell,
  },
  {
    id: "account",
    label: "Account",
    description: "Manage your account information",
    icon: SettingsIcon,
  },
];

function Settings() {
  const { user } = useAuth();

  const [activeSection, setActiveSection] = useState("profile");

  const roleLabels = {
    landlord: "Landlord",
    property_manager: "Property Manager",
    tenant: "Tenant",
    platform_admin: "Platform Administrator",
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case "profile":
        return <ProfileSettings />;

      case "security":
        return <SecuritySettings />;

      case "notifications":
        return <NotificationSettings />;

      case "account":
        return <AccountSettings />;

      default:
        return <ProfileSettings />;
    }
  };

  const currentSection = settingsSections.find(
    (section) => section.id === activeSection
  );

  return (
    <div className="settings-page">
      <div className="settings-page-header">
        <div>
          <h2>Settings</h2>
          <p>
            Manage your account preferences, security and personal information.
          </p>
        </div>

        <div className="settings-role-badge">
          <span className="settings-role-dot"></span>
          {roleLabels[user?.role] || "User"}
        </div>
      </div>

      <div className="settings-layout">
        <aside className="settings-sidebar">
          <div className="settings-sidebar-heading">
            <h3>Account Settings</h3>
            <p>Manage your preferences</p>
          </div>

          <nav className="settings-navigation">
            {settingsSections.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  type="button"
                  className={`settings-nav-item ${
                    isActive ? "active" : ""
                  }`}
                  onClick={() => setActiveSection(section.id)}
                  aria-current={isActive ? "page" : undefined}
                >
                  <span className="settings-nav-icon">
                    <Icon size={19} />
                  </span>

                  <span className="settings-nav-text">
                    <strong>{section.label}</strong>
                    <small>{section.description}</small>
                  </span>

                  <ChevronRight
                    size={17}
                    className="settings-nav-arrow"
                  />
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="settings-content">
          <div className="settings-content-header">
            <div>
              <h3>{currentSection?.label}</h3>
              <p>{currentSection?.description}</p>
            </div>
          </div>

          <div className="settings-content-body">
            {renderActiveSection()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Settings;
