import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { StudentDashboardPage } from "./pages/StudentDashboardPage";
import { ApplicationsPage } from "./pages/ApplicationsPage";
import { WeeklyLogsPage } from "./pages/WeeklyLogsPage";
import { AiToolsPage } from "./pages/AiToolsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { CoordinatorDashboardPage } from "./pages/CoordinatorDashboardPage";
import { CoordinatorApplicationsPage } from "./pages/CoordinatorApplicationsPage";
import { CoordinatorStudentsPage } from "./pages/CoordinatorStudentsPage";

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
        to={user?.role === "coordinator" ? "/coordinator" : "/dashboard"}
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
      to={user?.role === "coordinator" ? "/coordinator" : "/dashboard"}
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

          {/* Coordinator routes */}
          <Route
            path="/coordinator"
            element={
              <ProtectedRoute allowedRoles={["coordinator"]}>
                <CoordinatorDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/applications"
            element={
              <ProtectedRoute allowedRoles={["coordinator"]}>
                <CoordinatorApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/students"
            element={
              <ProtectedRoute allowedRoles={["coordinator"]}>
                <CoordinatorStudentsPage />
              </ProtectedRoute>
            }
          />

          {/* Shared authenticated routes */}
          <Route
            path="/ai-tools"
            element={
              <ProtectedRoute allowedRoles={["student", "coordinator"]}>
                <AiToolsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={["student", "coordinator"]}>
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
