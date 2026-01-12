// types/index.ts
export interface NavItem {
  id: string;
  text: string;
  icon: React.ReactNode;
  link?: string;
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