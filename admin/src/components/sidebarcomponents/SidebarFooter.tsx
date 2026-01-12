// sidebarcomponents/SidebarFooter.tsx
import { Avatar, Box, Typography, IconButton } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SettingsIcon from '@mui/icons-material/Settings';

const SidebarFooter = () => {
  return (
    <Box
      sx={{
        p: 2,
        mt: 'auto',
        borderTop: '1px solid #E2E8F0',
        backgroundColor: '#F8FAFC',
      }}
    >
      <Box
        sx={{
          p: 1.5,
          borderRadius: 2,
          backgroundColor: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
          transition: 'all 0.2s ease',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            borderColor: '#CBD5E1',
          },
        }}
      >
        <Avatar 
          src="https://i.pravatar.cc/100" 
          sx={{ 
            width: 42, 
            height: 42,
            border: '2px solid #E2E8F0',
          }}
        />
        <Box sx={{ flexGrow: 1 }}>
          <Typography fontWeight={600} fontSize={14} color="#0F172A">
            Admin User
          </Typography>
          <Typography fontSize={12} color="#64748B">
            Super Admin
          </Typography>
        </Box>
        <IconButton 
          size="small" 
          sx={{ 
            color: '#64748B',
            '&:hover': {
              backgroundColor: '#F1F5F9',
              color: '#0F172A',
            },
          }}
        >
          <SettingsIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
};

export default SidebarFooter;