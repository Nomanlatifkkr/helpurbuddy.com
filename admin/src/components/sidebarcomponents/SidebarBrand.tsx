// sidebarcomponents/SidebarBrand.tsx
import { Box, Typography } from '@mui/material';

const SidebarBrand = () => {
  return (
    <Box
      sx={{
        px: 3,
        py: 2,
        borderBottom: '1px solid #E2E8F0',
        backgroundColor: '#F8FAFC',
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1,
          borderRadius: 2,
          background: 'linear-gradient(90deg, #2563EB 0%, #1D4ED8 100%)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
        }}
      >
        <Typography 
          fontWeight={700} 
          color="#FFFFFF"
          sx={{ 
            fontSize: '1.1rem',
            letterSpacing: 0.5,
          }}
        >
          Donation UI
        </Typography>
      </Box>
    </Box>
  );
};

export default SidebarBrand;