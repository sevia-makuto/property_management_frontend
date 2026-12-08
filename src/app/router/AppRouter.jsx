
import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
} from "react-router-dom";

import AppLayout from "../../layouts/AppLayout";
import ProtectedRoute from "../../features/auth/components/ProtectedRoute";

import Dashboard from "../../features/dashboard/Dashboard";
import Properties from "../../features/properties/pages/Properties";
import AddProperty from "../../features/properties/pages/AddProperty";
import Profile from "../../features/profile/pages/Profile";

import Units from "../../features/units/pages/Units";
import AddUnit from "../../features/units/pages/AddUnit";
import UnitDetails from "../../features/units/pages/UnitDetails";
import EditUnit from "../../features/units/pages/EditUnit";

import Leases from "../../features/leases/pages/Leases";
import AddLease from "../../features/leases/pages/AddLease";

import Login from "../../features/auth/pages/Login";
import ResetPassword from "../../features/auth/pages/ResetPassword";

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

function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Protected routes */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>
                        <Route
                            index
                            element={<Navigate to="/dashboard" replace />}
                        />

                        {/* Dashboard */}
                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        {/* Profile */}
                        <Route
                            path="/profile"
                            element={<Profile />}
                        />

                        {/* Properties */}
                        <Route
                            path="/properties"
                            element={<Properties />}
                        />
                        <Route
                            path="/properties/add"
                            element={<AddProperty />}
                        />

                        {/* Units */}
                        <Route
                            path="/units"
                            element={<Units />}
                        />
                        <Route
                            path="/units/add"
                            element={<AddUnit />}
                        />
                        <Route
                            path="/units/:id"
                            element={<UnitDetails />}
                        />
                        <Route
                            path="/units/:id/edit"
                            element={<EditUnit />}
                        />

                        {/* Tenants */}
                        <Route
                            path="/tenants"
                            element={<PagePlaceholder title="Tenants" />}
                        />

                        {/* Managers */}
                        <Route
                            path="/managers"
                            element={<PagePlaceholder title="Managers" />}
                        />

                        {/* Leases */}
                        <Route
                            path="/leases"
                            element={<Leases />}
                        />                  
                        <Route
                            path="/leases/add"
                            element={<AddLease />}
                        />

                        {/* Payments */}
                        <Route
                            path="/payments"
                            element={<PagePlaceholder title="Payments" />}
                        />

                        {/* Settings */}
                        <Route
                            path="/settings"
                            element={<PagePlaceholder title="Settings" />}
                        />

                        {/* Help and Support */}
                        <Route
                            path="/help"
                            element={<PagePlaceholder title="Help & Support" />}
                        />
                    </Route>
                </Route>

                {/* Unknown routes */}
                <Route
                    path="*"
                    element={<NotFound />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRouter;
