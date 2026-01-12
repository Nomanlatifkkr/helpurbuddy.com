// src/router/index.tsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Auth Components
import ProtectedRoute from '../components/auth/ProtectedRoute';
import PublicRoute from '../components/auth/PublicRoute';

// Layout Components
import DashboardLayout from '../components/layouts/DashboardLayout'

// Page Components
import DashboardPage from '../pages/Dashboard'; 

import NotFoundPage from '../pages/NotFoundPage';

import SecurityPage from '../pages/SecurityPage';
import DonationsReportPage from '../pages/DonationsReportPage';

import CampaignsPage from '../pages/CampaignsPage';

import LoginPage from '../pages/LoginPage';
import SettingsPage from '../pages/SettingsPage';

import DonationsPage from '../pages/DonationsPage';
import AllDonors from '../pages/AllDonors';
import { Support } from '@mui/icons-material';
import SupportPage from '../pages/SupportPage';
import Gallery from '../pages/Gallery';

import VolunteersPage from '../pages/VolunteersPage';
import EditCampaignPage from '../pages/EditCampaignPage';
import CampaignCreatePage from '../pages/CampaignFormPage';

import CampaignDonationsPage from '../pages/CampaignDonationsPage';

const AppRouter: React.FC = () => {
  return (
    <Routes>
      {/* Redirect root based on auth status */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      
      {/* Public Route - Only accessible if NOT logged in as admin */}
      <Route element={<PublicRoute />}>
        <Route path='/login' element={<LoginPage/>}/>
      </Route>
      
      {/* Protected Routes - Only accessible if logged in as admin */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* Dashboard */}
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path='/galary' element ={<Gallery/>}/>
          <Route path="/donors" element={<AllDonors />} />
          <Route path="/donations" element={<DonationsPage />} />
          <Route path="/campaigns/edit/:id" element={<EditCampaignPage />} />
          <Route path='/campaign-donations' element={<CampaignDonationsPage/> }/>
          
          {/* System Routes */}
          
          
          {/* Notifications Route */}
          <Route path ="/volunteers" element={<VolunteersPage/>} />
          <Route path="/settings/notifications" element={<SupportPage/>} />
          <Route path="/settings/security" element={<SecurityPage />} />
          <Route path="/reports/donations" element={<DonationsReportPage />} />
          <Route path="/campaigns" element={<CampaignsPage/>} />
          <Route path="/campaigns/create" element={<CampaignCreatePage/>} />
         
          <Route path="/settings/general" element={<SettingsPage/>} />
        
          
          {/* 404 Page inside layout */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
      
      {/* Catch-all for other routes */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRouter;