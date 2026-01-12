import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Home,
  Favorite,
  Campaign,
  Notifications,
  Star,
  Settings,
  HelpOutline,
} from '@mui/icons-material';
import { useState } from 'react';

const menuItems = [
  { label: 'Dashboard', icon: <Home /> },
  { label: 'Donations', icon: <Favorite /> },
  { label: 'Campaigns', icon: <Campaign /> },
  { label: 'Alerts', icon: <Notifications /> },
  { label: 'Reviews', icon: <Star /> },
  { label: 'Wishlist', icon: <Favorite /> },
];

const SidebarMenu = () => {
  const [active, setActive] = useState('Dashboard');

  return (
    <Box sx={{ px: 2, flexGrow: 1 }}>
      <List>
        {menuItems.map(item => (
          <ListItemButton
            key={item.label}
            onClick={() => setActive(item.label)}
            sx={{
              borderRadius: 3,
              mb: 0.5,
              bgcolor:
                active === item.label ? 'success.light' : 'transparent',
              color:
                active === item.label ? 'success.dark' : 'text.secondary',
              '&:hover': {
                bgcolor: 'success.light',
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 36,
                color:
                  active === item.label ? 'success.dark' : 'text.secondary',
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>

      <Divider sx={{ my: 2 }} />

      <List>
        <ListItemButton sx={{ borderRadius: 3 }}>
          <ListItemIcon sx={{ minWidth: 36 }}>
            <Settings />
          </ListItemIcon>
          <ListItemText primary="Settings" />
        </ListItemButton>

        <ListItemButton sx={{ borderRadius: 3 }}>
          <ListItemIcon sx={{ minWidth: 36 }}>
            <HelpOutline />
          </ListItemIcon>
          <ListItemText primary="Help Center" />
        </ListItemButton>
      </List>
    </Box>
  );
};

export default SidebarMenu;
