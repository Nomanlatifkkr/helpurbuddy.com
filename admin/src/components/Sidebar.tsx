// Sidebar.tsx
import { 
  Box, 
  Drawer, 
  useMediaQuery, 
  useTheme,
  IconButton,
  Toolbar 
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { useState } from 'react';
import SidebarBrand from './sidebarcomponents/SidebarBrand';
import SidebarNav from './sidebarcomponents/SidebarNavSection';
import SidebarFooter from './sidebarcomponents/SidebarFooter';

interface SidebarProps {
  mobileOpen?: boolean;
  onDrawerToggle?: () => void;
}

const Sidebar = ({ mobileOpen, onDrawerToggle }: SidebarProps) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const drawerWidth = 260;

  const drawerContent = (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%',
      background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
      borderRight: '1px solid #E2E8F0',
    }}>
      <SidebarBrand />
      <SidebarNav />
      <SidebarFooter />
    </Box>
  );

  if (isMobile) {
    return (
      <>
        <Toolbar sx={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          zIndex: theme.zIndex.drawer + 1,
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={onDrawerToggle}
            sx={{ 
              mr: 2,
              color: '#0F172A',
            }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={onDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              borderRight: 'none',
              boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
            },
          }}
        >
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            p: 1,
            backgroundColor: '#F8FAFC',
          }}>
            <IconButton onClick={onDrawerToggle}>
              <ChevronLeftIcon />
            </IconButton>
          </Box>
          {drawerContent}
        </Drawer>
      </>
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          borderRight: '1px solid #E2E8F0',
          height: '100vh',
          boxShadow: '2px 0 10px rgba(0,0,0,0.03)',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;