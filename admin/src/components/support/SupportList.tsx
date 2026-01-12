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
  BugReport,
  SupportAgent,
  ContactMail,
  CheckCircle,
  Error as ErrorIcon,
  Schedule,
  Drafts,
} from '@mui/icons-material';
import { format } from 'date-fns';
import type { Ticket, BugReport as BugReportType, ContactMessage, SupportType } from '../../types/NotifactionType';

interface SupportListProps {
  type: SupportType;
  items: (Ticket | BugReportType | ContactMessage)[];
  selectedIds: string[];
  onSelect: (id: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
  onView: (id: string) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
}

const SupportList: React.FC<SupportListProps> = ({
  type,
  items,
  selectedIds,
  onSelect,
  onSelectAll,
  onView,
  onDelete,
  loading = false,
}) => {
  const getTypeIcon = () => {
    switch (type) {
      case 'tickets':
        return <SupportAgent />;
      case 'bugs':
        return <BugReport />;
      case 'contacts':
        return <ContactMail />;
      default:
        return <SupportAgent />;
    }
  };

  const getStatusColor = (status: string) => {
    const statusMap: Record<string, any> = {
      'open': { color: 'warning', label: 'Open' },
      'in_progress': { color: 'info', label: 'In Progress' },
      'resolved': { color: 'success', label: 'Resolved' },
      'closed': { color: 'default', label: 'Closed' },
      'pending': { color: 'warning', label: 'Pending' },
      'new': { color: 'info', label: 'New' },
      'read': { color: 'success', label: 'Read' },
      'replied': { color: 'primary', label: 'Replied' },
      'archived': { color: 'default', label: 'Archived' },
    };
    return statusMap[status] || { color: 'default', label: status };
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open':
      case 'pending':
      case 'new':
        return <ErrorIcon fontSize="small" color="warning" />;
      case 'in_progress':
        return <Schedule fontSize="small" color="info" />;
      case 'resolved':
      case 'read':
      case 'replied':
        return <CheckCircle fontSize="small" color="success" />;
      case 'closed':
      case 'archived':
        return <Drafts fontSize="small" color="action" />;
      default:
        return null;
    }
  };

  const formatDate = (dateString: string) => {
    try {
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
        return format(date, 'MMM dd, yyyy');
      }
    } catch {
      return 'Invalid date';
    }
  };

  const getItemTitle = (item: any): string => {
    if (type === 'tickets') return (item as Ticket).summary;
    if (type === 'bugs') return (item as BugReportType).title;
    if (type === 'contacts') return (item as ContactMessage).name;
    return '';
  };

  const getItemSubtitle = (item: any): string => {
    if (type === 'tickets') {
      const ticket = item as Ticket;
      return `Ref: ${ticket.referenceNumber} • ${ticket.queue}`;
    }
    if (type === 'bugs') {
      const bug = item as BugReportType;
      return `Ref: ${bug.referenceNumber} • ${bug.reportedBy?.name || 'Anonymous'}`;
    }
    if (type === 'contacts') {
      const contact = item as ContactMessage;
      return `${contact.email} • ${contact.phone}`;
    }
    return '';
  };

  const getItemDetails = (item: any): string => {
    if (type === 'tickets') return (item as Ticket).description?.substring(0, 100) + '...';
    if (type === 'bugs') return (item as BugReportType).description?.substring(0, 100) + '...';
    if (type === 'contacts') return (item as ContactMessage).message?.substring(0, 100) + '...';
    return '';
  };

  const getPriorityColor = (priority?: string) => {
    if (!priority) return 'default';
    
    const priorityMap: Record<string, any> = {
      'critical': 'error',
      'high': 'warning',
      'medium': 'info',
      'low': 'success',
    };
    return priorityMap[priority] || 'default';
  };

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete this ${type.slice(0, -1)}?`)) {
      onDelete(id);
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

  if (items.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="text.secondary">
          No {type} found matching your criteria.
        </Typography>
      </Box>
    );
  }

  const allSelected = items.length > 0 && selectedIds.length === items.length;
  const indeterminate = selectedIds.length > 0 && selectedIds.length < items.length;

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
                disabled={loading}
              />
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" fontWeight="bold">
                {type === 'tickets' ? 'Ticket' : type === 'bugs' ? 'Bug Report' : 'Contact'}
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="subtitle2" fontWeight="bold">
                Status
              </Typography>
            </TableCell>
            {type === 'tickets' && (
              <TableCell>
                <Typography variant="subtitle2" fontWeight="bold">
                  Priority
                </Typography>
              </TableCell>
            )}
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
          {items.map((item) => {
            const isSelected = selectedIds.includes(item._id);
            const statusInfo = getStatusColor(item.status);
            const priority = type === 'tickets' ? (item as Ticket).priority : undefined;

            return (
              <TableRow
                key={item._id}
                hover
                selected={isSelected}
                sx={{
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                  '&.Mui-selected': {
                    backgroundColor: 'primary.light',
                  },
                  cursor: 'pointer',
                }}
                onClick={() => onView(item._id)}
              >
                <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    checked={isSelected}
                    onChange={(e) => onSelect(item._id, e.target.checked)}
                    disabled={loading}
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: `${statusInfo.color}.light`,
                        color: `${statusInfo.color}.main`,
                        width: 40,
                        height: 40,
                      }}
                    >
                      {getTypeIcon()}
                    </Avatar>
                    <Box>
                      <Typography
                        variant="body2"
                        fontWeight={item.status === 'new' || item.status === 'open' || item.status === 'pending' ? 'bold' : 'normal'}
                      >
                        {getItemTitle(item)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 300 }}>
                        {getItemSubtitle(item)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        {getItemDetails(item)}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {getStatusIcon(item.status)}
                    <Chip
                      label={statusInfo.label}
                      size="small"
                      color={statusInfo.color}
                      variant="outlined"
                    />
                  </Box>
                </TableCell>
                {type === 'tickets' && (
                  <TableCell>
                    <Chip
                      label={priority?.toUpperCase() || 'MEDIUM'}
                      size="small"
                      color={getPriorityColor(priority) as any}
                      variant="outlined"
                    />
                  </TableCell>
                )}
                <TableCell>
                  <Typography variant="body2">
                    {formatDate(item.createdAt)}
                  </Typography>
                </TableCell>
                <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Tooltip title="View Details">
                      <IconButton 
                        size="small" 
                        onClick={(e) => {
                          e.stopPropagation();
                          onView(item._id);
                        }}
                        disabled={loading}
                      >
                        <Visibility fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        sx={{ color: 'error.main' }}
                        onClick={(e) => handleDeleteClick(item._id, e)}
                        disabled={loading}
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

export default SupportList;