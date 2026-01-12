// types/notification.ts
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'system';
  category: 'donation' | 'donor' | 'campaign' | 'system' | 'payment';
  recipientType: 'all' | 'admin' | 'donor' | 'specific';
  recipients?: string[]; // User IDs or emails for specific recipients
  status: 'sent' | 'pending' | 'failed' | 'draft';
  priority: 'low' | 'medium' | 'high' | 'critical';
  read: boolean;
  createdAt: string;
  scheduledAt?: string;
  sentAt?: string;
  actionUrl?: string;
  metadata?: Record<string, any>;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  description: string;
  subject: string;
  content: string;
  type: 'email' | 'sms' | 'push' | 'in-app';
  category: 'donation' | 'donor' | 'campaign' | 'system' | 'payment';
  variables: string[]; // Available template variables
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationStats {
  total: number;
  unread: number;
  sentToday: number;
  failed: number;
  byType: {
    email: number;
    sms: number;
    push: number;
    inApp: number;
  };
}