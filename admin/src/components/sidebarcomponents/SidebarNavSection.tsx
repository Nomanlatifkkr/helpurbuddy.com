// sidebarcomponents/SidebarNav.tsx
import {
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  Badge,
} from '@mui/material';
import { NavLink, useLocation } from 'react-router-dom';
import { sidebarSections } from './sidebar.config';

const SidebarNav = () => {
  const location = useLocation();

  return (
    <Box sx={{ 
      overflowY: 'auto', 
      overflowX: 'hidden', 
      flex: 1, 
      py: 1,
      '&::-webkit-scrollbar': {
        width: '6px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        background: '#E2E8F0',
        borderRadius: '3px',
      },
      '&::-webkit-scrollbar-thumb:hover': {
        background: '#CBD5E1',
      },
    }}>
      {sidebarSections.map(section => (
        <Box key={section.title} sx={{ mb: 3 }}>
          <Typography
            variant="caption"
            sx={{
              px: 3,
              mb: 1,
              display: 'block',
              color: '#64748B', // text.secondary
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              fontSize: '0.75rem',
            }}
          >
            {section.title}
          </Typography>

          <List disablePadding>
            {section.items.map(item => {
              const isActive = location.pathname === item.path || 
                               location.pathname.startsWith(item.path + '/');
              
              return (
                <ListItemButton
                  key={item.id}
                  component={NavLink}
                  to={item.path}
                  sx={{
                    mx: 1.5,
                    mb: 0.75,
                    height: 44,
                    borderRadius: 2,
                    position: 'relative',
                    // Base styling
                    backgroundColor: isActive ? '#2563EB' : 'transparent', // primary.main for active
                    color: isActive ? '#FFFFFF' : '#64748B', // white for active, text.secondary for inactive
                    // Shadow for active state
                    boxShadow: isActive ? '0 4px 12px rgba(37, 99, 235, 0.3)' : 'none',
                    // Gradient border for active state
                    '&::before': isActive ? {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '100%',
                      borderRadius: 2,
                      background: 'linear-gradient(90deg, rgba(37, 99, 235, 0.1) 0%, rgba(37, 99, 235, 0.05) 100%)',
                      zIndex: -1,
                    } : {},
                    
                    // Hover effects
                    '&:hover': {
                      backgroundColor: isActive ? '#1D4ED8' : '#F1F5F9', // darker blue for active, light gray for inactive
                      color: isActive ? '#FFFFFF' : '#0F172A', // white for active, text.primary for inactive
                      transform: isActive ? 'none' : 'translateX(4px)',
                      transition: 'all 0.2s ease',
                    },
                    
                    // Active link styling
                    '&.active': {
                      backgroundColor: '#2563EB',
                      color: '#FFFFFF',
                      '& .MuiListItemIcon-root': {
                        color: '#FFFFFF',
                      },
                      '& .MuiListItemText-primary': {
                        fontWeight: 600,
                      },
                    },
                  }}
                >
                  <ListItemIcon sx={{ 
                    minWidth: 38,
                    color: isActive ? '#FFFFFF' : '#64748B', // white for active, text.secondary for inactive
                    transition: 'color 0.2s ease',
                  }}>
                    {item.badge ? (
                      <Badge 
                        badgeContent={item.badge} 
                        color="error"
                        sx={{
                          '& .MuiBadge-badge': {
                            fontSize: '0.65rem',
                            height: 18,
                            minWidth: 18,
                            backgroundColor: '#EF4444',
                            color: '#FFFFFF',
                            fontWeight: 600,
                            boxShadow: '0 2px 4px rgba(239, 68, 68, 0.2)',
                          }
                        }}
                      >
                        {item.icon}
                      </Badge>
                    ) : (
                      item.icon
                    )}
                  </ListItemIcon>

                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: 14,
                      fontWeight: isActive ? 600 : 400,
                      letterSpacing: isActive ? 0.2 : 0,
                    }}
                  />
                  
                  {/* Active indicator dot */}
                  {isActive && (
                    <Box
                      sx={{
                        position: 'absolute',
                        right: 8,
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        backgroundColor: '#FFFFFF',
                        boxShadow: '0 0 8px rgba(255, 255, 255, 0.8)',
                      }}
                    />
                  )}
                </ListItemButton>
              );
            })}
          </List>
        </Box>
      ))}
    </Box>
  );
};

export default SidebarNav;