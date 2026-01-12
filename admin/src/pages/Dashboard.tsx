// pages/Dashboard.tsx
import { Box, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import StatCard from '../components/dashboard/StatsCard';
import CampaignIcon from '@mui/icons-material/Campaign';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import DonationTable from '../components/dashboard/DonationsTable';
import ChartsSection from '../components/dashboard/ChartsSection';
import { dashboardService, formatCurrency, formatNumber } from '../lib/api/dashboardService';
import { toast } from 'react-hot-toast';

interface QuickStats {
  totalCampaigns: number;
  totalDonations: number;
  totalAmount: number;
  totalUsers: number;
  totalDonors: number;
  totalVolunteers: number;
  pendingDonations: number;
  completedDonations: number;
}

const Dashboard = () => {
  const [stats, setStats] = useState<QuickStats>({
    totalCampaigns: 0,
    totalDonations: 0,
    totalAmount: 0,
    totalUsers: 0,
    totalDonors: 0,
    totalVolunteers: 0,
    pendingDonations: 0,
    completedDonations: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentDonations, setRecentDonations] = useState<any[]>([]);
  const [showAllDonations, setShowAllDonations] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch quick stats using the new service
        const quickStats = await dashboardService.getQuickStats();
        
        // Map to the expected format
        setStats({
          totalCampaigns: quickStats.totalCampaigns,
          totalDonations: quickStats.totalDonations,
          totalAmount: quickStats.totalAmount,
          totalUsers: quickStats.totalUsers,
          totalDonors: quickStats.totalDonors,
          totalVolunteers: quickStats.totalVolunteers,
          pendingDonations: quickStats.pendingDonations,
          completedDonations: quickStats.completedDonations
        });
        
        // Fetch ALL recent donations (not limited to 10)
        const allRecentDonations = await dashboardService.getRecentDonations();
        setRecentDonations(allRecentDonations);
        
        console.log('Loaded donations:', allRecentDonations.length);
        
      } catch (error: any) {
        console.error('Error fetching dashboard data:', error);
        toast.error(error.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const toggleShowAllDonations = () => {
    setShowAllDonations(!showAllDonations);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Typography>Loading dashboard...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Title */}
      <Typography variant="h5" fontWeight={700} mb={3}>
        Dashboard Overview
      </Typography>

      {/* Stats Cards Row */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr)'
          },
          gap: 3,
          mb: 4,
        }}
      >
       

        <StatCard
          title="Total Donations"
          value={formatNumber(stats.totalDonations)}
          icon={<VolunteerActivismIcon />}
          bgColor="#DCFCE7"
          iconColor="#16A34A"
          loading={loading}
        />

        <StatCard
          title="Total Amount"
          value={formatCurrency(stats.totalAmount)}
          icon={<CurrencyRupeeIcon />}
          bgColor="#FEF3C7"
          iconColor="#D97706"
          loading={loading}
        />

        <StatCard
          title="Total Users"
          value={formatNumber(stats.totalUsers)}
          icon={<PeopleIcon />}
          bgColor="#F3E8FF"
          iconColor="#7C3AED"
          loading={loading}
        />

        <StatCard
          title="Total Donors"
          value={formatNumber(stats.totalDonors)}
          icon={<PeopleIcon />}
          bgColor="#E0F2FE"
          iconColor="#0EA5E9"
          loading={loading}
        />

        <StatCard
          title="Total Volunteers"
          value={formatNumber(stats.totalVolunteers)}
          icon={<VolunteerActivismIcon />}
          bgColor="#FEF3C7"
          iconColor="#F59E0B"
          loading={loading}
        />

        <StatCard
          title="Pending Donations"
          value={formatNumber(stats.pendingDonations)}
          icon={<PendingActionsIcon />}
          bgColor="#FEE2E2"
          iconColor="#EF4444"
          loading={loading}
        />

        <StatCard
          title="Completed Donations"
          value={formatNumber(stats.completedDonations)}
          icon={<CheckCircleIcon />}
          bgColor="#DCFCE7"
          iconColor="#16A34A"
          loading={loading}
        />
      </Box>

      {/* Summary Section with Total Donations Count */}
      <Box sx={{ mb: 3, p: 2, bgcolor: 'background.paper', borderRadius: 2 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Recent Donations
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Showing {recentDonations.length} total donations
            </Typography>
          </Box>
          <Typography variant="body1" color="primary">
            Total Amount: {formatCurrency(stats.totalAmount)}
          </Typography>
        </Box>
      </Box>

      {/* Charts Section */}
      <Box sx={{ mb: 4 }}>
        <ChartsSection />
      </Box>

      {/* Recent Donations Table - Showing ALL donations */}
      <Box sx={{ mb: 4 }}>
        <DonationTable 
          recentDonations={recentDonations} 
          loading={loading}
          showAll={showAllDonations}
          donationCount={recentDonations.length}
        />
      </Box>

      {/* Optional: Add a message when there are many donations */}
      {recentDonations.length > 50 && (
        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Showing all {recentDonations.length} donations. Consider using filters for better performance.
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default Dashboard;