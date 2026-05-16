import { Navigate, Outlet } from 'react-router-dom';
import { isAuthenticated } from '../auth';

export const ProtectedRoute = () => {
  if (!isAuthenticated()) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Outlet />;
};