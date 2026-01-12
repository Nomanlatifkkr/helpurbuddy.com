import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Tooltip,
  Alert,
  CircularProgress,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Block as BlockIcon,
  Visibility as VisibilityIcon,
  Refresh as RefreshIcon,
  FilterList as FilterListIcon,
  Bloodtype as BloodtypeIcon,
  LocationOn as LocationIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { volunteerAPI } from '../lib/api/volunteerService'
import type { Volunteer } from '../types/VolunteerType';

const VolunteersPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // State
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);
  
  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  
  // Filters
  const [filters, setFilters] = useState({
    status: '',
    volunteerType: '',
    city: '',
    isBloodDonor: '',
    search: '',
  });
  
  // Dialog states
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openApproveDialog, setOpenApproveDialog] = useState(false);
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [openCancelDialog, setOpenCancelDialog] = useState(false);
  const [selectedVolunteer, setSelectedVolunteer] = useState<Volunteer | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [cancellationReason, setCancellationReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch volunteers
  const fetchVolunteers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {
        page: page + 1,
        limit: rowsPerPage,
      };
      
      // Add filters if set
      if (filters.status) params.status = filters.status;
      if (filters.volunteerType) params.volunteerType = filters.volunteerType;
      if (filters.city) params.city = filters.city;
      if (filters.isBloodDonor !== '') params.isBloodDonor = filters.isBloodDonor === 'true';
      if (filters.search) params.search = filters.search;
      
      const response = await volunteerAPI.getAllVolunteers(params);
      
      if (response.success) {
        setVolunteers(response.data);
        setTotal(response.pagination.total);
        setStats(response.stats);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch volunteers');
      console.error('Error fetching volunteers:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await volunteerAPI.getVolunteerStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchVolunteers();
    fetchStats();
  }, [page, rowsPerPage]);

  // Handle filter changes
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchVolunteers();
    }, 500);
    
    return () => clearTimeout(debounceTimer);
  }, [filters]);

  // Handle page change
  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Status chip color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'error';
      case 'cancelled': return 'default';
      default: return 'default';
    }
  };

  // Volunteer type color
  const getVolunteerTypeColor = (type: string) => {
    switch (type) {
      case 'Medical': return 'error';
      case 'Field Work': return 'success';
      case 'Fund Raising': return 'warning';
      case 'Administration': return 'info';
      default: return 'default';
    }
  };

  // Handle view volunteer
  const handleViewVolunteer = (volunteer: Volunteer) => {
    setSelectedVolunteer(volunteer);
    setOpenViewDialog(true);
  };

  // Handle approve volunteer
  const handleApproveClick = (volunteer: Volunteer) => {
    setSelectedVolunteer(volunteer);
    setOpenApproveDialog(true);
  };

  const handleApproveConfirm = async () => {
    if (!selectedVolunteer) return;
    
    try {
      setActionLoading(true);
      const response = await volunteerAPI.approveVolunteer(selectedVolunteer._id);
      
      if (response.success) {
        // Refresh the list
        fetchVolunteers();
        fetchStats();
        setOpenApproveDialog(false);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to approve volunteer');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle reject volunteer
  const handleRejectClick = (volunteer: Volunteer) => {
    setSelectedVolunteer(volunteer);
    setRejectionReason('');
    setOpenRejectDialog(true);
  };

  const handleRejectConfirm = async () => {
    if (!selectedVolunteer || !rejectionReason.trim()) return;
    
    try {
      setActionLoading(true);
      const response = await volunteerAPI.rejectVolunteer(selectedVolunteer._id, rejectionReason);
      
      if (response.success) {
        // Refresh the list
        fetchVolunteers();
        fetchStats();
        setOpenRejectDialog(false);
        setRejectionReason('');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to reject volunteer');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle cancel volunteer
  const handleCancelClick = (volunteer: Volunteer) => {
    setSelectedVolunteer(volunteer);
    setCancellationReason('');
    setOpenCancelDialog(true);
  };

  const handleCancelConfirm = async () => {
    if (!selectedVolunteer) return;
    
    try {
      setActionLoading(true);
      const response = await volunteerAPI.cancelVolunteer(
        selectedVolunteer._id, 
        cancellationReason.trim() || undefined
      );
      
      if (response.success) {
        // Refresh the list
        fetchVolunteers();
        fetchStats();
        setOpenCancelDialog(false);
        setCancellationReason('');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to cancel volunteer');
    } finally {
      setActionLoading(false);
    }
  };

  // Clear filters
  const handleClearFilters = () => {
    setFilters({
      status: '',
      volunteerType: '',
      city: '',
      isBloodDonor: '',
      search: '',
    });
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Calculate age from DOB
  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Volunteer Management
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchVolunteers}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {/* Stats Cards */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Volunteers
                </Typography>
                <Typography variant="h4">
                  {stats.total}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Pending
                </Typography>
                <Typography variant="h4" color="warning.main">
                  {stats.pending}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Approved
                </Typography>
                <Typography variant="h4" color="success.main">
                  {stats.approved}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Rejected/Cancelled
                </Typography>
                <Typography variant="h4" color="error.main">
                  {stats.rejected + stats.cancelled}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <FilterListIcon sx={{ mr: 1 }} />
            <Typography variant="h6">Filters</Typography>
          </Box>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status}
                  label="Status"
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Volunteer Type</InputLabel>
                <Select
                  value={filters.volunteerType}
                  label="Volunteer Type"
                  onChange={(e) => setFilters({ ...filters, volunteerType: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="Medical">Medical</MenuItem>
                  <MenuItem value="Field Work">Field Work</MenuItem>
                  <MenuItem value="Fund Raising">Fund Raising</MenuItem>
                  <MenuItem value="Administration">Administration</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Blood Donor</InputLabel>
                <Select
                  value={filters.isBloodDonor}
                  label="Blood Donor"
                  onChange={(e) => setFilters({ ...filters, isBloodDonor: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="true">Yes</MenuItem>
                  <MenuItem value="false">No</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                fullWidth
                size="small"
                label="City"
                value={filters.city}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <TextField
                fullWidth
                size="small"
                label="Search"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Name or email..."
              />
            </Grid>
          </Grid>
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Button onClick={handleClearFilters} size="small">
              Clear Filters
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Volunteers Table */}
      <Card>
        <CardContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : volunteers.length === 0 ? (
            <Typography align="center" sx={{ p: 3 }}>
              No volunteers found
            </Typography>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Volunteer Type</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>Age</TableCell>
                      <TableCell>Blood Donor</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Applied Date</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {volunteers.map((volunteer) => (
                      <TableRow key={volunteer._id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <PersonIcon sx={{ mr: 1, color: 'text.secondary' }} />
                            <Box>
                              <Typography variant="body2">
                                {typeof volunteer.user === 'object' ? volunteer.user.name : 'Loading...'}
                              </Typography>
                              <Typography variant="caption" color="textSecondary">
                                {volunteer.gender}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <EmailIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 16 }} />
                            <Typography variant="body2">
                              {typeof volunteer.user === 'object' ? volunteer.user.email : '...'}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={volunteer.volunteerType}
                            size="small"
                            color={getVolunteerTypeColor(volunteer.volunteerType) as any}
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <LocationIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 16 }} />
                            <Typography variant="body2">
                              {volunteer.address.city}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {calculateAge(volunteer.dob)}
                        </TableCell>
                        <TableCell>
                          {volunteer.isBloodDonor ? (
                            <Chip
                              icon={<BloodtypeIcon />}
                              label={volunteer.bloodGroup || 'Yes'}
                              size="small"
                              color="error"
                              variant="outlined"
                            />
                          ) : (
                            <Typography variant="body2" color="textSecondary">
                              No
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={volunteer.status.toUpperCase()}
                            size="small"
                            color={getStatusColor(volunteer.status) as any}
                          />
                        </TableCell>
                        <TableCell>
                          {formatDate(volunteer.createdAt)}
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                            <Tooltip title="View Details">
                              <IconButton
                                size="small"
                                onClick={() => handleViewVolunteer(volunteer)}
                              >
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            
                            {volunteer.status === 'pending' && (
                              <>
                                <Tooltip title="Approve">
                                  <IconButton
                                    size="small"
                                    color="success"
                                    onClick={() => handleApproveClick(volunteer)}
                                  >
                                    <CheckCircleIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                
                                <Tooltip title="Reject">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => handleRejectClick(volunteer)}
                                  >
                                    <CancelIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </>
                            )}
                            
                            {(volunteer.status === 'approved' || volunteer.status === 'pending') && (
                              <Tooltip title="Cancel">
                                <IconButton
                                  size="small"
                                  color="default"
                                  onClick={() => handleCancelClick(volunteer)}
                                >
                                  <BlockIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              
              <TablePagination
                rowsPerPageOptions={[5, 10, 25, 50]}
                component="div"
                count={total}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* View Volunteer Dialog */}
      <Dialog
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Volunteer Details
        </DialogTitle>
        <DialogContent>
          {selectedVolunteer && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Personal Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      Full Name
                    </Typography>
                    <Typography variant="body1">
                      {typeof selectedVolunteer.user === 'object' ? selectedVolunteer.user.name : 'Loading...'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      Email
                    </Typography>
                    <Typography variant="body1">
                      {typeof selectedVolunteer.user === 'object' ? selectedVolunteer.user.email : 'Loading...'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      Phone
                    </Typography>
                    <Typography variant="body1">
                      {typeof selectedVolunteer.user === 'object' ? selectedVolunteer.user.phone || 'Not provided' : 'Loading...'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      Gender
                    </Typography>
                    <Typography variant="body1">
                      {selectedVolunteer.gender}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      Date of Birth
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(selectedVolunteer.dob)} (Age: {calculateAge(selectedVolunteer.dob)})
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      Blood Group
                    </Typography>
                    <Typography variant="body1">
                      {selectedVolunteer.bloodGroup || 'Not specified'}
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Address
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="textSecondary">
                      Street
                    </Typography>
                    <Typography variant="body1">
                      {selectedVolunteer.address.street}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      City
                    </Typography>
                    <Typography variant="body1">
                      {selectedVolunteer.address.city}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      State
                    </Typography>
                    <Typography variant="body1">
                      {selectedVolunteer.address.state || 'Not specified'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      Pincode
                    </Typography>
                    <Typography variant="body1">
                      {selectedVolunteer.address.pincode || 'Not specified'}
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>
              
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Volunteer Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      Volunteer Type
                    </Typography>
                    <Chip
                      label={selectedVolunteer.volunteerType}
                      color={getVolunteerTypeColor(selectedVolunteer.volunteerType) as any}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      Blood Donor
                    </Typography>
                    <Typography variant="body1">
                      {selectedVolunteer.isBloodDonor ? 'Yes' : 'No'}
                      {selectedVolunteer.bloodGroup && selectedVolunteer.isBloodDonor && 
                        ` (${selectedVolunteer.bloodGroup})`}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      Status
                    </Typography>
                    <Chip
                      label={selectedVolunteer.status.toUpperCase()}
                      color={getStatusColor(selectedVolunteer.status) as any}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">
                      Applied Date
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(selectedVolunteer.createdAt)}
                    </Typography>
                  </Grid>
                  {selectedVolunteer.status === 'approved' && selectedVolunteer.approvedAt && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="textSecondary">
                        Approved Date
                      </Typography>
                      <Typography variant="body1">
                        {formatDate(selectedVolunteer.approvedAt)}
                      </Typography>
                    </Grid>
                  )}
                  {(selectedVolunteer.status === 'rejected' || selectedVolunteer.status === 'cancelled') && 
                   selectedVolunteer.rejectionReason && (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="textSecondary">
                        {selectedVolunteer.status === 'rejected' ? 'Rejection' : 'Cancellation'} Reason
                      </Typography>
                      <Typography variant="body1" sx={{ color: 'error.main' }}>
                        {selectedVolunteer.rejectionReason}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenViewDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Approve Dialog */}
      <Dialog open={openApproveDialog} onClose={() => setOpenApproveDialog(false)}>
        <DialogTitle>Approve Volunteer</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to approve this volunteer? They will gain volunteer privileges.
          </Typography>
          {selectedVolunteer && (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
              Volunteer: {typeof selectedVolunteer.user === 'object' ? selectedVolunteer.user.name : ''}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setOpenApproveDialog(false)} 
            disabled={actionLoading}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleApproveConfirm} 
            color="success" 
            variant="contained"
            disabled={actionLoading}
          >
            {actionLoading ? <CircularProgress size={24} /> : 'Approve'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={openRejectDialog} onClose={() => setOpenRejectDialog(false)}>
        <DialogTitle>Reject Volunteer Application</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            Please provide a reason for rejecting this volunteer application.
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Rejection Reason"
            fullWidth
            multiline
            rows={3}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setOpenRejectDialog(false)} 
            disabled={actionLoading}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleRejectConfirm} 
            color="error" 
            variant="contained"
            disabled={!rejectionReason.trim() || actionLoading}
          >
            {actionLoading ? <CircularProgress size={24} /> : 'Reject'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={openCancelDialog} onClose={() => setOpenCancelDialog(false)}>
        <DialogTitle>Cancel Volunteer Status</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            This will cancel the volunteer's status. Please provide a reason (optional):
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Cancellation Reason (Optional)"
            fullWidth
            multiline
            rows={3}
            value={cancellationReason}
            onChange={(e) => setCancellationReason(e.target.value)}
          />
          <Alert severity="warning" sx={{ mt: 2 }}>
            If this volunteer was approved, their role will be changed back to 'user'.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setOpenCancelDialog(false)} 
            disabled={actionLoading}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleCancelConfirm} 
            color="warning" 
            variant="contained"
            disabled={actionLoading}
          >
            {actionLoading ? <CircularProgress size={24} /> : 'Cancel Volunteer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VolunteersPage;