// src/components/auth/PublicRoute.tsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { isAdminAuthenticated, isAdmin } from '../../utils/adminAuth';

interface PublicRouteProps {
  redirectPath?: string;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ 
  redirectPath = '/dashboard' 
}) => {
  const isAuthenticated = isAdminAuthenticated();
  const isUserAdmin = isAdmin();
  
  // If already authenticated as admin, redirect to dashboard
  if (isAuthenticated && isUserAdmin) {
    return <Navigate to={redirectPath} replace />;
  }
  
  return <Outlet />;
};

export default PublicRoute;