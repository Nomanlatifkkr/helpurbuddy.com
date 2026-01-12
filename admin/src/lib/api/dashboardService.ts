// services/dashboardService.ts
import { donationAPI } from './donationAPI';
import { volunteerAPI } from './volunteerService';
import { donorAPI } from './donorAPI';
import campaignDonationService from './campaignDonationAPI'; // Fixed import

export interface DashboardStats {
  totalCampaigns: number;
  totalDonations: number;
  totalAmount: number;
  totalUsers: number;
  totalDonors: number;
  totalVolunteers: number;
  pendingDonations: number;
  completedDonations: number;
  recentDonations: Array<{
    id: string;
    trackingId: string;
    donorName: string;
    amount: number;
    status: string;
    date: string;
    type: 'regular' | 'campaign';
  }>;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
  }[];
}

class DashboardService {
  // Get all quick stats for dashboard
  async getQuickStats(): Promise<DashboardStats> {
    try {
      console.log('Fetching dashboard stats...');
      
      // Initialize with default values
      let totalDonations = 0;
      let totalAmount = 0;
      let pendingDonations = 0;
      let completedDonations = 0;
      let totalDonors = 0;
      let totalVolunteers = 0;
      const recentDonations: DashboardStats['recentDonations'] = [];

      try {
        // Try to fetch regular donation stats
        const donationStats = await donationAPI.getDashboardStats();
        if (donationStats?.stats) {
          totalDonations += donationStats.stats.total?.count || 0;
          totalAmount += donationStats.stats.total?.amount || 0;
          pendingDonations += donationStats.stats.statusCounts?.pending || 0;
          completedDonations += donationStats.stats.statusCounts?.completed || 0;
        }
      } catch (error) {
        console.warn('Could not fetch donation stats:', error);
      }

      try {
        // Try to fetch ALL regular donations (increased limit to get more data)
        const recentRegularDonations = await donationAPI.getAllDonationsAdmin({ page: 1, limit: 1000 });
        if (recentRegularDonations?.donations) {
          recentRegularDonations.donations.forEach(donation => {
            recentDonations.push({
              id: donation._id,
              trackingId: donation.trackingId,
              donorName: donation.isAnonymous ? 'Anonymous' : donation.name,
              amount: donation.amount,
              status: donation.status,
              date: donation.createdAt,
              type: 'regular'
            });
          });
        }
      } catch (error) {
        console.warn('Could not fetch recent regular donations:', error);
      }

      try {
        // Try to fetch ALL campaign donations (increased limit to get more data)
        const recentCampaignDonations = await campaignDonationService.getAllDonations({ page: 1, limit: 1000 });
        if (recentCampaignDonations?.donations) {
          recentCampaignDonations.donations.forEach(donation => {
            recentDonations.push({
              id: donation._id,
              trackingId: donation.trackingId,
              donorName: donation.isAnonymous ? 'Anonymous' : donation.userName,
              amount: donation.totalAmount,
              status: donation.currentStatus,
              date: donation.createdAt,
              type: 'campaign'
            });
            
            // Add campaign donations to totals
            totalDonations++;
            totalAmount += donation.totalAmount;
            
            // Count statuses
            if (donation.currentStatus.includes('Completed')) {
              completedDonations++;
            } else if (donation.currentStatus.includes('Pending') || donation.currentStatus.includes('Processing')) {
              pendingDonations++;
            }
          });
        }
      } catch (error) {
        console.warn('Could not fetch campaign donations:', error);
      }

      try {
        // Try to fetch donors count
        const donorsResponse = await donorAPI.getAllDonors(1, 1);
        totalDonors = donorsResponse?.pagination?.total || 0;
      } catch (error) {
        console.warn('Could not fetch donors:', error);
      }

      try {
        // Try to fetch volunteers stats
        const volunteerStats = await volunteerAPI.getVolunteerStats();
        totalVolunteers = volunteerStats?.data?.total || 0;
      } catch (error) {
        console.warn('Could not fetch volunteer stats:', error);
      }

      // Approximate total users as donors + volunteers
      const totalUsers = totalDonors + totalVolunteers;

      // Sort recent donations by date (newest first) - SHOW ALL, NOT LIMITED TO 10
      recentDonations.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      console.log('Dashboard stats calculated:', {
        totalDonations,
        totalAmount,
        totalUsers,
        totalDonors,
        totalVolunteers,
        pendingDonations,
        completedDonations,
        recentCount: recentDonations.length // This will show the actual count of all donations
      });

      return {
        totalCampaigns: 0, // You'll need a campaigns API for this
        totalDonations,
        totalAmount,
        totalUsers,
        totalDonors,
        totalVolunteers,
        pendingDonations,
        completedDonations,
        recentDonations: recentDonations // This now contains ALL donations, not limited to 10
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      // Return default values if there's an error
      return {
        totalCampaigns: 0,
        totalDonations: 0,
        totalAmount: 0,
        totalUsers: 0,
        totalDonors: 0,
        totalVolunteers: 0,
        pendingDonations: 0,
        completedDonations: 0,
        recentDonations: []
      };
    }
  }

  // Get donation statistics for charts
  async getDonationChartData(timeframe: 'day' | 'week' | 'month' | 'year' = 'month'): Promise<ChartData> {
    try {
      // Generate mock data for now
      const now = new Date();
      let labels: string[] = [];
      let data: number[] = [];

      switch (timeframe) {
        case 'day':
          labels = Array.from({ length: 24 }, (_, i) => `${i}:00`);
          data = Array.from({ length: 24 }, () => Math.floor(Math.random() * 5000) + 1000);
          break;
        case 'week':
          labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
          data = Array.from({ length: 7 }, () => Math.floor(Math.random() * 20000) + 5000);
          break;
        case 'month':
          const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
          labels = Array.from({ length: 7 }, (_, i) => `Week ${i + 1}`);
          data = Array.from({ length: 7 }, () => Math.floor(Math.random() * 100000) + 20000);
          break;
        case 'year':
          labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          data = Array.from({ length: 12 }, () => Math.floor(Math.random() * 500000) + 100000);
          break;
      }

      return {
        labels,
        datasets: [{
          label: 'Donations (₹)',
          data,
          backgroundColor: ['rgba(59, 130, 246, 0.2)'],
          borderColor: ['rgba(59, 130, 246, 1)'],
          borderWidth: 2
        }]
      };
    } catch (error) {
      console.error('Error generating chart data:', error);
      return {
        labels: [],
        datasets: [{
          label: 'Donations',
          data: [],
          backgroundColor: ['rgba(59, 130, 246, 0.2)'],
          borderColor: ['rgba(59, 130, 246, 1)'],
          borderWidth: 2
        }]
      };
    }
  }

  // Get category distribution for pie chart
  async getCategoryDistribution(): Promise<ChartData> {
    try {
      // Mock data for categories
      const categories = ['Education', 'Healthcare', 'Stray Dogs', 'Other'];
      const data = [45, 25, 15, 15]; // Percentages
      
      const colors = {
        education: ['rgba(34, 197, 94, 0.7)', 'rgb(34, 197, 94)'],
        healthcare: ['rgba(239, 68, 68, 0.7)', 'rgb(239, 68, 68)'],
        stray_dog: ['rgba(249, 115, 22, 0.7)', 'rgb(249, 115, 22)'],
        other: ['rgba(156, 163, 175, 0.7)', 'rgb(156, 163, 175)']
      };

      const backgroundColor = [
        colors.education[0],
        colors.healthcare[0],
        colors.stray_dog[0],
        colors.other[0]
      ];

      const borderColor = [
        colors.education[1],
        colors.healthcare[1],
        colors.stray_dog[1],
        colors.other[1]
      ];

      return {
        labels: categories,
        datasets: [{
          label: 'Donations by Category (%)',
          data,
          backgroundColor,
          borderColor,
          borderWidth: 1
        }]
      };
    } catch (error) {
      console.error('Error generating category distribution:', error);
      return {
        labels: ['Education', 'Healthcare', 'Stray Dogs', 'Other'],
        datasets: [{
          label: 'Donations by Category',
          data: [0, 0, 0, 0],
          backgroundColor: [
            'rgba(34, 197, 94, 0.7)',
            'rgba(239, 68, 68, 0.7)',
            'rgba(249, 115, 22, 0.7)',
            'rgba(156, 163, 175, 0.7)'
          ],
          borderColor: [
            'rgb(34, 197, 94)',
            'rgb(239, 68, 68)',
            'rgb(249, 115, 22)',
            'rgb(156, 163, 175)'
          ],
          borderWidth: 1
        }]
      };
    }
  }

  // Get status distribution
  async getStatusDistribution(): Promise<ChartData> {
    try {
      // Mock data for status distribution
      const statuses = ['Completed', 'Pending', 'Processing', 'Failed'];
      const data = [65, 20, 10, 5]; // Percentages
      
      const colors = {
        completed: ['rgba(16, 185, 129, 0.7)', 'rgb(16, 185, 129)'],
        pending: ['rgba(245, 158, 11, 0.7)', 'rgb(245, 158, 11)'],
        processing: ['rgba(59, 130, 246, 0.7)', 'rgb(59, 130, 246)'],
        failed: ['rgba(239, 68, 68, 0.7)', 'rgb(239, 68, 68)']
      };

      const backgroundColor = [
        colors.completed[0],
        colors.pending[0],
        colors.processing[0],
        colors.failed[0]
      ];

      const borderColor = [
        colors.completed[1],
        colors.pending[1],
        colors.processing[1],
        colors.failed[1]
      ];

      return {
        labels: statuses,
        datasets: [{
          label: 'Donations by Status (%)',
          data,
          backgroundColor,
          borderColor,
          borderWidth: 1
        }]
      };
    } catch (error) {
      console.error('Error generating status distribution:', error);
      return {
        labels: ['Pending', 'Paid', 'Completed', 'Failed'],
        datasets: [{
          label: 'Donations by Status',
          data: [0, 0, 0, 0],
          backgroundColor: [
            'rgba(245, 158, 11, 0.7)',
            'rgba(59, 130, 246, 0.7)',
            'rgba(22, 163, 74, 0.7)',
            'rgba(239, 68, 68, 0.7)'
          ],
          borderColor: [
            'rgb(245, 158, 11)',
            'rgb(59, 130, 246)',
            'rgb(22, 163, 74)',
            'rgb(239, 68, 68)'
          ],
          borderWidth: 1
        }]
      };
    }
  }

  // Get recent donations for table
  async getRecentDonations(limit?: number): Promise<any[]> {
    try {
      const stats = await this.getQuickStats();
      // If limit is provided, return only that many donations
      // If no limit is provided, return ALL recent donations
      if (limit && limit > 0) {
        return stats.recentDonations.slice(0, limit);
      }
      return stats.recentDonations; // Return all donations when no limit specified
    } catch (error) {
      console.error('Error fetching recent donations:', error);
      return [];
    }
  }

  // Get only latest donations (for widgets/summary views)
  async getLatestDonations(limit: number = 5): Promise<any[]> {
    try {
      const stats = await this.getQuickStats();
      // Return only the specified number of latest donations
      return stats.recentDonations.slice(0, limit);
    } catch (error) {
      console.error('Error fetching latest donations:', error);
      return [];
    }
  }
}

// Helper functions for formatting
export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
  }).format(amount);
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-IN').format(num);
};

// Calculate percentage change
export const calculatePercentageChange = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

// Format percentage
export const formatPercentage = (percentage: number): string => {
  const sign = percentage >= 0 ? '+' : '';
  return `${sign}${percentage.toFixed(1)}%`;
};

export const dashboardService = new DashboardService();
export default dashboardService;