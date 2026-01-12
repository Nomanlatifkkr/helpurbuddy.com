import { Box, Typography, Button, TextField, Stack, Alert, CircularProgress, Chip } from '@mui/material';
import { useState, useEffect } from 'react';
import DonorsTable, { type Donor } from '../components/donors/DonorsTable';
import DonorFormModal from '../components/donors/DonorFormModal';
import DeleteDonorModal from '../components/donors/DeleteDonorModal';
import { donorAPI, type CreateDonorData, type UpdateDonorData} from '../lib/api/donorAPI'
import { Search, Refresh } from '@mui/icons-material';

const AllDonors = () => {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

  // Fetch donors from API
  const fetchDonors = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await donorAPI.getAllDonors(
        pagination.page,
        pagination.limit,
        searchTerm || undefined,
        statusFilter !== 'all' ? statusFilter : undefined
      );
      
      setDonors(response.donors);
      setPagination(response.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to load donors');
      console.error('Error fetching donors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonors();
  }, [pagination.page, statusFilter]);

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchDonors();
  };

  const handleRefresh = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchDonors();
  };

  const handleSave = async (donorData: Donor | CreateDonorData) => {
    try {
      if (selectedDonor) {
        // Update existing donor
        const updateData: UpdateDonorData = {
          name: donorData.name,
          email: donorData.email,
          phone: donorData.phone
        };
        
        const response = await donorAPI.updateDonor(selectedDonor.id, updateData);
        
        setDonors(prev =>
          prev.map(d => d.id === selectedDonor.id ? response.donor : d)
        );
      } else {
        // Create new donor
        const createData = donorData as CreateDonorData;
        const response = await donorAPI.createDonor(createData);
        
        setDonors(prev => [response.donor, ...prev]);
      }
      
      setOpenForm(false);
      setSelectedDonor(null);
      
    } catch (err: any) {
      setError(err.message || 'Failed to save donor');
      console.error('Error saving donor:', err);
    }
  };

  const handleDelete = async () => {
    if (!selectedDonor) return;
    
    try {
      await donorAPI.deleteDonor(selectedDonor.id);
      
      setDonors(prev => prev.filter(d => d.id !== selectedDonor.id));
      setOpenDelete(false);
      setSelectedDonor(null);
    } catch (err: any) {
      setError(err.message || 'Failed to delete donor');
      console.error('Error deleting donor:', err);
    }
  };

  const handleStatusChange = async (donor: Donor) => {
    try {
      const newStatus = donor.status === 'Active' ? 'Blocked' : 'Active';
      const response = await donorAPI.updateDonorStatus(donor.id, newStatus);
      
      setDonors(prev =>
        prev.map(d => d.id === donor.id ? response.donor : d)
      );
    } catch (err: any) {
      setError(err.message || 'Failed to update status');
      console.error('Error updating status:', err);
    }
  };

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          All Donors
        </Typography>
        <Button 
          variant="contained" 
          onClick={() => {
            setSelectedDonor(null);
            setOpenForm(true);
          }}
        >
          Add Donor
        </Button>
      </Box>

      {/* Search and Filter Section */}
      <Box sx={{ mb: 3, p: 2, bgcolor: 'background.paper', borderRadius: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            size="small"
            placeholder="Search donors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            sx={{ flexGrow: 1 }}
            InputProps={{
              startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
            }}
          />
          <Button 
            variant="outlined" 
            onClick={handleSearch}
          >
            Search
          </Button>
          <Button 
            variant="outlined" 
            onClick={handleRefresh}
            startIcon={<Refresh />}
          >
            Refresh
          </Button>
          <Chip
            label="All"
            color={statusFilter === 'all' ? 'primary' : 'default'}
            onClick={() => setStatusFilter('all')}
            clickable
          />
          <Chip
            label="Active"
            color={statusFilter === 'Active' ? 'success' : 'default'}
            onClick={() => setStatusFilter('Active')}
            clickable
          />
          <Chip
            label="Blocked"
            color={statusFilter === 'Blocked' ? 'error' : 'default'}
            onClick={() => setStatusFilter('Blocked')}
            clickable
          />
        </Stack>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Loading State */}
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Donors Table */}
          <Box
            sx={{
              bgcolor: 'background.paper',
              p: 3,
              borderRadius: 4,
              boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
            }}
          >
            <DonorsTable
              donors={donors}
              onEdit={donor => {
                setSelectedDonor(donor);
                setOpenForm(true);
              }}
              onDelete={donor => {
                setSelectedDonor(donor);
                setOpenDelete(true);
              }}
              onStatusChange={handleStatusChange}
            />
          </Box>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
              <Stack direction="row" spacing={1}>
                <Button
                  disabled={pagination.page === 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  Previous
                </Button>
                {[...Array(pagination.pages)].map((_, index) => (
                  <Button
                    key={index + 1}
                    variant={pagination.page === index + 1 ? "contained" : "outlined"}
                    onClick={() => handlePageChange(index + 1)}
                  >
                    {index + 1}
                  </Button>
                ))}
                <Button
                  disabled={pagination.page === pagination.pages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  Next
                </Button>
              </Stack>
            </Box>
          )}
        </>
      )}

      {/* Modals */}
      <DonorFormModal
        open={openForm}
        donor={selectedDonor}
        onClose={() => {
          setOpenForm(false);
          setSelectedDonor(null);
        }}
        onSubmit={handleSave}
      />

      <DeleteDonorModal
        open={openDelete}
        donor={selectedDonor}
        onClose={() => setOpenDelete(false)}
        onConfirm={handleDelete}
      />
    </Box>
  );
};

export default AllDonors;