import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface ChartCardProps {
  title: string;
  children: ReactNode;
}

const ChartCard = ({ title, children }: ChartCardProps) => {
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderRadius: 4,
        p: 3,
        boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
      }}
    >
      <Typography fontWeight={700} mb={2}>
        {title}
      </Typography>

      {children}
    </Box>
  );
};

export default ChartCard;
