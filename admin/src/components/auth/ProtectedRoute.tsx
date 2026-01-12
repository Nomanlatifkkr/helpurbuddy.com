// src/components/auth/ProtectedRoute.tsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { isAdminAuthenticated, isAdmin } from '../../utils/adminAuth';

interface ProtectedRouteProps {
  redirectPath?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  redirectPath = '/login' 
}) => {
  const isAuthenticated = isAdminAuthenticated();
  const isUserAdmin = isAdmin();
  
  // If not authenticated or not admin, redirect to login
  if (!isAuthenticated || !isUserAdmin) {
    return <Navigate to={redirectPath} replace />;
  }
  
  return <Outlet />;
};

export default ProtectedRoute;