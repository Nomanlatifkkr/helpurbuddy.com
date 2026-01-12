// components/notifications/NotificationList.tsx
import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  IconButton,
  Box,
  Typography,
  Chip,
  Avatar,
  Stack,
  Skeleton,
  Tooltip,
} from '@mui/material';
import {
  Visibility,
  Delete,
  Schedule,
  Send,
  Drafts,
  Error as ErrorIcon,
} from '@mui/icons-material';
import type { Notification } from '../../types/notification';

interface NotificationListProps {
  notifications: Notification[];
  selectedIds: string[];
  onSelect: (id: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
  loading?: boolean;
}

const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  selectedIds,
  onSelect,
  onSelectAll,
  loading = false,
}) => {
  const getTypeColor = (type: Notification['type']) => {
    switch (type) {
      case 'success': return 'success.main';
      case 'error': return 'error.main';
      case 'warning': return 'warning.main';
      case 'info': return 'info.main';
      case 'system': return 'primary.main';
      default: return 'text.primary';
    }
  };

  const getStatusIcon = (status: Notification['status']) => {
    switch (status) {
      case 'sent': return <Send fontSize="small" color="success" />;
      case 'pending': return <Schedule fontSize="small" color="warning" />;
      case 'failed': return <ErrorIcon fontSize="small" color="error" />;
      case 'draft': return <Drafts fontSize="small" color="action" />;
      default: return null;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getCategoryColor = (category: Notification['category']) => {
    switch (category) {
      case 'donation': return 'primary';
      case 'donor': return 'success';
      case 'campaign': return 'warning';
      case 'payment': return 'error';
      case 'system': return 'info';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        {[...Array(5)].map((_, index) => (
          <Box key={index} sx={{ mb: 2 }}>
            <Skeleton variant="rectangular" height={60} sx={{ borderRadius: 1 }} />
          </Box>
        ))}
      </Box>
    );
  }

  if (notifications.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="text.secondary">
          No notifications found matching your criteria.
        </Typography>
      </Box>
    );
  }

  const allSelected = notifications.length > 0 && selectedIds.length === notifications.length;
  const indeterminate = selectedIds.length > 0 && selectedIds.length < notifications.length;

  return (
    <TableContainer>
      <Table>
        <TableHead sx={{ backgroundColor: 'action.hover' }}>
          <TableRow>
            <TableCell padding="checkbox">
              <Checkbox
                checked={allSelected}
                indeterminate={indeterminate}
                onChange={(e) => onSelectAll(e.target.checked)}
              />
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" fontWeight="bold">
                Notification
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" fontWeight="bold">
                Category
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" fontWeight="bold">
                Status
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" fontWeight="bold">
                Date
              </Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="subtitle2" fontWeight="bold">
                Actions
              </Typography>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {notifications.map((notification) => {
            const isSelected = selectedIds.includes(notification.id);

            return (
              <TableRow
                key={notification.id}
                hover
                selected={isSelected}
                sx={{
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                  opacity: notification.read ? 0.8 : 1,
                  '&.Mui-selected': {
                    backgroundColor: 'primary.light',
                  },
                }}
              >
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={isSelected}
                    onChange={(e) => onSelect(notification.id, e.target.checked)}
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: `${getTypeColor(notification.type)}20`,
                        color: getTypeColor(notification.type),
                        width: 40,
                        height: 40,
                      }}
                    >
                      {notification.type.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography
                        variant="body2"
                        fontWeight={notification.read ? 'normal' : 'bold'}
                        sx={{ color: getTypeColor(notification.type) }}
                      >
                        {notification.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 300 }}>
                        {notification.message}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                        {notification.priority === 'critical' && (
                          <Chip label="Critical" size="small" color="error" variant="outlined" />
                        )}
                        {notification.priority === 'high' && (
                          <Chip label="High" size="small" color="warning" variant="outlined" />
                        )}
                        {!notification.read && (
                          <Chip label="Unread" size="small" color="primary" variant="outlined" />
                        )}
                      </Stack>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={notification.category}
                    size="small"
                    color={getCategoryColor(notification.category) as any}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {getStatusIcon(notification.status)}
                    <Typography variant="body2">
                      {notification.status.charAt(0).toUpperCase() + notification.status.slice(1)}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatDate(notification.createdAt)}
                  </Typography>
                  {notification.scheduledAt && (
                    <Typography variant="caption" color="text.secondary">
                      Scheduled: {formatDate(notification.scheduledAt)}
                    </Typography>
                  )}
                </TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    {notification.actionUrl && (
                      <Tooltip title="View">
                        <IconButton size="small">
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        onClick={() => onSelect(notification.id, true)}
                        sx={{ color: 'error.main' }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default NotificationList;