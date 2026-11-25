import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingState } from '../components/States';

export function RequireAdmin({ allowPasswordChange = false, children }) {
  const { admin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="admin-auth-loading"><LoadingState label="Checking secure session…" /></div>;
  }
  if (!admin) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }
  if (admin.mustChangePassword && !allowPasswordChange) {
    return <Navigate to="/admin/change-password" replace />;
  }
  return children;
}
