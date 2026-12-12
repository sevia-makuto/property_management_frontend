
import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
} from "react-router-dom";

import { useAuth } from "../../features/auth/context/AuthContext";

import AppLayout from "../../layouts/AppLayout";
import ProtectedRoute from "../../features/auth/components/ProtectedRoute";

import Login from "../../features/auth/pages/Login";
import Register from "../../features/auth/pages/Register";
import ForgotPassword from "../../features/auth/pages/ForgotPassword";
import ResetPassword from "../../features/auth/pages/ResetPassword";
import LandlordInvitationAccept from "../../features/auth/pages/LandlordInvitationAccept";
import LandlordInvitations from "../../features/admin/pages/LandlordInvitations";

import Dashboard from "../../features/dashboard/Dashboard";
import AdminDashboard from "../../features/admin/pages/AdminDashboard";
import AdminUsers from "../../features/admin/pages/AdminUsers";
import AdminUserDetails from "../../features/admin/pages/AdminUserDetails";
import AuditLogs from "../../features/audit/pages/AuditLogs";

import TenantDashboard from "../../features/tenants/pages/TenantDashboard";
import TenantProperties from "../../features/tenants/pages/TenantProperties";
import TenantLeases from "../../features/tenants/pages/TenantLeases";
import TenantRentCharges from "../../features/tenants/pages/TenantRentCharges";
import TenantPayments from "../../features/tenants/pages/TenantPayments";
import TenantMaintenance from "../../features/maintenance/pages/TenantMaintenance";
import ManagementMaintenance from "../../features/maintenance/pages/ManagementMaintenance";

import Properties from "../../features/properties/pages/Properties";
import AddProperty from "../../features/properties/pages/AddProperty";
import PropertyDetails from "../../features/properties/pages/PropertyDetails";

import Profile from "../../features/profile/pages/Profile";
import Managers from "../../features/managers/pages/Managers";
import Payments from "../../features/payments/pages/Payments";

import Tenants from "../../features/tenants/pages/Tenants";
import InviteTenant from "../../features/tenants/pages/InviteTenant";
import TenantInvitationAccept from "../../features/tenants/pages/TenantInvitationAccept";
import TenantDetails from "../../features/tenants/pages/TenantDetails";

import ManagerInvitationAccept from "../../features/managers/pages/ManagerInvitationAccept";
import AdminProperties from "../../features/admin/pages/AdminProperties";
import AdminUnits from "../../features/admin/pages/AdminUnits";

import Units from "../../features/units/pages/Units";
import AddUnit from "../../features/units/pages/AddUnit";
import UnitDetails from "../../features/units/pages/UnitDetails";
import EditUnit from "../../features/units/pages/EditUnit";

import Leases from "../../features/leases/pages/Leases";
import AddLease from "../../features/leases/pages/AddLease";
import LeaseDetails from "../../features/leases/pages/LeaseDetails";

import Settings from "../../features/settings/Settings";
import SupportCentre from "../../features/support/pages/SupportCentre";
import MyTickets from "../../features/support/pages/MyTickets";
import TicketDetails from "../../features/support/pages/TicketDetails";
import AdminSupport from "../../features/support/pages/AdminSupport";

function PagePlaceholder({ title }) {
    return (
        <div>
            <h2>{title}</h2>
            <p>This section is being developed.</p>
        </div>
    );
}

function NotFound() {
    return (
        <div>
            <h2>Page not found</h2>
            <p>The page you are looking for does not exist.</p>
        </div>
    );
}

