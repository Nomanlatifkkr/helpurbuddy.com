// src/components/Campaigns/CampaignHeader.tsx
import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Add } from '@mui/icons-material';

interface CampaignHeaderProps {
  onCreate: () => void;
}

const CampaignHeader: React.FC<CampaignHeaderProps> = ({ onCreate }) => {
  return (
    <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
      <Box>
        <Typography variant="h4" fontWeight="bold">
          Campaign Management
        </Typography>
        <Typography color="text.secondary">
          Manage and monitor all donation campaigns
        </Typography>
      </Box>
      <Button
        variant="contained"
        startIcon={<Add />}
        onClick={onCreate}
        size="large"
      >
        Create Campaign
      </Button>
    </Box>
  );
};

export default CampaignHeader;