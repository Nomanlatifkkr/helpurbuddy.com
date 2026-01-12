// types/sidebar.ts
import type { ReactNode } from 'react';

export interface NavItem {
  id: string;
  text: string;
  icon: ReactNode;
  path: string;
  badge?: number;
}

export interface NavSectionProps {
  title: string;
  items: NavItem[];
  defaultOpen?: boolean;
}

export interface SidebarProps {
  width?: number;
  open?: boolean;
  onClose?: () => void;
  variant?: 'permanent' | 'persistent' | 'temporary';
}