import React from 'react';
import {
  Stack,
  Typography,
  Pagination,
  Box,
  CircularProgress,
  Grid,
  Paper,
  Alert,
  Chip,
  Button,
} from '@mui/material';
import CampaignCard from './CampaignCard';
import type { Campaign } from '../../types/Campaign';
import { FilterList } from '@mui/icons-material';

interface CampaignListProps {
  campaigns: Campaign[];
  onFavorite: (id: string, featured: boolean) => void;
  onMenu: (action: string, campaign: Campaign) => void;
  loading: boolean;
  showPagination?: boolean;
  pagination?: {
    page: number;
    totalPages: number;
  };
  onPageChange?: (page: number) => void;
}

const CampaignList = ({
  campaigns,
  onFavorite,
  onMenu,
  loading,
  showPagination = false,
  pagination,
  onPageChange,
}: CampaignListProps) => {
  if (loading && campaigns.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
        <CircularProgress />
      </Box>
    );
  }

  if (!loading && campaigns.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
        <Box py={4}>
          <FilterList sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No campaigns found
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Try adjusting your filters or create a new campaign
          </Typography>
          <Button 
            variant="outlined" 
            onClick={() => window.location.reload()}
            sx={{ mt: 2 }}
          >
            Refresh
          </Button>
        </Box>
      </Paper>
    );
  }

  // Group campaigns by status for better organization
  const campaignsByStatus = {
    active: campaigns.filter(c => c.status === 'active'),
    draft: campaigns.filter(c => c.status === 'draft'),
    paused: campaigns.filter(c => c.status === 'paused'),
    completed: campaigns.filter(c => c.status === 'completed'),
    archived: campaigns.filter(c => c.status === 'archived'),
  };

  const hasMultipleStatuses = Object.values(campaignsByStatus)
    .filter(arr => arr.length > 0).length > 1;

  return (
    <>
      {/* Campaign Statistics */}
      <Box mb={3}>
        <Stack direction="row" spacing={2} alignItems="center" mb={2}>
          <Typography variant="subtitle1" fontWeight="bold">
            Campaigns ({campaigns.length})
          </Typography>
          <Stack direction="row" spacing={1}>
            {campaignsByStatus.active.length > 0 && (
              <Chip 
                label={`${campaignsByStatus.active.length} Active`} 
                size="small" 
                color="success" 
                variant="outlined"
              />
            )}
            {campaignsByStatus.draft.length > 0 && (
              <Chip 
                label={`${campaignsByStatus.draft.length} Draft`} 
                size="small" 
                color="warning" 
                variant="outlined"
              />
            )}
            {campaignsByStatus.featured?.length > 0 && (
              <Chip 
                label={`${campaigns.filter(c => c.featured).length} Featured`} 
                size="small" 
                color="primary" 
                variant="outlined"
              />
            )}
          </Stack>
        </Stack>

        {/* Status Group Headers */}
        {hasMultipleStatuses && campaigns.length > 10 && (
          <Box mb={2}>
            {Object.entries(campaignsByStatus).map(([status, statusCampaigns]) => {
              if (statusCampaigns.length === 0) return null;
              
              const statusConfig = {
                active: { label: 'Active Campaigns', color: 'success.main' },
                draft: { label: 'Draft Campaigns', color: 'warning.main' },
                paused: { label: 'Paused Campaigns', color: 'error.main' },
                completed: { label: 'Completed Campaigns', color: 'info.main' },
                archived: { label: 'Archived Campaigns', color: 'grey.600' },
              }[status];
              
              return (
                <Box key={status} mb={1}>
                  <Typography 
                    variant="subtitle2" 
                    sx={{ 
                      color: statusConfig?.color,
                      fontWeight: 'bold',
                      mb: 1,
                      borderBottom: `2px solid`,
                      borderColor: statusConfig?.color,
                      pb: 0.5,
                    }}
                  >
                    {statusConfig?.label} ({statusCampaigns.length})
                  </Typography>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {/* Campaign Cards Grid */}
      <Grid container spacing={3}>
        {campaigns.map((campaign) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={campaign._id}>
            <CampaignCard
              campaign={campaign}
              onFavorite={onFavorite}
              onMenu={onMenu}
            />
          </Grid>
        ))}
      </Grid>

      {/* Pagination - Only if enabled */}
      {showPagination && pagination && pagination.totalPages > 1 && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination
            count={pagination.totalPages}
            page={pagination.page}
            onChange={(_, page) => onPageChange?.(page)}
            color="primary"
            showFirstButton
            showLastButton
            size="large"
          />
        </Box>
      )}

      {/* Load More for Large Lists */}
      {!showPagination && campaigns.length > 20 && (
        <Alert 
          severity="info" 
          sx={{ mt: 3 }}
          action={
            <Button color="inherit" size="small">
              Load More
            </Button>
          }
        >
          Showing {campaigns.length} campaigns. Consider using filters to narrow down results.
        </Alert>
      )}
    </>
  );
};

export default CampaignList;