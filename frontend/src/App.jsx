import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { StudentDashboardPage } from "./pages/StudentDashboardPage";
import { ApplicationsPage } from "./pages/ApplicationsPage";
import { WeeklyLogsPage } from "./pages/WeeklyLogsPage";
import { AiToolsPage } from "./pages/AiToolsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { DrivesPage } from "./pages/DrivesPage";
import { AcademicsAdminPage } from "./pages/AcademicsAdminPage";
import { UsersAdminPage } from "./pages/UsersAdminPage";
import { CoordinatorDashboardPage } from "./pages/CoordinatorDashboardPage";
import { CoordinatorApplicationsPage } from "./pages/CoordinatorApplicationsPage";
import { CoordinatorStudentsPage } from "./pages/CoordinatorStudentsPage";

const STAFF_ROLES = ["faculty", "tpo", "admin", "coordinator"];
const ALL_ROLES = ["student", ...STAFF_ROLES];

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading InternTrack AI...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <Navigate
        to={STAFF_ROLES.includes(user?.role) ? "/coordinator" : "/dashboard"}
        replace
      />
    );
  }

  return children;
};

const HomeRedirect = () => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={STAFF_ROLES.includes(user?.role) ? "/coordinator" : "/dashboard"}
      replace
    />
  );
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ForgotPasswordPage />} />

          {/* Student routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <ApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/logs"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <WeeklyLogsPage />
              </ProtectedRoute>
            }
          />

          {/* Staff (Faculty / TPO / Admin / Coordinator) routes */}
          <Route
            path="/coordinator"
            element={
              <ProtectedRoute allowedRoles={STAFF_ROLES}>
                <CoordinatorDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/applications"
            element={
              <ProtectedRoute allowedRoles={STAFF_ROLES}>
                <CoordinatorApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/students"
            element={
              <ProtectedRoute allowedRoles={STAFF_ROLES}>
                <CoordinatorStudentsPage />
              </ProtectedRoute>
            }
          />

          {/* TPO & Admin academic management */}
          <Route
            path="/admin/academics"
            element={
              <ProtectedRoute allowedRoles={["tpo", "admin"]}>
                <AcademicsAdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <UsersAdminPage />
              </ProtectedRoute>
            }
          />

          {/* Shared authenticated routes */}
          <Route
            path="/drives"
            element={
              <ProtectedRoute allowedRoles={ALL_ROLES}>
                <DrivesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ai-tools"
            element={
              <ProtectedRoute allowedRoles={ALL_ROLES}>
                <AiToolsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={ALL_ROLES}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
