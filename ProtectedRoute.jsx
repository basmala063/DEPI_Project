import { Navigate, useLocation } from "react-router-dom";
import { useAuth, ROLE_HOME } from "../../context/AuthContext";

// مثال: <ProtectedRoute roles={["admin"]}><AdminPage /></ProtectedRoute>
export default function ProtectedRoute({ roles, children }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(role)) return <Navigate to={ROLE_HOME[role] || "/"} replace />;
  return children;
}
