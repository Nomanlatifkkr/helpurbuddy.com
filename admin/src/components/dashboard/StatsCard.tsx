import { Box, Typography, Skeleton } from '@mui/material';
import type { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  bgColor: string;
  iconColor: string;
  loading?: boolean;
}

const StatCard = ({ title, value, icon, bgColor, iconColor, loading = false }: StatCardProps) => {
  return (
    <Box
      sx={{
        minHeight: 130,
        bgcolor: 'background.paper',
        borderRadius: 2,
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        border: '1px solid',
        borderColor: 'divider',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
        },
      }}
    >
      {/* Header with Icon */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          mb: 2,
        }}
      >
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            bgcolor: bgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: iconColor,
          }}
        >
          {icon}
        </Box>
      </Box>

      {/* Content */}
      <Box>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 0.5, fontWeight: 500 }}
        >
          {title}
        </Typography>

        {loading ? (
          <Skeleton variant="text" width="80%" height={40} />
        ) : (
          <Typography 
            variant="h4" 
            fontWeight={700}
            sx={{ 
              mb: 1,
              fontSize: { xs: '1.5rem', md: '1.75rem' }
            }}
          >
            {value}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default StatCard;