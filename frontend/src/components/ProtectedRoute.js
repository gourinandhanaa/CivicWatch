import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ allowedRoles, redirectPath = '/login' }) => {
  const location = useLocation();

  const { isAuthenticated, user, isLoading, authChecked } = useSelector((state) => state.auth);

  // 🔄 Show loading spinner during auth check
  // Wait for the first session check (App dispatches loadUser on startup)
  if (isLoading || !authChecked) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner centered />
      </div>
    );
  }

  // ❌ Not authenticated
  if (!isAuthenticated) {
    return <Navigate to={redirectPath} state={{ from: location }} replace />;
  }

  // 🚫 Role mismatch
  if (allowedRoles && user) {
    const hasAccess = allowedRoles.includes(user.role);
    if (!hasAccess) {
      const fallback = user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard';
      return <Navigate to={fallback} replace />;
    }
  }

  // ✅ Authorized
  return <Outlet />;
};

export default ProtectedRoute;
