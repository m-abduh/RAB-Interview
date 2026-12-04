import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function ProtectedRoute() {
  const { token, loading } = useAuth();
  if (loading) return <div className="mx-auto max-w-[1180px] px-6 py-8 text-muted">Loading...</div>;
  if (!token) return <Navigate to="/login" replace />;
  return <Outlet />;
}
