import { Avatar, Box, Typography } from '@mui/material';

const SidebarUserNew = () => {
  return (
    <Box
      sx={{
        p: 2,
        borderTop: '1px solid #E5E7EB',
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
      }}
    >
      <Avatar sx={{ bgcolor: 'primary.main' }}>A</Avatar>

      <Box>
        <Typography fontWeight={600} fontSize={14}>
          Admin User
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Super Admin
        </Typography>
      </Box>
    </Box>
  );
};

export default SidebarUserNew;
