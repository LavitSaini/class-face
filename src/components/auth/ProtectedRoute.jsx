import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

const ProtectedRoute = () => {
  const { teacher, loading } = useAuth();

  const location = useLocation();

  // --------------------------------------------------------
  // Wait until authentication state is restored
  // --------------------------------------------------------

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner" />

        <p>Checking authentication...</p>
      </div>
    );
  }

  // --------------------------------------------------------
  // Not authenticated
  // --------------------------------------------------------

  if (!teacher) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
        }}
      />
    );
  }

  // --------------------------------------------------------
  // Authenticated
  // --------------------------------------------------------

  return <Outlet />;
};

export default ProtectedRoute;
