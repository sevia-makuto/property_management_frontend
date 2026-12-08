
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "../components/navigation/Sidebar";
import Header from "../components/navigation/Header";

import "./AppLayout.css";

function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  // Close the mobile sidebar whenever the user changes pages.
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <div
        className={`app-sidebar-container ${
          isSidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <Sidebar />
      </div>

      {/* Mobile backdrop */}
      {isSidebarOpen && (
        <button
          className="sidebar-backdrop"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Close navigation menu"
        />
      )}

      {/* Main application area */}
      <div className="app-main">
        <Header
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