function RoleGate({ allowedRoles, children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <p>Checking your account...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

function DashboardRedirect() {
    const { user } = useAuth();

    if (user?.role === "tenant") {
        return <Navigate to="/tenant/dashboard" replace />;
    }

    if (user?.role === "platform_admin") {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return <Navigate to="/dashboard" replace />;
}

function DashboardByRole() {
    const { user } = useAuth();

    if (user?.role === "tenant") {
        return <Navigate to="/tenant/dashboard" replace />;
    }

    if (user?.role === "platform_admin") {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return <Dashboard />;
}

function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                {/* PUBLIC ROUTES */}

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/reset-password"
                    element={<ResetPassword />}
                />

                {/* LANDLORD INVITATION ACCEPTANCE */}

                <Route
                    path="/landlord-invitations/accept"
                    element={<LandlordInvitationAccept />}
                />
               

                {/* TENANT INVITATION ACCEPTANCE */}

                <Route
                    path="/tenant-invitations/accept"
                    element={<TenantInvitationAccept />}
                />

                {/* MANAGER INVITATION ACCEPTANCE */}

                <Route
                    path="/manager-invitations/accept"
                    element={<ManagerInvitationAccept />}
                />

                {/* PROTECTED APPLICATION */}

                <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>

                        <Route
                            index
                            element={<DashboardRedirect />}
                        />

                        {/* PLATFORM ADMIN */}

                        <Route
                            path="/admin/dashboard"
                            element={
                                <RoleGate allowedRoles={["platform_admin"]}>
                                    <AdminDashboard />
                                </RoleGate>
                            }
                        />
                        <Route
                              path="/admin/landlord-invitations"
                              element={
                                  <RoleGate allowedRoles={["platform_admin"]}>
                                      <LandlordInvitations />
                                  </RoleGate>
                              }
                          />
                          <Route
                                path="/admin/users"
                                element={
                                    <RoleGate allowedRoles={["platform_admin"]}>
                                        <AdminUsers />
                                    </RoleGate>
                                }
                            />
                            <Route
                                path="/admin/properties"
                                element={
                                    <RoleGate allowedRoles={["platform_admin"]}>
                                        <AdminProperties />
                                    </RoleGate>
                                }
                            />
                            <Route
                                path="/admin/users/:id"
                                element={
                                    <RoleGate allowedRoles={["platform_admin"]}>
                                        <AdminUserDetails />
                                    </RoleGate>
                                }
                            />
                            <Route
                                path="/admin/units"
                                element={
                                    <RoleGate allowedRoles={["platform_admin"]}>
                                        <AdminUnits />
                                    </RoleGate>
                                }
                            />
                            {/* AUDIT HISTORY */}

                                    <Route
                                        path="/audit-logs"
                                        element={
                                            <RoleGate allowedRoles={["landlord", "platform_admin"]}>
                                                <AuditLogs />
                                            </RoleGate>
                                        }
                                    />
                                    <Route path="/admin/support" 
                                    element={<AdminSupport />}
                                     />

                        {/* ROLE-BASED DASHBOARD */}

                        <Route
                            path="/dashboard"
                            element={<DashboardByRole />}
                        />

                        {/* SHARED PAGES */}

                        <Route
                            path="/profile"
                            element={<Profile />}
                        />

                        <Route
                            path="/settings"
                            element={<Settings />}
                        />

                        <Route
                            path="/help"
                            element={<SupportCentre />}
                        />
                        <Route
                            path="/help/tickets"
                            element={<MyTickets />}
                        />
                        <Route path="/help/tickets/:id" 
                        element={<TicketDetails />}
                         />

                        {/* TENANT PAGES */}

                        <Route
                            path="/tenant/dashboard"
                            element={
                                <RoleGate allowedRoles={["tenant"]}>
                                    <TenantDashboard />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/tenant/properties"
                            element={
                                <RoleGate allowedRoles={["tenant"]}>
                                    <TenantProperties />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/tenant/leases"
                            element={
                                <RoleGate allowedRoles={["tenant"]}>
                                    <TenantLeases />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/tenant/rent-charges"
                            element={
                                <RoleGate allowedRoles={["tenant"]}>
                                    <TenantRentCharges />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/tenant/payments"
                            element={
                                <RoleGate allowedRoles={["tenant"]}>
                                    <TenantPayments />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/tenant/maintenance"
                            element={
                                <RoleGate allowedRoles={["tenant"]}>
                                    <TenantMaintenance />
                                </RoleGate>
                            }
                        />

                        {/* MANAGEMENT MAINTENANCE */}

                        <Route
                            path="/maintenance"
                            element={
                                <RoleGate
                                    allowedRoles={[
                                        "landlord",
                                        "property_manager",
                                        "platform_admin",
                                    ]}
                                >
                                    <ManagementMaintenance />
                                </RoleGate>
                            }
                        />

                        {/* PROPERTIES */}

                        <Route
                            path="/properties"
                            element={
                                <RoleGate
                                    allowedRoles={[
                                        "landlord",
                                        "property_manager",
                                        "platform_admin",
                                    ]}
                                >
                                    <Properties />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/properties/:id"
                            element={
                                <RoleGate
                                    allowedRoles={[
                                        "landlord",
                                        "property_manager",
                                        "platform_admin",
                                    ]}
                                >
                                    <PropertyDetails />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/properties/add"
                            element={
                                <RoleGate
                                    allowedRoles={["landlord", "platform_admin"]}
                                >
                                    <AddProperty />
                                </RoleGate>
                            }
                        />

                        {/* UNITS */}

                        <Route
                            path="/units"
                            element={
                                <RoleGate
                                    allowedRoles={[
                                        "landlord",
                                        "property_manager",
                                        "platform_admin",
                                    ]}
                                >
                                    <Units />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/units/add"
                            element={
                                <RoleGate
                                    allowedRoles={["landlord", "platform_admin"]}
                                >
                                    <AddUnit />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/units/:id"
                            element={
                                <RoleGate
                                    allowedRoles={[
                                        "landlord",
                                        "property_manager",
                                        "platform_admin",
                                    ]}
                                >
                                    <UnitDetails />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/units/:id/edit"
                            element={
                                <RoleGate
                                    allowedRoles={["landlord", "platform_admin"]}
                                >
                                    <EditUnit />
                                </RoleGate>
                            }
                        />

                        {/* TENANTS */}

                        <Route
                            path="/tenants"
                            element={
                                <RoleGate
                                    allowedRoles={[
                                        "landlord",
                                        "property_manager",
                                        "platform_admin",
                                    ]}
                                >
                                    <Tenants />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/tenants/invite"
                            element={
                                <RoleGate
                                    allowedRoles={["landlord", "platform_admin"]}
                                >
                                    <InviteTenant />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/tenants/:id"
                            element={
                                <RoleGate
                                    allowedRoles={[
                                        "landlord",
                                        "property_manager",
                                        "platform_admin",
                                    ]}
                                >
                                    <TenantDetails />
                                </RoleGate>
                            }
                        />

                        {/* MANAGERS */}

                        <Route
                            path="/managers"
                            element={
                                <RoleGate
                                    allowedRoles={["landlord", "platform_admin"]}
                                >
                                    <Managers />
                                </RoleGate>
                            }
                        />

                        {/* LEASES */}

                        <Route
                            path="/leases"
                            element={
                                <RoleGate
                                    allowedRoles={[
                                        "landlord",
                                        "property_manager",
                                        "platform_admin",
                                    ]}
                                >
                                    <Leases />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/leases/add"
                            element={
                                <RoleGate
                                    allowedRoles={["landlord", "platform_admin"]}
                                >
                                    <AddLease />
                                </RoleGate>
                            }
                        />

                        <Route
                            path="/leases/:id"
                            element={
                                <RoleGate
                                    allowedRoles={[
                                        "landlord",
                                        "property_manager",
                                        "platform_admin",
                                    ]}
                                >
                                    <LeaseDetails />
                                </RoleGate>
                            }
                        />

                        {/* LANDLORD PAYMENTS */}

                        <Route
                            path="/payments"
                            element={
                                <RoleGate allowedRoles={["landlord"]}>
                                    <Payments />
                                </RoleGate>
                            }
                        />

                    </Route>
                </Route>

                {/* NOT FOUND */}

                <Route path="*" element={<NotFound />} />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRouter;
