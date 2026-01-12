// components/CampaignDonationAnalytics.tsx
import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Stack,
  Avatar,
  alpha,
  useTheme,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import {
  TrendingUp,
  AttachMoney,
  Schedule,
  PieChart,
  Image,
  VideoCall,
  Description,
  UploadFile,
} from '@mui/icons-material';
import { formatDonationCurrency } from '../../lib/api/campaignDonationAPI';

interface CampaignDonationAnalyticsProps {
  analytics: any;
}

const CampaignDonationAnalytics: React.FC<CampaignDonationAnalyticsProps> = ({ analytics }) => {
  const theme = useTheme();

  if (!analytics) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Typography variant="body1" color="text.secondary">
          No analytics data available
        </Typography>
      </Box>
    );
  }

  // Safely access analytics data with fallbacks
  const totalRaised = analytics.total?.amount || 0;
  const totalDonations = analytics.total?.count || 0;
  const todayCount = analytics.today?.count || 0;
  const thisMonthCount = analytics.thisMonth?.count || 0;
  const statusCounts = analytics.statusCounts || {};
  const packageDistribution = analytics.packageDistribution || [];
  const topCampaigns = analytics.topCampaigns || [];

  return (
    <Box>
      <Grid container spacing={3}>
        {/* Key Metrics */}
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Key Metrics
          </Typography>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main' }}>
                  <AttachMoney />
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    {formatDonationCurrency(totalRaised)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Total Raised
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), color: 'success.main' }}>
                  <TrendingUp />
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    {totalDonations}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Total Donations
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), color: 'info.main' }}>
                  <Schedule />
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    {todayCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Today
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), color: 'warning.main' }}>
                  <PieChart />
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight={700}>
                    {thisMonthCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    This Month
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Status Distribution */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Status Distribution
            </Typography>
            {Object.keys(statusCounts).length > 0 ? (
              <List dense>
                {Object.entries(statusCounts).map(([status, count]: [string, any]) => (
                  <ListItem key={status}>
                    <ListItemText
                      primary={status}
                      secondary={
                        <Box sx={{ width: '100%' }}>
                          <LinearProgress
                            variant="determinate"
                            value={totalDonations > 0 ? (count / totalDonations) * 100 : 0}
                            sx={{ mt: 0.5 }}
                          />
                        </Box>
                      }
                    />
                    <Typography variant="body2" fontWeight={600}>
                      {count}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                No status data available
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Media Requirements */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Media Requirements
            </Typography>
            {packageDistribution.length > 0 ? (
              <Stack spacing={2}>
                {packageDistribution.map((pkg: any) => (
                  <Box key={pkg._id}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" alignItems="center" spacing={1}>
                        {pkg._id === 'image' && <Image color="primary" />}
                        {pkg._id === 'video' && <VideoCall color="secondary" />}
                        {pkg._id === 'certificate' && <Description color="success" />}
                        {pkg._id === 'both' && <Image color="primary" />}
                        {pkg._id === 'custom' && <UploadFile color="warning" />}
                        <Typography variant="body2">
                          {pkg._id.charAt(0).toUpperCase() + pkg._id.slice(1)}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" fontWeight={600}>
                        {pkg.count || 0}
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={totalDonations > 0 ? ((pkg.count || 0) / totalDonations) * 100 : 0}
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                ))}
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                No package distribution data
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Top Campaigns */}
        {topCampaigns.length > 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Top Campaigns
              </Typography>
              <List>
                {topCampaigns.map((campaign: any, index: number) => (
                  <React.Fragment key={campaign._id}>
                    <ListItem>
                      <ListItemIcon>
                        <Avatar sx={{ bgcolor: 'primary.main', color: 'white' }}>
                          {index + 1}
                        </Avatar>
                      </ListItemIcon>
                      <ListItemText
                        primary={`Campaign ${campaign._id}`}
                        secondary={`${campaign.count} donations • ${formatDonationCurrency(campaign.amount)}`}
                      />
                      <Typography variant="body2" fontWeight={600}>
                        {formatDonationCurrency(campaign.amount)}
                      </Typography>
                    </ListItem>
                    {index < topCampaigns.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default CampaignDonationAnalytics;