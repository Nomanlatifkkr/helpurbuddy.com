import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Stack,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  Select,
  FormControl,
  InputLabel,
  MenuItem,
  CircularProgress,
  Alert,
  Grid,
  Card,
  CardContent,
  Breadcrumbs,
  Link,
  Tabs,
  Tab,
  Divider,
  alpha,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Search,
  FilterList,
  Download,
  Refresh,
  CheckCircle,
  Pending,
  Cancel,
  Warning,
  Sync,
  MoreVert,
  Comment,
  Edit,
  Visibility,
  Paid,
  Email,
  Receipt,
  PersonAdd,
  Image as ImageIcon,
  TrendingUp,
  Schedule,
  Home,
  NavigateNext,
  ArrowUpward,
  ArrowDownward,
  FileUpload,
  Person,
  Category,
  CalendarToday,
  AttachMoney,
  Sort,
  CloudDownload,
  BarChart,
} from '@mui/icons-material';
import { donationAPI,type Donation,type DonationStats, formatDonationCurrency, getDonationStatusConfig, getDonationCategoryLabel } from '../lib/api/donationAPI';
import toast from 'react-hot-toast';
import { format, subDays, parseISO, isWithinInterval, startOfDay, endOfDay } from 'date-fns';

const DonationsPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  // State for donations and stats
  const [allDonations, setAllDonations] = useState<Donation[]>([]); // All loaded donations
  const [filteredDonations, setFilteredDonations] = useState<Donation[]>([]); // Filtered donations for display
  const [stats, setStats] = useState<DonationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  
  // Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  
  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalDonations, setTotalDonations] = useState(0);
  
  // Dialog state
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [beneficiaryDialogOpen, setBeneficiaryDialogOpen] = useState(false);
  const [receiptDialogOpen, setReceiptDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  
  // Form state
  const [newStatus, setNewStatus] = useState<string>('');
  const [statusNotes, setStatusNotes] = useState<string>('');
  const [beneficiaryForm, setBeneficiaryForm] = useState({
    name: '',
    location: '',
    age: '',
    details: ''
  });
  const [receiptForm, setReceiptForm] = useState({
    certificateNo: ''
  });
  const [emailForm, setEmailForm] = useState({
    subject: '',
    message: ''
  });
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imageCaption, setImageCaption] = useState('');

  // Load donations - now loads all data at once
  const loadDonations = useCallback(async () => {
    try {
      setLoading(true);
      // Load all donations without filters
      const response = await donationAPI.getAllDonationsAdmin({
        page: 1,
        limit: 1000, // Load more data at once
      });

      setAllDonations(response.donations);
      setTotalDonations(response.pagination.total);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load donations');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load stats
  const loadStats = useCallback(async () => {
    try {
      setLoadingStats(true);
      const response = await donationAPI.getDashboardStats();
      setStats(response.stats);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load statistics');
    } finally {
      setLoadingStats(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadDonations();
    loadStats();
  }, [loadDonations, loadStats]);

  // Apply filters to donations - frontend filtering
  useEffect(() => {
    if (allDonations.length === 0) {
      setFilteredDonations([]);
      return;
    }

    let filtered = [...allDonations];

    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(donation =>
        donation.name.toLowerCase().includes(term) ||
        donation.email.toLowerCase().includes(term) ||
        donation.trackingId.toLowerCase().includes(term) ||
        (donation.mobile && donation.mobile.includes(term))
      );
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(donation => donation.status === filterStatus);
    }

    // Apply category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(donation => donation.category === filterCategory);
    }

    // Apply date filter
    if (startDate || endDate) {
      filtered = filtered.filter(donation => {
        const donationDate = parseISO(donation.createdAt);
        let start = startDate ? startOfDay(parseISO(startDate)) : null;
        let end = endDate ? endOfDay(parseISO(endDate)) : null;

        if (start && end) {
          return isWithinInterval(donationDate, { start, end });
        } else if (start) {
          return donationDate >= start;
        } else if (end) {
          return donationDate <= end;
        }
        return true;
      });
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    setFilteredDonations(filtered);
    setPage(0); // Reset to first page when filters change
  }, [allDonations, searchTerm, filterStatus, filterCategory, startDate, endDate]);

  // Update total donations when filtered donations change
  useEffect(() => {
    setTotalDonations(filteredDonations.length);
  }, [filteredDonations]);

  // Get donations for current page
  const paginatedDonations = useMemo(() => {
    const startIndex = page * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    return filteredDonations.slice(startIndex, endIndex);
  }, [filteredDonations, page, rowsPerPage]);

  // Handle status update
  const handleStatusUpdate = async () => {
    if (!selectedDonation) return;

    try {
      await donationAPI.updateDonationStatus(selectedDonation._id, {
        status: newStatus,
        notes: statusNotes
      });
      
      toast.success('Status updated successfully');
      setStatusDialogOpen(false);
      setNewStatus('');
      setStatusNotes('');
      
      // Update local data
      const updatedDonations = allDonations.map(donation => 
        donation._id === selectedDonation._id 
          ? { ...donation, status: newStatus } 
          : donation
      );
      setAllDonations(updatedDonations);
      
      // Update stats if needed
      if (stats) {
        loadStats(); // Reload stats as they might have changed
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  // Handle beneficiary assignment
  const handleAssignBeneficiary = async () => {
    if (!selectedDonation) return;

    try {
      await donationAPI.assignBeneficiary(selectedDonation._id, {
        name: beneficiaryForm.name,
        location: beneficiaryForm.location,
        age: beneficiaryForm.age ? parseInt(beneficiaryForm.age) : undefined,
        details: beneficiaryForm.details
      });
      
      toast.success('Beneficiary assigned successfully');
      setBeneficiaryDialogOpen(false);
      setBeneficiaryForm({ name: '', location: '', age: '', details: '' });
      
      // Update local data
      const updatedDonations = allDonations.map(donation => 
        donation._id === selectedDonation._id 
          ? { 
              ...donation, 
              beneficiary: {
                name: beneficiaryForm.name,
                location: beneficiaryForm.location,
                age: beneficiaryForm.age ? parseInt(beneficiaryForm.age) : undefined,
                details: beneficiaryForm.details
              }
            } 
          : donation
      );
      setAllDonations(updatedDonations);
    } catch (error: any) {
      toast.error(error.message || 'Failed to assign beneficiary');
    }
  };

  // Handle receipt generation
  const handleGenerateReceipt = async () => {
    if (!selectedDonation) return;

    try {
      await donationAPI.generateTaxReceipt(selectedDonation._id, {
        certificateNo: receiptForm.certificateNo || undefined
      });
      
      toast.success('Tax receipt generated successfully');
      setReceiptDialogOpen(false);
      setReceiptForm({ certificateNo: '' });
      
      // Update local data
      const updatedDonations = allDonations.map(donation => 
        donation._id === selectedDonation._id 
          ? { 
              ...donation, 
              taxCertificateNo: receiptForm.certificateNo || `TAX-${Date.now()}`
            } 
          : donation
      );
      setAllDonations(updatedDonations);
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate receipt');
    }
  };

  // Handle image upload
  const handleImageUpload = async () => {
    if (!selectedDonation || imageFiles.length === 0) return;

    try {
      const formData = new FormData();
      imageFiles.forEach(file => {
        formData.append('images', file);
      });
      
      if (imageCaption) {
        formData.append('caption', imageCaption);
      }
      
      await donationAPI.uploadDonationImages(selectedDonation._id, formData);
      
      toast.success('Images uploaded successfully');
      setImageDialogOpen(false);
      setImageFiles([]);
      setImageCaption('');
      
      // In a real app, you would fetch the updated donation with images
      // For now, we'll just reload the data
      loadDonations();
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload images');
    }
  };

  // Handle CSV export - export filtered data
  const handleExportCSV = () => {
    try {
      // Create CSV content using filtered donations
      const headers = [
        'Tracking ID',
        'Donor Name',
        'Email',
        'Amount',
        'Category',
        'Status',
        'Payment Method',
        'Created Date',
        'Beneficiary Name',
        'Beneficiary Location',
        'Tax Certificate No'
      ];

      const csvData = filteredDonations.map(donation => [
        donation.trackingId,
        donation.isAnonymous ? 'Anonymous' : donation.name,
        donation.email || '',
        donation.amount.toString(),
        getDonationCategoryLabel(donation.category),
        getDonationStatusConfig(donation.status).label,
        donation.paymentMethod || '',
        format(new Date(donation.createdAt), 'yyyy-MM-dd HH:mm:ss'),
        donation.beneficiary?.name || '',
        donation.beneficiary?.location || '',
        donation.taxCertificateNo || ''
      ]);

      const csvContent = [
        headers.join(','),
        ...csvData.map(row => 
          row.map(cell => `"${cell ? cell.toString().replace(/"/g, '""') : ''}"`).join(',')
        )
      ].join('\n');

      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `donations_export_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success(`CSV exported successfully (${filteredDonations.length} records)`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to export CSV');
    }
  };

  // Handle send email
  const handleSendEmail = async () => {
    if (!selectedDonation) return;

    try {
      await donationAPI.sendDonorEmail(
        selectedDonation._id,
        emailForm.subject,
        emailForm.message
      );
      
      toast.success('Email sent successfully');
      setEmailDialogOpen(false);
      setEmailForm({ subject: '', message: '' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to send email');
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd MMM yyyy');
  };

  // Format time
  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'hh:mm a');
  };

  // Handle page change
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Reset filters
  const resetFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterCategory('all');
    setStartDate('');
    setEndDate('');
    setPage(0);
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Pending fontSize="small" />;
      case 'paid': return <Paid fontSize="small" />;
      case 'accepted': return <CheckCircle fontSize="small" />;
      case 'completed': return <CheckCircle fontSize="small" />;
      case 'failed': return <Warning fontSize="small" />;
      case 'cancelled': return <Cancel fontSize="small" />;
      default: return <Pending fontSize="small" />;
    }
  };

  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setImageFiles(Array.from(event.target.files));
    }
  };

  // Quick date filters
  const applyQuickDateFilter = (days: number) => {
    const end = new Date();
    const start = subDays(end, days);
    setStartDate(format(start, 'yyyy-MM-dd'));
    setEndDate(format(end, 'yyyy-MM-dd'));
  };

  return (
    <Box sx={{ 
      width: '100%', 
      p: { xs: 2, sm: 3 },
      backgroundColor: 'background.default',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          alignItems={{ xs: 'flex-start', sm: 'center' }} 
          justifyContent="space-between"
          spacing={2}
          mb={3}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar
              sx={{
                width: { xs: 48, sm: 56 },
                height: { xs: 48, sm: 56 },
                bgcolor: 'primary.main',
                color: 'white',
                boxShadow: 2
              }}
            >
              <Paid />
            </Avatar>
            <Box>
              <Typography 
                variant={isMobile ? "h5" : "h4"} 
                fontWeight={700} 
                color="text.primary"
              >
                Donation Management
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{ 
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  mt: 0.5 
                }}
              >
                Manage and track all donations, update status, assign beneficiaries, and generate receipts
              </Typography>
              {!loading && (
                <Typography 
                  variant="caption" 
                  color="text.secondary"
                  sx={{ 
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    mt: 0.5,
                    display: 'block'
                  }}
                >
                  Showing {paginatedDonations.length} of {filteredDonations.length} donations ({allDonations.length} total loaded)
                </Typography>
              )}
            </Box>
          </Stack>
          
          <Button
            variant="contained"
            startIcon={<CloudDownload />}
            onClick={handleExportCSV}
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1.2,
              fontSize: { xs: '0.875rem', sm: '1rem' },
              boxShadow: 2,
              '&:hover': {
                boxShadow: 4,
                transform: 'translateY(-2px)',
                transition: 'all 0.2s'
              }
            }}
          >
            Export CSV
          </Button>
        </Stack>

        {/* Stats Summary - Improved Layout */}
        {!loadingStats && stats && (
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} lg={3}>
              <Card 
                sx={{ 
                  borderRadius: 2, 
                  boxShadow: 2,
                  borderLeft: `4px solid ${theme.palette.primary.main}`,
                  height: '100%',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar 
                      sx={{ 
                        bgcolor: alpha(theme.palette.primary.main, 0.1), 
                        color: 'primary.main',
                        width: 48,
                        height: 48
                      }}
                    >
                      <AttachMoney />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography 
                        variant="h5" 
                        fontWeight={700}
                        sx={{ 
                          fontSize: { xs: '1.25rem', sm: '1.5rem' },
                          lineHeight: 1.2 
                        }}
                      >
                        {formatDonationCurrency(stats.total.amount)}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                      >
                        Total Raised
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} lg={3}>
              <Card 
                sx={{ 
                  borderRadius: 2, 
                  boxShadow: 2,
                  borderLeft: `4px solid ${theme.palette.success.main}`,
                  height: '100%',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar 
                      sx={{ 
                        bgcolor: alpha(theme.palette.success.main, 0.1), 
                        color: 'success.main',
                        width: 48,
                        height: 48
                      }}
                    >
                      <TrendingUp />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography 
                        variant="h5" 
                        fontWeight={700}
                        sx={{ 
                          fontSize: { xs: '1.25rem', sm: '1.5rem' },
                          lineHeight: 1.2 
                        }}
                      >
                        {stats.today.count}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                      >
                        Today
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} lg={3}>
              <Card 
                sx={{ 
                  borderRadius: 2, 
                  boxShadow: 2,
                  borderLeft: `4px solid ${theme.palette.info.main}`,
                  height: '100%',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar 
                      sx={{ 
                        bgcolor: alpha(theme.palette.info.main, 0.1), 
                        color: 'info.main',
                        width: 48,
                        height: 48
                      }}
                    >
                      <Schedule />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography 
                        variant="h5" 
                        fontWeight={700}
                        sx={{ 
                          fontSize: { xs: '1.25rem', sm: '1.5rem' },
                          lineHeight: 1.2 
                        }}
                      >
                        {stats.thisMonth.count}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                      >
                        This Month
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} lg={3}>
              <Card 
                sx={{ 
                  borderRadius: 2, 
                  boxShadow: 2,
                  borderLeft: `4px solid ${theme.palette.warning.main}`,
                  height: '100%',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar 
                      sx={{ 
                        bgcolor: alpha(theme.palette.warning.main, 0.1), 
                        color: 'warning.main',
                        width: 48,
                        height: 48
                      }}
                    >
                      <Pending />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography 
                        variant="h5" 
                        fontWeight={700}
                        sx={{ 
                          fontSize: { xs: '1.25rem', sm: '1.5rem' },
                          lineHeight: 1.2 
                        }}
                      >
                        {stats.statusCounts.pending || 0}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                      >
                        Pending
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>

      {/* Filters Card */}
      <Paper 
        sx={{ 
          p: { xs: 2, sm: 3 }, 
          mb: 3, 
          borderRadius: 2, 
          boxShadow: 2,
          backgroundColor: 'background.paper'
        }}
      >
        <Stack spacing={2}>
          {/* Search and Quick Actions */}
          <Stack 
            direction={{ xs: 'column', md: 'row' }} 
            spacing={2} 
            alignItems={{ xs: 'stretch', md: 'center' }}
          >
            <Box sx={{ flex: 1, width: '100%' }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by name, email, tracking ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1,
                    backgroundColor: 'background.default',
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                  sx: {
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }
                }}
              />
            </Box>
            
            <Stack 
              direction="row" 
              spacing={1}
              sx={{ 
                flexShrink: 0,
                justifyContent: { xs: 'space-between', md: 'flex-end' }
              }}
            >
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => {
                  resetFilters();
                  loadDonations();
                  loadStats();
                }}
                sx={{ 
                  borderRadius: 1,
                  px: { xs: 2, sm: 3 }
                }}
              >
                Refresh
              </Button>
              
              <Button
                variant="contained"
                startIcon={<Download />}
                onClick={handleExportCSV}
                sx={{ 
                  borderRadius: 1,
                  px: { xs: 2, sm: 3 },
                  display: { xs: 'none', md: 'flex' }
                }}
              >
                Export
              </Button>
            </Stack>
          </Stack>

          {/* Filter Controls */}
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  label="Status"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="paid">Paid</MenuItem>
                  <MenuItem value="accepted">Accepted</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="failed">Failed</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select
                  value={filterCategory}
                  label="Category"
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <MenuItem value="all">All Categories</MenuItem>
                  <MenuItem value="education">Education</MenuItem>
                  <MenuItem value="healthcare">Healthcare</MenuItem>
                  <MenuItem value="stray_dog">Stray Dogs</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="Start Date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputLabelProps={{ 
                  shrink: true,
                  sx: { fontSize: { xs: '0.875rem', sm: '1rem' } }
                }}
                inputProps={{
                  sx: { fontSize: { xs: '0.875rem', sm: '1rem' } }
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="End Date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                InputLabelProps={{ 
                  shrink: true,
                  sx: { fontSize: { xs: '0.875rem', sm: '1rem' } }
                }}
                inputProps={{
                  sx: { fontSize: { xs: '0.875rem', sm: '1rem' } }
                }}
              />
            </Grid>
          </Grid>

          {/* Quick Date Filters */}
          <Stack 
            direction="row" 
            spacing={1} 
            flexWrap="wrap"
            sx={{ 
              alignItems: 'center',
              '& .MuiButton-root': {
                my: 0.5
              }
            }}
          >
            <Typography 
              variant="body2" 
              color="text.secondary" 
              sx={{ 
                mr: 2, 
                alignSelf: 'center',
                fontSize: { xs: '0.75rem', sm: '0.875rem' }
              }}
            >
              Quick Filters:
            </Typography>
            <Button 
              size="small" 
              variant="outlined" 
              onClick={() => applyQuickDateFilter(7)}
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              Last 7 Days
            </Button>
            <Button 
              size="small" 
              variant="outlined" 
              onClick={() => applyQuickDateFilter(30)}
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              Last 30 Days
            </Button>
            <Button 
              size="small" 
              variant="outlined" 
              onClick={() => applyQuickDateFilter(90)}
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              Last 90 Days
            </Button>
            <Button 
              size="small" 
              variant="outlined" 
              onClick={() => {
                const today = new Date();
                const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
                setStartDate(format(firstDay, 'yyyy-MM-dd'));
                setEndDate(format(today, 'yyyy-MM-dd'));
              }}
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              This Month
            </Button>
            {(filterStatus !== 'all' || filterCategory !== 'all' || searchTerm || startDate || endDate) && (
              <Button 
                size="small" 
                variant="text" 
                onClick={resetFilters}
                sx={{ 
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  color: 'primary.main'
                }}
              >
                Clear Filters
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>

      {/* Donations Table */}
      <Paper sx={{ 
        borderRadius: 2, 
        boxShadow: 2, 
        overflow: 'hidden',
        backgroundColor: 'background.paper'
      }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <TableContainer sx={{ maxHeight: 600 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ 
                      fontWeight: 700, 
                      backgroundColor: 'background.default',
                      borderBottom: `2px solid ${theme.palette.divider}`,
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}>
                      Donor
                    </TableCell>
                    <TableCell sx={{ 
                      fontWeight: 700, 
                      backgroundColor: 'background.default',
                      borderBottom: `2px solid ${theme.palette.divider}`,
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}>
                      Amount
                    </TableCell>
                    <TableCell sx={{ 
                      fontWeight: 700, 
                      backgroundColor: 'background.default',
                      borderBottom: `2px solid ${theme.palette.divider}`,
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}>
                      Category
                    </TableCell>
                    <TableCell sx={{ 
                      fontWeight: 700, 
                      backgroundColor: 'background.default',
                      borderBottom: `2px solid ${theme.palette.divider}`,
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}>
                      Status
                    </TableCell>
                    <TableCell sx={{ 
                      fontWeight: 700, 
                      backgroundColor: 'background.default',
                      borderBottom: `2px solid ${theme.palette.divider}`,
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}>
                      Date
                    </TableCell>
                    <TableCell sx={{ 
                      fontWeight: 700, 
                      backgroundColor: 'background.default',
                      borderBottom: `2px solid ${theme.palette.divider}`,
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }}>
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedDonations.map((donation) => {
                    const statusConfig = getDonationStatusConfig(donation.status);
                    return (
                      <TableRow 
                        key={donation._id} 
                        hover
                        sx={{ 
                          '&:hover': {
                            backgroundColor: alpha(theme.palette.primary.main, 0.04)
                          }
                        }}
                      >
                        {/* Donor */}
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={2}>
                            <Avatar
                              sx={{
                                width: { xs: 32, sm: 36 },
                                height: { xs: 32, sm: 36 },
                                bgcolor: donation.isAnonymous ? 'grey.400' : 'primary.main',
                                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                                fontWeight: 600
                              }}
                            >
                              {donation.isAnonymous ? 'A' : donation.name.charAt(0)}
                            </Avatar>
                            <Box>
                              <Typography 
                                variant="body2" 
                                fontWeight={600}
                                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                              >
                                {donation.isAnonymous ? 'Anonymous' : donation.name}
                              </Typography>
                              <Typography 
                                variant="caption" 
                                color="text.secondary"
                                sx={{ 
                                  display: 'block',
                                  fontSize: { xs: '0.7rem', sm: '0.75rem' }
                                }}
                              >
                                {donation.trackingId}
                              </Typography>
                              {donation.isAnonymous && (
                                <Chip
                                  label="Anonymous"
                                  size="small"
                                  sx={{ 
                                    height: 16, 
                                    fontSize: '0.6rem',
                                    mt: 0.5 
                                  }}
                                />
                              )}
                            </Box>
                          </Stack>
                        </TableCell>

                        {/* Amount */}
                        <TableCell>
                          <Typography 
                            variant="body2" 
                            fontWeight={700} 
                            color="primary.main"
                            sx={{ 
                              fontSize: { xs: '0.875rem', sm: '1rem' },
                              lineHeight: 1.2
                            }}
                          >
                            {formatDonationCurrency(donation.amount)}
                          </Typography>
                          {donation.impactDetails && (
                            <Typography 
                              variant="caption" 
                              color="text.secondary"
                              sx={{ 
                                display: 'block',
                                fontSize: { xs: '0.7rem', sm: '0.75rem' }
                              }}
                            >
                              Impacts {donation.impactDetails.livesImpacted} lives
                            </Typography>
                          )}
                        </TableCell>

                        {/* Category */}
                        <TableCell>
                          <Chip
                            label={getDonationCategoryLabel(donation.category)}
                            size="small"
                            sx={{ 
                              borderRadius: 1,
                              textTransform: 'capitalize',
                              fontSize: { xs: '0.7rem', sm: '0.875rem' }
                            }}
                          />
                        </TableCell>

                        {/* Status */}
                        <TableCell>
                          <Chip
                            icon={getStatusIcon(donation.status)}
                            label={statusConfig.label}
                            size="small"
                            sx={{
                              borderRadius: 2,
                              backgroundColor: `${statusConfig.color}15`,
                              color: statusConfig.color,
                              border: `1px solid ${statusConfig.color}40`,
                              fontWeight: 600,
                              fontSize: { xs: '0.7rem', sm: '0.875rem' }
                            }}
                          />
                        </TableCell>

                        {/* Date */}
                        <TableCell>
                          <Typography 
                            variant="body2"
                            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                          >
                            {formatDate(donation.createdAt)}
                          </Typography>
                          <Typography 
                            variant="caption" 
                            color="text.secondary"
                            sx={{ 
                              fontSize: { xs: '0.7rem', sm: '0.75rem' }
                            }}
                          >
                            {formatTime(donation.createdAt)}
                          </Typography>
                        </TableCell>

                        {/* Actions */}
                        <TableCell>
                          <Stack 
                            direction="row" 
                            spacing={0.5}
                            flexWrap="wrap"
                          >
                            <Tooltip title="View Details">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedDonation(donation);
                                  setDetailsDialogOpen(true);
                                }}
                                sx={{ 
                                  '&:hover': { 
                                    backgroundColor: alpha(theme.palette.info.main, 0.1),
                                    color: 'info.main'
                                  }
                                }}
                              >
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            
                            <Tooltip title="Update Status">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedDonation(donation);
                                  setNewStatus(donation.status);
                                  setStatusDialogOpen(true);
                                }}
                                sx={{ 
                                  '&:hover': { 
                                    backgroundColor: alpha(theme.palette.warning.main, 0.1),
                                    color: 'warning.main'
                                  }
                                }}
                              >
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Assign Beneficiary">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedDonation(donation);
                                  setBeneficiaryForm({
                                    name: donation.beneficiary?.name || '',
                                    location: donation.beneficiary?.location || '',
                                    age: donation.beneficiary?.age?.toString() || '',
                                    details: donation.beneficiary?.details || ''
                                  });
                                  setBeneficiaryDialogOpen(true);
                                }}
                                sx={{ 
                                  '&:hover': { 
                                    backgroundColor: alpha(theme.palette.success.main, 0.1),
                                    color: 'success.main'
                                  }
                                }}
                              >
                                <PersonAdd fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Upload Images">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedDonation(donation);
                                  setImageDialogOpen(true);
                                }}
                                sx={{ 
                                  '&:hover': { 
                                    backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                                    color: 'secondary.main'
                                  }
                                }}
                              >
                                <ImageIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Generate Receipt">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedDonation(donation);
                                  setReceiptForm({
                                    certificateNo: donation.taxCertificateNo || ''
                                  });
                                  setReceiptDialogOpen(true);
                                }}
                                sx={{ 
                                  '&:hover': { 
                                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                    color: 'primary.main'
                                  }
                                }}
                              >
                                <Receipt fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Send Email">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedDonation(donation);
                                  setEmailDialogOpen(true);
                                }}
                                sx={{ 
                                  '&:hover': { 
                                    backgroundColor: alpha(theme.palette.error.main, 0.1),
                                    color: 'error.main'
                                  }
                                }}
                              >
                                <Email fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {paginatedDonations.length === 0 && (
                <Box sx={{ 
                  py: 8, 
                  textAlign: 'center', 
                  color: 'text.secondary' 
                }}>
                  <Paid sx={{ 
                    fontSize: { xs: 36, sm: 48 }, 
                    mb: 2, 
                    opacity: 0.5 
                  }} />
                  <Typography 
                    variant="h6" 
                    gutterBottom
                    sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                  >
                    No donations found
                  </Typography>
                  <Typography 
                    variant="body2"
                    sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                  >
                    {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' || startDate || endDate 
                      ? 'Try adjusting your search filters' 
                      : 'No donations available'}
                  </Typography>
                  {(searchTerm || filterStatus !== 'all' || filterCategory !== 'all' || startDate || endDate) && (
                    <Button
                      variant="text"
                      onClick={resetFilters}
                      sx={{ mt: 2 }}
                    >
                      Clear all filters
                    </Button>
                  )}
                </Box>
              )}
            </TableContainer>

            {/* Pagination */}
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={totalDonations}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{
                borderTop: '1px solid',
                borderColor: 'divider',
                '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
            />
          </>
        )}
      </Paper>

      {/* Mobile Export FAB */}
      {isMobile && (
        <Button
          variant="contained"
          startIcon={<CloudDownload />}
          onClick={handleExportCSV}
          sx={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            borderRadius: '50%',
            width: 56,
            height: 56,
            minWidth: 0,
            padding: 0,
            boxShadow: 4,
            '& .MuiButton-startIcon': {
              margin: 0
            }
          }}
        />
      )}

      {/* All existing dialogs remain exactly the same */}
      {/* Status Update Dialog */}
      <Dialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Update Donation Status</DialogTitle>
        <DialogContent>
          {selectedDonation && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Donation: {selectedDonation.trackingId}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Donor: {selectedDonation.name}
              </Typography>
            </Box>
          )}
          
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>New Status</InputLabel>
            <Select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              label="New Status"
            >
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="paid">Paid</MenuItem>
              <MenuItem value="accepted">Accepted</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="failed">Failed</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>
          
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Notes (Optional)"
            placeholder="Add any notes about this status change..."
            sx={{ mt: 3 }}
            value={statusNotes}
            onChange={(e) => setStatusNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleStatusUpdate}
            variant="contained"
            disabled={!newStatus}
          >
            Update Status
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Beneficiary Dialog */}
      <Dialog
        open={beneficiaryDialogOpen}
        onClose={() => setBeneficiaryDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Assign Beneficiary</DialogTitle>
        <DialogContent>
          {selectedDonation && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Donation Amount: {formatDonationCurrency(selectedDonation.amount)}
              </Typography>
            </Box>
          )}
          
          <TextField
            fullWidth
            label="Beneficiary Name *"
            value={beneficiaryForm.name}
            onChange={(e) => setBeneficiaryForm({...beneficiaryForm, name: e.target.value})}
            sx={{ mt: 2 }}
          />
          
          <TextField
            fullWidth
            label="Location *"
            value={beneficiaryForm.location}
            onChange={(e) => setBeneficiaryForm({...beneficiaryForm, location: e.target.value})}
            sx={{ mt: 2 }}
          />
          
          <TextField
            fullWidth
            label="Age (Optional)"
            type="number"
            value={beneficiaryForm.age}
            onChange={(e) => setBeneficiaryForm({...beneficiaryForm, age: e.target.value})}
            sx={{ mt: 2 }}
          />
          
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Details (Optional)"
            placeholder="Add beneficiary details..."
            value={beneficiaryForm.details}
            onChange={(e) => setBeneficiaryForm({...beneficiaryForm, details: e.target.value})}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBeneficiaryDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleAssignBeneficiary}
            variant="contained"
            disabled={!beneficiaryForm.name || !beneficiaryForm.location}
          >
            Assign Beneficiary
          </Button>
        </DialogActions>
      </Dialog>

      {/* Generate Receipt Dialog */}
      <Dialog
        open={receiptDialogOpen}
        onClose={() => setReceiptDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Generate Tax Receipt</DialogTitle>
        <DialogContent>
          {selectedDonation && (
            <Alert severity="info" sx={{ mb: 2 }}>
              This will generate and email a tax receipt to {selectedDonation.email}
            </Alert>
          )}
          
          <TextField
            fullWidth
            label="Certificate Number (Optional)"
            placeholder="e.g., 80G-2024-001"
            value={receiptForm.certificateNo}
            onChange={(e) => setReceiptForm({ certificateNo: e.target.value })}
            sx={{ mt: 2 }}
            helperText="Leave blank to auto-generate"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReceiptDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleGenerateReceipt}
            variant="contained"
          >
            Generate Receipt
          </Button>
        </DialogActions>
      </Dialog>

      {/* Upload Images Dialog */}
      <Dialog
        open={imageDialogOpen}
        onClose={() => setImageDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Upload Images</DialogTitle>
        <DialogContent>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            style={{ display: 'none' }}
            id="image-upload"
          />
          
          <Button
            variant="outlined"
            component="label"
            htmlFor="image-upload"
            startIcon={<FileUpload />}
            sx={{ mt: 2 }}
          >
            Select Images
          </Button>
          
          {imageFiles.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Selected files: {imageFiles.length}
              </Typography>
            </Box>
          )}
          
          <TextField
            fullWidth
            label="Caption (Optional)"
            value={imageCaption}
            onChange={(e) => setImageCaption(e.target.value)}
            sx={{ mt: 2 }}
            placeholder="Add a caption for these images"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImageDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleImageUpload}
            variant="contained"
            disabled={imageFiles.length === 0}
          >
            Upload Images
          </Button>
        </DialogActions>
      </Dialog>

      {/* Send Email Dialog */}
      <Dialog
        open={emailDialogOpen}
        onClose={() => setEmailDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Send Email to Donor</DialogTitle>
        <DialogContent>
          {selectedDonation && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                To: {selectedDonation.name} ({selectedDonation.email})
              </Typography>
            </Box>
          )}
          
          <TextField
            fullWidth
            label="Subject *"
            value={emailForm.subject}
            onChange={(e) => setEmailForm({...emailForm, subject: e.target.value})}
            sx={{ mt: 2 }}
          />
          
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Message *"
            value={emailForm.message}
            onChange={(e) => setEmailForm({...emailForm, message: e.target.value})}
            sx={{ mt: 2 }}
            placeholder="Type your message here..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEmailDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSendEmail}
            variant="contained"
            disabled={!emailForm.subject || !emailForm.message}
          >
            Send Email
          </Button>
        </DialogActions>
      </Dialog>

      {/* Donation Details Dialog */}
      <Dialog
        open={detailsDialogOpen}
        onClose={() => setDetailsDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedDonation && (
          <>
            <DialogTitle>Donation Details</DialogTitle>
            <DialogContent>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Donor Information
                  </Typography>
                  <Stack spacing={1}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Name
                      </Typography>
                      <Typography variant="body2">
                        {selectedDonation.isAnonymous ? 'Anonymous' : selectedDonation.name}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Email
                      </Typography>
                      <Typography variant="body2">
                        {selectedDonation.isAnonymous ? 'Not available' : selectedDonation.email}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Mobile
                      </Typography>
                      <Typography variant="body2">
                        {selectedDonation.isAnonymous ? 'Not available' : selectedDonation.mobile}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Anonymous
                      </Typography>
                      <Typography variant="body2">
                        {selectedDonation.isAnonymous ? 'Yes' : 'No'}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    Donation Information
                  </Typography>
                  <Stack spacing={1}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Tracking ID
                      </Typography>
                      <Typography variant="body2">
                        {selectedDonation.trackingId}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Amount
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {formatDonationCurrency(selectedDonation.amount)}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Category
                      </Typography>
                      <Typography variant="body2">
                        {getDonationCategoryLabel(selectedDonation.category)}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Status
                      </Typography>
                      <Chip
                        label={getDonationStatusConfig(selectedDonation.status).label}
                        size="small"
                        sx={{ 
                          backgroundColor: `${getDonationStatusConfig(selectedDonation.status).color}15`,
                          color: getDonationStatusConfig(selectedDonation.status).color,
                        }}
                      />
                    </Box>
                  </Stack>
                </Grid>

                {selectedDonation.beneficiary && (
                  <Grid item xs={12}>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                      Beneficiary Information
                    </Typography>
                    <Stack spacing={1}>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Name
                        </Typography>
                        <Typography variant="body2">
                          {selectedDonation.beneficiary.name}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Location
                        </Typography>
                        <Typography variant="body2">
                          {selectedDonation.beneficiary.location}
                        </Typography>
                      </Box>
                      {selectedDonation.beneficiary.age && (
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Age
                          </Typography>
                          <Typography variant="body2">
                            {selectedDonation.beneficiary.age}
                          </Typography>
                        </Box>
                      )}
                      {selectedDonation.beneficiary.details && (
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Details
                          </Typography>
                          <Typography variant="body2">
                            {selectedDonation.beneficiary.details}
                          </Typography>
                        </Box>
                      )}
                    </Stack>
                  </Grid>
                )}

                {selectedDonation.images && selectedDonation.images.length > 0 && (
                  <Grid item xs={12}>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                      Images ({selectedDonation.images.length})
                    </Typography>
                    <Grid container spacing={1}>
                      {selectedDonation.images.map((image, index) => (
                        <Grid item xs={6} sm={4} md={3} key={index}>
                          <Box
                            component="img"
                            src={image.url}
                            alt={image.caption || 'Donation image'}
                            sx={{
                              width: '100%',
                              height: 100,
                              objectFit: 'cover',
                              borderRadius: 1,
                              border: '1px solid',
                              borderColor: 'divider',
                            }}
                          />
                          {image.caption && (
                            <Typography variant="caption" color="text.secondary">
                              {image.caption}
                            </Typography>
                          )}
                        </Grid>
                      ))}
                    </Grid>
                  </Grid>
                )}

                {selectedDonation.notes && (
                  <Grid item xs={12}>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                      Notes
                    </Typography>
                    <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                      <Typography variant="body2">
                        {selectedDonation.notes}
                      </Typography>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDetailsDialogOpen(false)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default DonationsPage;