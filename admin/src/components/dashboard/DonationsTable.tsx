// components/dashboard/DonationsTable.tsx
import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Typography,
  Chip,
  Box,
  Skeleton,
  Avatar,
  Tooltip,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Paid as PaidIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { formatCurrency, formatNumber } from '../../lib/api/dashboardService';

interface DonationRow {
  id: string;
  trackingId: string;
  donorName: string;
  amount: number;
  status: string;
  date: string;
  type: 'regular' | 'campaign';
}

interface DonationsTableProps {
  recentDonations: DonationRow[];
  loading: boolean;
}

const DonationsTable: React.FC<DonationsTableProps> = ({ recentDonations, loading }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10); // Changed from 5 to 10

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };
  console.log(recentDonations);

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'failed':
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return <CheckCircleIcon fontSize="small" />;
      case 'paid':
        return <PaidIcon fontSize="small" />;
      case 'pending':
        return <PendingIcon fontSize="small" />;
      case 'failed':
      case 'cancelled':
        return <CancelIcon fontSize="small" />;
      default:
        return <PendingIcon fontSize="small" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Slice donations for current page
  const paginatedDonations = recentDonations.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  if (loading) {
    return (
      <Paper sx={{ p: 3, borderRadius: 2, boxShadow: 2 }}>
        <Typography variant="h6" gutterBottom>
          Recent Donations
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {['Donor', 'Tracking ID', 'Amount', 'Status', 'Type', 'Date'].map((header) => (
                  <TableCell key={header}>
                    <Skeleton variant="text" width="80%" />
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {[...Array(5)].map((_, index) => (
                <TableRow key={index}>
                  <TableCell><Skeleton variant="text" /></TableCell>
                  <TableCell><Skeleton variant="text" /></TableCell>
                  <TableCell><Skeleton variant="text" /></TableCell>
                  <TableCell><Skeleton variant="text" /></TableCell>
                  <TableCell><Skeleton variant="text" /></TableCell>
                  <TableCell><Skeleton variant="text" /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    );
  }

  if (recentDonations.length === 0) {
    return (
      <Paper sx={{ p: 3, borderRadius: 2, boxShadow: 2, textAlign: 'center', py: 8 }}>
        <Typography variant="h6" gutterBottom>
          Recent Donations
        </Typography>
        <Typography color="textSecondary">
          No donations found
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3, borderRadius: 2, boxShadow: 2 }}>
      <Typography variant="h6" gutterBottom>
        Recent Donations
      </Typography>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Donor</TableCell>
              <TableCell>Tracking ID</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Date & Time</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedDonations.map((donation) => (
              <TableRow key={donation.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                      {donation.donorName.charAt(0)}
                    </Avatar>
                    <Typography variant="body2">
                      {donation.donorName}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="textSecondary">
                    {donation.trackingId}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="bold">
                    {formatCurrency(donation.amount)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    icon={getStatusIcon(donation.status)}
                    label={donation.status}
                    size="small"
                    color={getStatusColor(donation.status) as any}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={donation.type === 'campaign' ? 'Campaign' : 'Regular'}
                    size="small"
                    color={donation.type === 'campaign' ? 'primary' : 'secondary'}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2">
                      {formatDate(donation.date)}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {formatTime(donation.date)}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[10, 25, 50]} // Only 10, 25, 50 are allowed
        component="div"
        count={recentDonations.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Paper>
  );
};

export default DonationsTable;