import {
  Dashboard,
  Campaign,
  Paid,
  People,
  Notifications,
  Settings,
  Category,
  BarChart,
  Article,
  FormatListBulleted,
  Add,
  Edit,
  ViewList,
  VolunteerActivism,
  CampaignTwoTone, // Add this import
} from '@mui/icons-material';
import type { ReactNode } from 'react';

export interface NavItem {
  id: string;
  text: string;
  icon: ReactNode;
  path: string;
  badge?: number;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const sidebarSections: NavSection[] = [
  {
    title: 'Main',
    items: [
      { id: 'dashboard', text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
    ],
  },
  {
    title: 'Donations',
    items: [
      { id: 'Model-donations', text: 'Model Donations', icon: <Paid />, path: '/donations' },
      { id: 'Campaign-donations', text: 'Campaign Donations', icon: <CampaignTwoTone />, path: '/campaign-donations' },
    ],
  },
  {
    title: 'Campaigns',
    items: [
      { id: 'campaigns', text: 'All Campaigns', icon: <Campaign />, path: '/campaigns' },
      { id: 'create-campaign', text: 'Create New', icon: <Add />, path: '/campaigns/create' },
     
    ],
  },
  {
    title: 'Volunteers', // New section for volunteers
    items: [
      { 
        id: 'volunteers', 
        text: 'All Volunteers', 
        icon: <VolunteerActivism />, 
        path: '/volunteers' 
      },
    ],
  },
  {
    title: 'Donors',
    items: [
      { id: 'donors', text: 'All Donors', icon: <People />, path: '/donors' },
    ],
  },

  {
    title: 'System',
    items: [
      { id: 'notifications', text: 'Notifications', icon: <Notifications />, path: '/settings/notifications' },
      { id: 'settings', text: 'Settings', icon: <Settings />, path: '/settings/general' },
    ],
  },
];