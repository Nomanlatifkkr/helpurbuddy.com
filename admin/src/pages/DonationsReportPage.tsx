// pages/reports/DonationsReportPage.tsx
import React, { useEffect, useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Paper,
  Button,
  IconButton,
  Stack,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Grid,
  LinearProgress,
  Avatar,
} from '@mui/material';
import {
  Download,
  Refresh,
  TrendingUp,
  TrendingDown,
  AttachMoney,
  Receipt,
  Error,
  Schedule,
  BarChart,
  Timeline,
  PieChart,
  Visibility,
  MoreVert,
  CheckCircle,
  People,
  CreditCard,
  AccountBalance,
  Payment,
} from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

/* ================= TYPES ================= */
type Donation = {
  id: string;
  date: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  paymentMethod: string;
  campaign: string;
  country: string;
  taxReceipt: boolean;
  avatarColor: string;
};

type Campaign = {
  name: string;
  donations: number;
  amount: number;
  target: number;
  progress: number;
  color: string;
};

type PaymentMethodStat = {
  method: string;
  count: number;
  amount: number;
  percentage: number;
  icon: React.ReactNode;
  color: string;
};

/* ================= COMPONENT ================= */
const DonationsReportPage: React.FC = () => {
  /* -------- STATES -------- */
  const [activeTab, setActiveTab] = useState(0);
  const [timeRange, setTimeRange] = useState('month');
  const [startDate, setStartDate] = useState<Date | null>(new Date('2024-01-01'));
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  /* -------- DATA -------- */
  const [donations, setDonations] = useState<Donation[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodStat[]>([]);

  /* -------- SUMMARY -------- */
  const [summary, setSummary] = useState({
    totalAmount: 0,
    totalDonations: 0,
    averageDonation: 0,
    successful: 0,
    pending: 0,
    failed: 0,
    refunded: 0,
    growth: 0,
    donors: 0,
  });

  useEffect(() => {
    // Demo data
    const demoDonations: Donation[] = [
      { id: '1', date: '2024-01-15', donorName: 'John Smith', donorEmail: 'john@example.com', amount: 500, currency: 'USD', status: 'completed', paymentMethod: 'Credit Card', campaign: 'Education Fund', country: 'USA', taxReceipt: true, avatarColor: '#2196f3' },
      { id: '2', date: '2024-01-14', donorName: 'Sarah Johnson', donorEmail: 'sarah@example.com', amount: 250, currency: 'USD', status: 'pending', paymentMethod: 'PayPal', campaign: 'Healthcare', country: 'UK', taxReceipt: false, avatarColor: '#4caf50' },
      { id: '3', date: '2024-01-13', donorName: 'Mike Wilson', donorEmail: 'mike@example.com', amount: 1000, currency: 'EUR', status: 'completed', paymentMethod: 'Bank Transfer', campaign: 'Disaster Relief', country: 'Germany', taxReceipt: false, avatarColor: '#ff9800' },
      { id: '4', date: '2024-01-12', donorName: 'Emma Davis', donorEmail: 'emma@example.com', amount: 150, currency: 'USD', status: 'failed', paymentMethod: 'Credit Card', campaign: 'Animal Welfare', country: 'Canada', taxReceipt: false, avatarColor: '#9c27b0' },
      { id: '5', date: '2024-01-11', donorName: 'Robert Brown', donorEmail: 'robert@example.com', amount: 750, currency: 'USD', status: 'completed', paymentMethod: 'PayPal', campaign: 'Education Fund', country: 'Australia', taxReceipt: true, avatarColor: '#00bcd4' },
      { id: '6', date: '2024-01-10', donorName: 'Lisa Anderson', donorEmail: 'lisa@example.com', amount: 300, currency: 'USD', status: 'completed', paymentMethod: 'Credit Card', campaign: 'Environment', country: 'USA', taxReceipt: true, avatarColor: '#795548' },
      { id: '7', date: '2024-01-09', donorName: 'David Miller', donorEmail: 'david@example.com', amount: 1200, currency: 'GBP', status: 'completed', paymentMethod: 'Bank Transfer', campaign: 'Healthcare', country: 'UK', taxReceipt: false, avatarColor: '#607d8b' },
      { id: '8', date: '2024-01-08', donorName: 'Maria Garcia', donorEmail: 'maria@example.com', amount: 85, currency: 'EUR', status: 'refunded', paymentMethod: 'Credit Card', campaign: 'Education Fund', country: 'Spain', taxReceipt: true, avatarColor: '#e91e63' },
      { id: '9', date: '2024-01-07', donorName: 'James Wilson', donorEmail: 'james@example.com', amount: 420, currency: 'USD', status: 'completed', paymentMethod: 'PayPal', campaign: 'Disaster Relief', country: 'USA', taxReceipt: true, avatarColor: '#3f51b5' },
      { id: '10', date: '2024-01-06', donorName: 'Sophia Chen', donorEmail: 'sophia@example.com', amount: 650, currency: 'USD', status: 'completed', paymentMethod: 'Credit Card', campaign: 'Animal Welfare', country: 'China', taxReceipt: false, avatarColor: '#009688' },
      { id: '11', date: '2024-01-05', donorName: 'Alex Turner', donorEmail: 'alex@example.com', amount: 120, currency: 'USD', status: 'pending', paymentMethod: 'PayPal', campaign: 'Environment', country: 'Canada', taxReceipt: true, avatarColor: '#ff5722' },
      { id: '12', date: '2024-01-04', donorName: 'Olivia Martinez', donorEmail: 'olivia@example.com', amount: 950, currency: 'USD', status: 'completed', paymentMethod: 'Credit Card', campaign: 'Healthcare', country: 'Mexico', taxReceipt: false, avatarColor: '#8bc34a' },
    ];

    const demoCampaigns: Campaign[] = [
      { name: 'Education Fund', donations: 450, amount: 35000, target: 50000, progress: 70, color: '#2196f3' },
      { name: 'Healthcare', donations: 320, amount: 22000, target: 30000, progress: 73, color: '#4caf50' },
      { name: 'Disaster Relief', donations: 280, amount: 18000, target: 25000, progress: 72, color: '#ff9800' },
      { name: 'Animal Welfare', donations: 150, amount: 8500, target: 15000, progress: 57, color: '#9c27b0' },
      { name: 'Environment', donations: 120, amount: 6800, target: 10000, progress: 68, color: '#00bcd4' },
    ];

    const demoPaymentMethods: PaymentMethodStat[] = [
      { method: 'Credit Card', count: 65, amount: 45680, percentage: 58, icon: <CreditCard />, color: '#2196f3' },
      { method: 'PayPal', count: 42, amount: 25400, percentage: 32, icon: <Payment />, color: '#4caf50' },
      { method: 'Bank Transfer', count: 18, amount: 14560, percentage: 10, icon: <AccountBalance />, color: '#ff9800' },
    ];

    const totalAmount = demoDonations.reduce((sum, d) => sum + d.amount, 0);
    const successful = demoDonations.filter(d => d.status === 'completed').length;
    const pending = demoDonations.filter(d => d.status === 'pending').length;
    const failed = demoDonations.filter(d => d.status === 'failed').length;
    const refunded = demoDonations.filter(d => d.status === 'refunded').length;
    const uniqueDonors = new Set(demoDonations.map(d => d.donorEmail)).size;

    setDonations(demoDonations);
    setCampaigns(demoCampaigns);
    setPaymentMethods(demoPaymentMethods);
    
    setSummary({
      totalAmount,
      totalDonations: demoDonations.length,
      averageDonation: totalAmount / demoDonations.length,
      successful,
      pending,
      failed,
      refunded,
      growth: 12.5,
      donors: uniqueDonors,
    });
  }, []);

  /* -------- HELPERS -------- */
  const statusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'failed': return 'error';
      case 'refunded': return 'info';
      default: return 'default';
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const filteredDonations = donations.filter((d) => {
    if (campaignFilter !== 'all' && d.campaign !== campaignFilter) return false;
    if (statusFilter !== 'all' && d.status !== statusFilter) return false;
    return true;
  });

  const summaryCards = [
    { 
      label: 'Total Raised', 
      value: `$${summary.totalAmount.toLocaleString()}`, 
      icon: <AttachMoney />,
      color: '#2196f3',
      change: summary.growth,
      trend: 'up' as const,
    },
    { 
      label: 'Donors', 
      value: summary.donors.toString(), 
      icon: <People />,
      color: '#4caf50',
      change: 8.2,
      trend: 'up' as const,
    },
    { 
      label: 'Avg Donation', 
      value: `$${summary.averageDonation.toFixed(2)}`, 
      icon: <Receipt />,
      color: '#ff9800',
      change: 5.2,
      trend: 'up' as const,
    },
    { 
      label: 'Success Rate', 
      value: `${((summary.successful / summary.totalDonations) * 100).toFixed(1)}%`, 
      icon: <TrendingUp />,
      color: '#9c27b0',
      change: 3.7,
      trend: 'up' as const,
    },
    { 
      label: 'Pending', 
      value: summary.pending.toString(), 
      icon: <Schedule />,
      color: '#00bcd4',
      change: -2.3,
      trend: 'down' as const,
    },
  ];

  const campaignOptions = [
    { value: 'all', label: 'All Campaigns' },
    ...campaigns.map(c => ({ value: c.name, label: c.name })),
  ];

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'completed', label: 'Completed' },
    { value: 'pending', label: 'Pending' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' },
  ];

  const timeRangeOptions = [
    { value: 'week', label: 'Last 7 Days' },
    { value: 'month', label: 'Last Month' },
    { value: 'quarter', label: 'Last Quarter' },
    { value: 'year', label: 'Last Year' },
    { value: 'custom', label: 'Custom Range' },
  ];

  /* ================= RENDER ================= */
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Container maxWidth="xl" sx={{ py: 3 }}>

        {/* ================= HEADER ================= */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 5, mb: 1 }}>
            <Box>
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Donations Report
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Complete donation analytics & performance insights
              </Typography>
            </Box>

            <Stack direction="row" spacing={2}>
              <Button 
                variant="outlined" 
                startIcon={<Download />}
                sx={{ borderRadius: 2 }}
              >
                Export Report
              </Button>
              <Button 
                variant="contained" 
                startIcon={<Refresh />}
                sx={{ borderRadius: 2 }}
              >
                Refresh Data
              </Button>
            </Stack>
          </Box>
        </Box>

        {/* ================= FILTERS ================= */}
        <Paper sx={{ p: 3, borderRadius: 2, boxShadow: 2, mb: 4 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Time Range</InputLabel>
                <Select 
                  value={timeRange} 
                  label="Time Range"
                  onChange={(e) => setTimeRange(e.target.value)}
                >
                  {timeRangeOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Campaign</InputLabel>
                <Select 
                  value={campaignFilter} 
                  label="Campaign"
                  onChange={(e) => setCampaignFilter(e.target.value)}
                >
                  {campaignOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select 
                  value={statusFilter} 
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {statusOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {timeRange === 'custom' && (
              <>
                <Grid item xs={12} md={3}>
                  <DatePicker
                    label="Start Date"
                    value={startDate}
                    onChange={setStartDate}
                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <DatePicker
                    label="End Date"
                    value={endDate}
                    onChange={setEndDate}
                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  />
                </Grid>
              </>
            )}
          </Grid>
        </Paper>

        {/* ================= SUMMARY CARDS ================= */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {summaryCards.map((card, index) => (
            <Grid item xs={12} sm={6} md={2.4} key={index}>
              <Card sx={{ borderRadius: 2, boxShadow: 2, height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        {card.label}
                      </Typography>
                      <Typography variant="h5" fontWeight="bold" gutterBottom>
                        {card.value}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        backgroundColor: `${card.color}20`,
                        borderRadius: 2,
                        p: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {React.cloneElement(card.icon, { sx: { color: card.color, fontSize: 24 } })}
                    </Box>
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: card.trend === 'up' ? 'success.main' : 'error.main',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                    }}
                  >
                    {card.trend === 'up' ? (
                      <TrendingUp fontSize="small" />
                    ) : (
                      <TrendingDown fontSize="small" />
                    )}
                    {Math.abs(card.change)}% from last period
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* ================= TABS ================= */}
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ mb: 4, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <BarChart fontSize="small" />
                Overview
              </Box>
            } 
          />
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Timeline fontSize="small" />
                Trends
              </Box>
            } 
          />
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PieChart fontSize="small" />
                Campaigns
              </Box>
            } 
          />
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Receipt fontSize="small" />
                Donations
              </Box>
            } 
          />
        </Tabs>
       

        {activeTab === 0 && (
          <Card sx={{ borderRadius: 2, boxShadow: 2, mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Monthly Trends
              </Typography>
              <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.50', borderRadius: 2 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Timeline sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
                  <Typography color="text.secondary">
                    Monthly donation trends chart
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Visual representation of donation patterns over time
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}

        {activeTab === 2 && (
          <Card sx={{ borderRadius: 2, boxShadow: 2, mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Campaign Distribution
              </Typography>
              <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'grey.50', borderRadius: 2 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <PieChart sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
                  <Typography color="text.secondary">
                    Campaign contribution pie chart
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Breakdown of donations by campaign
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}

        {activeTab === 3 && (
          <Card sx={{ borderRadius: 2, boxShadow: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    Recent Donations
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {filteredDonations.length} donations found
                  </Typography>
                </Box>
                <Chip 
                  label={`$${summary.totalAmount.toLocaleString()} total`} 
                  color="primary" 
                  variant="outlined"
                />
              </Box>

              <TableContainer>
                <Table>
                  <TableHead sx={{ backgroundColor: 'action.hover' }}>
                    <TableRow>
                      <TableCell>Donor</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Campaign</TableCell>
                      <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Payment</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="center">Receipt</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredDonations
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((donation) => (
                        <TableRow key={donation.id} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Avatar sx={{ bgcolor: donation.avatarColor, width: 36, height: 36 }}>
                                {getInitials(donation.donorName)}
                              </Avatar>
                              <Box>
                                <Typography variant="body2" fontWeight="medium">
                                  {donation.donorName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {donation.date}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" fontWeight="bold" color="primary">
                              ${donation.amount.toLocaleString()}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {donation.currency}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                            <Chip 
                              label={donation.campaign} 
                              size="small" 
                              variant="outlined"
                              sx={{ fontWeight: 500 }}
                            />
                          </TableCell>
                          <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                            <Typography variant="body2">
                              {donation.paymentMethod}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              size="small" 
                              label={donation.status} 
                              color={statusColor(donation.status) as any}
                              sx={{ fontWeight: 500 }}
                            />
                          </TableCell>
                          <TableCell align="center">
                            {donation.taxReceipt ? (
                              <CheckCircle color="success" fontSize="small" />
                            ) : (
                              <Error color="action" fontSize="small" />
                            )}
                          </TableCell>
                          <TableCell align="right">
                            <IconButton size="small">
                              <Visibility fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <TablePagination
                component="div"
                count={filteredDonations.length}
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={(_, p) => setPage(p)}
                onRowsPerPageChange={(e) => setRowsPerPage(+e.target.value)}
                rowsPerPageOptions={[5, 10, 25]}
              />
            </CardContent>
          </Card>
        )}

        {/* ================= QUICK STATS FOOTER ================= */}
        <Paper sx={{ p: 3, borderRadius: 2, boxShadow: 2, mt: 4 }}>
          <Grid container spacing={3}>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="primary">
                  ${summary.totalAmount.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Raised
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="success.main">
                  {summary.successful}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Successful
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="warning.main">
                  {campaigns.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Active Campaigns
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="info.main">
                  {summary.donors}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Unique Donors
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>

      </Container>
    </LocalizationProvider>
  );
};

export default DonationsReportPage;