// components/DonationManager.tsx
import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  IconButton,
  Stack,
  Avatar,
  TextField,
  InputAdornment,
  Paper,
  Tooltip,
  useTheme,
  useMediaQuery,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextareaAutosize,
  Badge,
} from '@mui/material';
import {
  Search,
  MoreVert,
  CheckCircle,
  Pending,
  Cancel,
  Warning,
  Sync,
  Edit,
  Delete,
  Visibility,
  Comment,
  AttachMoney,
  CreditCard,
  AccountBalance,
  CalendarMonth,
  LocationOn,
  Phone,
  Email,
  ArrowUpward,
  ArrowDownward,
  Payment,
} from '@mui/icons-material';
import type { Donation } from '../../types/donation';

interface DonationManagerProps {
  initialDonations?: Donation[];
}

const DonationManager: React.FC<DonationManagerProps> = ({ initialDonations = [] }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

  // State
  const [donations, setDonations] = useState<Donation[]>([
    {
      id: 'DON-001',
      donorName: 'John Smith',
      donorEmail: 'john@example.com',
      donorPhone: '+1 (555) 123-4567',
      amount: 5000,
      currency: 'USD',
      campaign: 'Education for All',
      paymentMethod: 'Credit Card',
      status: 'approved',
      donationDate: '2024-01-15',
      transactionId: 'TXN-7A8B9C',
      notes: 'Monthly recurring donation',
      comments: ['Payment verified successfully', 'Donor requested receipt'],
      lastUpdated: '2024-01-15',
      avatarColor: '#2563EB',
      donorLocation: 'New York, USA',
    },
    {
      id: 'DON-002',
      donorName: 'Sarah Johnson',
      donorEmail: 'sarah@example.com',
      amount: 2500,
      currency: 'USD',
      campaign: 'Clean Water Initiative',
      paymentMethod: 'PayPal',
      status: 'pending',
      donationDate: '2024-01-14',
      transactionId: 'TXN-1D2E3F',
      notes: 'First-time donor',
      comments: ['Awaiting payment confirmation'],
      lastUpdated: '2024-01-14',
      avatarColor: '#22C55E',
      donorLocation: 'London, UK',
    },
    {
      id: 'DON-003',
      donorName: 'Michael Chen',
      donorEmail: 'michael@example.com',
      donorPhone: '+1 (555) 987-6543',
      amount: 10000,
      currency: 'USD',
      campaign: 'Medical Relief',
      paymentMethod: 'Bank Transfer',
      status: 'failed',
      donationDate: '2024-01-13',
      transactionId: 'TXN-4G5H6I',
      notes: 'Bank transfer failed',
      comments: ['Bank transfer declined', 'Contact donor for alternative payment'],
      lastUpdated: '2024-01-13',
      avatarColor: '#F97316',
      donorLocation: 'San Francisco, USA',
    },
    {
      id: 'DON-004',
      donorName: 'Emma Wilson',
      donorEmail: 'emma@example.com',
      amount: 1500,
      currency: 'USD',
      campaign: 'Animal Shelter',
      paymentMethod: 'Credit Card',
      status: 'rejected',
      donationDate: '2024-01-12',
      transactionId: 'TXN-7J8K9L',
      notes: 'Suspicious activity detected',
      comments: ['Flagged for review', 'Suspicious payment pattern'],
      lastUpdated: '2024-01-12',
      avatarColor: '#8B5CF6',
      donorLocation: 'Toronto, Canada',
    },
    {
      id: 'DON-005',
      donorName: 'Robert Brown',
      donorEmail: 'robert@example.com',
      donorPhone: '+1 (555) 456-7890',
      amount: 7500,
      currency: 'USD',
      campaign: 'Disaster Relief',
      paymentMethod: 'PayPal',
      status: 'processing',
      donationDate: '2024-01-11',
      transactionId: 'TXN-1M2N3O',
      notes: 'International donation',
      comments: ['Payment processing', 'Verification in progress'],
      lastUpdated: '2024-01-11',
      avatarColor: '#EC4899',
      donorLocation: 'Sydney, Australia',
    },
    {
      id: 'DON-006',
      donorName: 'Lisa Anderson',
      donorEmail: 'lisa@example.com',
      amount: 3000,
      currency: 'USD',
      campaign: 'Food Drive',
      paymentMethod: 'Credit Card',
      status: 'approved',
      donationDate: '2024-01-10',
      transactionId: 'TXN-4P5Q6R',
      notes: 'Corporate matching donation',
      comments: ['Matched by employer', 'Receipt sent'],
      lastUpdated: '2024-01-10',
      avatarColor: '#10B981',
      donorLocation: 'Berlin, Germany',
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [newStatus, setNewStatus] = useState<Donation['status']>('pending');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Filter and sort donations
  const filteredDonations = donations.filter(donation => {
    const matchesSearch = 
      donation.donorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donation.donorEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donation.campaign.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donation.transactionId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || donation.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const sortedDonations = [...filteredDonations].sort((a, b) => {
    if (sortBy === 'date') {
      return sortOrder === 'desc' 
        ? new Date(b.donationDate).getTime() - new Date(a.donationDate).getTime()
        : new Date(a.donationDate).getTime() - new Date(b.donationDate).getTime();
    }
    if (sortBy === 'amount') {
      return sortOrder === 'desc' ? b.amount - a.amount : a.amount - b.amount;
    }
    return 0;
  });

  // Status colors and icons
  const statusConfig = {
    approved: { color: '#22C55E', icon: <CheckCircle fontSize="small" />, label: 'Approved' },
    pending: { color: '#F59E0B', icon: <Pending fontSize="small" />, label: 'Pending' },
    rejected: { color: '#EF4444', icon: <Cancel fontSize="small" />, label: 'Rejected' },
    failed: { color: '#DC2626', icon: <Warning fontSize="small" />, label: 'Failed' },
    processing: { color: '#3B82F6', icon: <Sync fontSize="small" />, label: 'Processing' },
  };

  // Payment method icons
  const paymentIcons = {
    'Credit Card': <CreditCard fontSize="small" />,
    'PayPal': <Payment fontSize="small" />,
    'Bank Transfer': <AccountBalance fontSize="small" />,
  };

  // Handlers
  const handleStatusChange = (donation: Donation, newStatus: Donation['status']) => {
    setSelectedDonation(donation);
    setNewStatus(newStatus);
    setStatusDialogOpen(true);
  };

  const confirmStatusChange = () => {
    if (selectedDonation) {
      const updatedDonation = {
        ...selectedDonation,
        status: newStatus,
        lastUpdated: new Date().toISOString(),
        comments: [...selectedDonation.comments, `Status changed to ${newStatus}`],
      };
      
      setDonations(prev => 
        prev.map(d => d.id === selectedDonation.id ? updatedDonation : d)
      );
      setStatusDialogOpen(false);
      setSelectedDonation(null);
    }
  };

  const handleAddComment = (donation: Donation) => {
    setSelectedDonation(donation);
    setNewComment('');
    setCommentDialogOpen(true);
  };

  const confirmAddComment = () => {
    if (selectedDonation && newComment.trim()) {
      const updatedDonation = {
        ...selectedDonation,
        comments: [...selectedDonation.comments, newComment.trim()],
        lastUpdated: new Date().toISOString(),
      };
      
      setDonations(prev => 
        prev.map(d => d.id === selectedDonation.id ? updatedDonation : d)
      );
      setCommentDialogOpen(false);
      setSelectedDonation(null);
      setNewComment('');
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, donation: Donation) => {
    setAnchorEl(event.currentTarget);
    setSelectedDonation(donation);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedDonation(null);
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Determine card width based on screen size
  const getCardFlex = () => {
    if (isMobile) return '0 0 100%';
    if (isTablet) return '0 0 calc(50% - 12px)';
    return '0 0 calc(50% - 12px)';
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* Filters and Search */}
      <Paper
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: '#F8FAFC',
        }}
      >
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between', 
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: 3,
          width: '100%',
        }}>
          {/* Search */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search donations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  backgroundColor: 'white',
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {/* Sort & Filter Buttons */}
          <Box sx={{ 
            display: 'flex',
            gap: 2,
            width: { xs: '100%', sm: 'auto' },
          }}>
            <Button
              startIcon={sortOrder === 'desc' ? <ArrowDownward /> : <ArrowUpward />}
              onClick={() => {
                setSortBy(sortBy === 'date' ? 'amount' : 'date');
                setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
              }}
              variant="outlined"
              sx={{ 
                borderRadius: 2,
                whiteSpace: 'nowrap',
                minWidth: { xs: 'auto', sm: 120 },
                flex: { xs: 1, sm: 'none' },
              }}
            >
              {sortBy === 'date' ? 'Date' : 'Amount'}
            </Button>
          </Box>
        </Box>

        {/* Status Filter Chips */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Filter by Status
          </Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
            {['all', 'approved', 'pending', 'processing', 'failed', 'rejected'].map((status) => (
              <Chip
                key={status}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {status !== 'all' && statusConfig[status as keyof typeof statusConfig]?.icon}
                    <span style={{ textTransform: 'capitalize' }}>
                      {status === 'all' ? 'All Donations' : status}
                    </span>
                    {status === 'all' && (
                      <Badge 
                        badgeContent={donations.length} 
                        color="primary" 
                        size="small"
                        sx={{ ml: 0.5 }}
                      />
                    )}
                  </Box>
                }
                onClick={() => setFilterStatus(status)}
                variant={filterStatus === status ? 'filled' : 'outlined'}
                sx={{
                  borderRadius: 2,
                  backgroundColor: filterStatus === status 
                    ? status === 'all' 
                      ? '#2563EB' 
                      : statusConfig[status as keyof typeof statusConfig]?.color
                    : 'transparent',
                  color: filterStatus === status ? 'white' : 'text.secondary',
                  borderColor: filterStatus === status ? 'transparent' : 'divider',
                  '&:hover': {
                    backgroundColor: filterStatus === status 
                      ? status === 'all' 
                        ? '#1D4ED8' 
                        : statusConfig[status as keyof typeof statusConfig]?.color
                      : 'action.hover',
                  },
                }}
              />
            ))}
          </Stack>
        </Box>
      </Paper>

      {/* Donations Grid */}
      <Box sx={{ 
        display: 'flex',
        flexWrap: 'wrap',
        gap: 3,
        width: '100%',
        justifyContent: { xs: 'center', sm: 'flex-start' },
      }}>
        {sortedDonations.map((donation) => (
          <Box
            key={donation.id}
            sx={{
              flex: getCardFlex(),
              minWidth: 280,
              maxWidth: { xs: '100%', sm: 'calc(50% - 12px)' },
            }}
          >
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                },
              }}
            >
              {/* Card Header with Status */}
              <Box
                sx={{
                  p: 2,
                  backgroundColor: `${statusConfig[donation.status].color}15`,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Chip
                    icon={statusConfig[donation.status].icon}
                    label={statusConfig[donation.status].label}
                    size="small"
                    sx={{
                      borderRadius: 2,
                      backgroundColor: `${statusConfig[donation.status].color}20`,
                      color: statusConfig[donation.status].color,
                      border: `1px solid ${statusConfig[donation.status].color}40`,
                      fontWeight: 600,
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {formatDate(donation.donationDate)}
                  </Typography>
                </Stack>
              </Box>

              <CardContent sx={{ 
                flexGrow: 1, 
                p: { xs: 2, sm: 3 },
                display: 'flex',
                flexDirection: 'column',
              }}>
                {/* Donor Info */}
                <Stack direction="row" spacing={2} alignItems="center" mb={2}>
                  <Avatar
                    sx={{
                      width: 48,
                      height: 48,
                      bgcolor: donation.avatarColor,
                      fontSize: '1.2rem',
                    }}
                  >
                    {donation.donorName.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                      {donation.donorName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {donation.donorEmail}
                    </Typography>
                  </Box>
                </Stack>

                {/* Amount & Campaign */}
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h5" fontWeight={700} color="primary.main" gutterBottom>
                    {formatCurrency(donation.amount, donation.currency)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {donation.campaign}
                  </Typography>
                </Box>

                {/* Details */}
                <Stack spacing={1} mb={2}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {paymentIcons[donation.paymentMethod as keyof typeof paymentIcons]}
                    <Typography variant="body2" color="text.secondary">
                      {donation.paymentMethod}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarMonth fontSize="small" sx={{ color: 'text.secondary' }} />
                    <Typography variant="caption" color="text.secondary">
                      ID: {donation.transactionId}
                    </Typography>
                  </Box>
                  {donation.donorLocation && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LocationOn fontSize="small" sx={{ color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {donation.donorLocation}
                      </Typography>
                    </Box>
                  )}
                </Stack>

                {/* Comments Preview */}
                <Box sx={{ mt: 'auto', pt: 2, borderTop: '1px dashed', borderColor: 'divider' }}>
                  <Typography variant="caption" fontWeight={600} color="text.secondary" gutterBottom>
                    Latest Comments ({donation.comments.length})
                  </Typography>
                  {donation.comments.slice(-2).map((comment, index) => (
                    <Typography 
                      key={index} 
                      variant="caption" 
                      color="text.secondary"
                      sx={{ 
                        display: 'block',
                        fontStyle: 'italic',
                        mb: 0.5,
                      }}
                    >
                      "{comment}"
                    </Typography>
                  ))}
                </Box>
              </CardContent>

              <CardActions sx={{ 
                p: { xs: 1.5, sm: 2 }, 
                pt: 0,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1,
                borderTop: '1px solid',
                borderColor: 'divider',
              }}>
                <Stack direction="row" spacing={1} sx={{ flex: 1 }}>
                  <Tooltip title="Add Comment">
                    <Button
                      size="small"
                      startIcon={<Comment />}
                      onClick={() => handleAddComment(donation)}
                      sx={{ 
                        borderRadius: 2,
                        flex: 1,
                        textTransform: 'none',
                      }}
                    >
                      Comment
                    </Button>
                  </Tooltip>
                  
                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, donation)}
                    sx={{ color: 'text.secondary' }}
                  >
                    <MoreVert />
                  </IconButton>
                </Stack>
              </CardActions>
            </Card>
          </Box>
        ))}
      </Box>

      {/* Empty State */}
      {sortedDonations.length === 0 && (
        <Paper
          sx={{
            p: { xs: 4, sm: 8 },
            textAlign: 'center',
            borderRadius: 3,
            mt: 3,
            width: '100%',
          }}
        >
          <Paid sx={{ 
            fontSize: { xs: 48, sm: 64 }, 
            color: 'text.secondary', 
            mb: 2, 
            opacity: 0.5 
          }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No donations found
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph sx={{ mb: 3 }}>
            {searchTerm ? 'Try adjusting your search' : 'No donations match the current filters'}
          </Typography>
          <Button
            onClick={() => {
              setSearchTerm('');
              setFilterStatus('all');
            }}
            variant="contained"
            sx={{ 
              borderRadius: 2,
              px: 3,
            }}
          >
            Clear Filters
          </Button>
        </Paper>
      )}

      {/* Status Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 180,
            borderRadius: 2,
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
          },
        }}
      >
        <MenuItem onClick={() => handleStatusChange(selectedDonation!, 'approved')}>
          <CheckCircle fontSize="small" sx={{ mr: 2, color: '#22C55E' }} />
          Mark as Approved
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(selectedDonation!, 'pending')}>
          <Pending fontSize="small" sx={{ mr: 2, color: '#F59E0B' }} />
          Mark as Pending
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(selectedDonation!, 'processing')}>
          <Sync fontSize="small" sx={{ mr: 2, color: '#3B82F6' }} />
          Mark as Processing
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(selectedDonation!, 'failed')}>
          <Warning fontSize="small" sx={{ mr: 2, color: '#DC2626' }} />
          Mark as Failed
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(selectedDonation!, 'rejected')}>
          <Cancel fontSize="small" sx={{ mr: 2, color: '#EF4444' }} />
          Mark as Rejected
        </MenuItem>
      </Menu>

      {/* Comment Dialog */}
      <Dialog
        open={commentDialogOpen}
        onClose={() => setCommentDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Add Comment to Donation
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {selectedDonation?.donorName} • {formatCurrency(selectedDonation?.amount || 0, selectedDonation?.currency || 'USD')}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            multiline
            rows={4}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Enter your comment..."
            sx={{ mt: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setCommentDialogOpen(false)} sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            onClick={confirmAddComment}
            variant="contained"
            disabled={!newComment.trim()}
            sx={{ borderRadius: 2 }}
          >
            Add Comment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Status Change Dialog */}
      <Dialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Change Donation Status
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Change status of donation from <strong>{selectedDonation?.donorName}</strong>?
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Current: <span style={{ color: statusConfig[selectedDonation?.status || 'pending'].color }}>
              {statusConfig[selectedDonation?.status || 'pending'].label}
            </span>
            {' → '}
            New: <span style={{ color: statusConfig[newStatus].color }}>
              {statusConfig[newStatus].label}
            </span>
          </Typography>
          
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 2 }}>
            This action will be recorded in the donation comments.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setStatusDialogOpen(false)} sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            onClick={confirmStatusChange}
            variant="contained"
            sx={{ 
              borderRadius: 2,
              backgroundColor: statusConfig[newStatus].color,
              '&:hover': {
                backgroundColor: statusConfig[newStatus].color,
                opacity: 0.9,
              },
            }}
          >
            Confirm Change
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DonationManager;