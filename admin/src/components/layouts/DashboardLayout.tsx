// src/components/layouts/DashboardLayout.tsx
import React, { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Box, useTheme, useMediaQuery, CircularProgress } from '@mui/material';
import Sidebar from '../Sidebar';
import { isAdminAuthenticated, isAdmin } from '../../utils/adminAuth';

const DashboardLayout: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isAuthValid, setIsAuthValid] = useState(false);

  useEffect(() => {
    // Check authentication on mount
    const checkAuth = () => {
      const authStatus = isAdminAuthenticated();
      const adminStatus = isAdmin();
      
      setIsAuthValid(authStatus && adminStatus);
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthValid) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar 
        mobileOpen={mobileOpen} 
        onDrawerToggle={handleDrawerToggle} 
      />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minHeight: '100vh',
          backgroundColor: 'background.default',
          overflow: 'auto',
          p: { xs: 2, md: 3 },
          width: { xs: '100%', md: `calc(100% - 280px)` },
        }}
      >
        {isMobile && <Box sx={{ height: 64 }} />}
        <Outlet />
      </Box>
    </Box>
  );
};

export default DashboardLayout;