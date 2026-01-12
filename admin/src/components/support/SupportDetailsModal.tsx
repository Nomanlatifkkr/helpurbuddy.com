import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Stack,
  Chip,
  Divider,
  TextField,
  Avatar,
  IconButton,
  Card,
  CardContent,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  CircularProgress,
  Tab,
  Tabs,
  Badge,
} from '@mui/material';
import {
  Close,
  Download,
  Delete,
  CheckCircle,
  Error,
  Schedule,
  Comment as CommentIcon,
  Mail,
  Phone,
  AttachFile,
  Send,
  SupportAgent,
  BugReport,
  ContactMail,
  Visibility,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useSnackbar } from 'notistack';

import type { Ticket, BugReport as BugReportType, ContactMessage, SupportType } from '../../types/NotifactionType';
import { ticketAPI, bugAPI, contactAPI } from '../../lib/api/supportApi';

interface SupportDetailsModalProps {
  open: boolean;
  onClose: () => void;
  type: SupportType;
  item: Ticket | BugReportType | ContactMessage;
  onUpdate: () => void;
}

const SupportDetailsModal: React.FC<SupportDetailsModalProps> = ({
  open,
  onClose,
  type,
  item,
  onUpdate,
}) => {
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [comment, setComment] = useState('');
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Handle download attachment with Cloudinary
  const handleDownloadAttachment = async (file: any) => {
    try {
      let response;
      
      if (type === 'tickets') {
        response = await ticketAPI.downloadAttachment(file.publicId);
      } else if (type === 'bugs') {
        response = await bugAPI.downloadAttachment(file.publicId);
      } else {
        window.open(file.url, '_blank');
        enqueueSnackbar('Opening file...', { variant: 'info' });
        return;
      }

      const blob = new Blob([response.data], { 
        type: file.mimetype || 'application/octet-stream' 
      });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.originalName || 'download';
      document.body.appendChild(link);
      link.click();
      
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      enqueueSnackbar('Download started', { variant: 'success' });
    } catch (error: any) {
      console.error('Download error:', error);
      
      // Fallback: Try to open the Cloudinary URL directly
      if (file.url) {
        window.open(file.url, '_blank');
        enqueueSnackbar('Opening file in browser...', { variant: 'info' });
      } else {
        enqueueSnackbar('Failed to download file', { variant: 'error' });
      }
    }
  };

  // Handle view attachment
  const handleViewAttachment = (file: any) => {
    if (file.url) {
      window.open(file.url, '_blank');
    } else {
      enqueueSnackbar('No file URL available', { variant: 'error' });
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      setLoading(true);
      let response;
      
      switch (type) {
        case 'tickets':
          response = await ticketAPI.updateTicketStatus(item._id, newStatus);
          break;
        case 'bugs':
          response = await bugAPI.updateBugStatus(item._id, newStatus);
          break;
        case 'contacts':
          response = await contactAPI.updateContactStatus(item._id, newStatus);
          break;
      }
      
      if (response?.success) {
        enqueueSnackbar(`Status updated to ${getStatusLabel(newStatus)}`, { variant: 'success' });
        onUpdate();
      } else {
        enqueueSnackbar(response?.message || 'Failed to update status', { variant: 'error' });
      }
    } catch (error: any) {
      console.error('Failed to update status:', error);
      enqueueSnackbar(error.message || 'Failed to update status', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!comment.trim()) return;

    try {
      setLoading(true);
      let response;
      
      switch (type) {
        case 'tickets':
          response = await ticketAPI.addComment(item._id, comment.trim());
          break;
        case 'bugs':
          response = await bugAPI.addComment(item._id, comment.trim());
          break;
        default:
          return;
      }
      
      if (response?.success) {
        enqueueSnackbar('Comment added successfully', { variant: 'success' });
        setComment('');
        setShowCommentForm(false);
        onUpdate();
      } else {
        enqueueSnackbar(response?.message || 'Failed to add comment', { variant: 'error' });
      }
    } catch (error: any) {
      console.error('Failed to add comment:', error);
      enqueueSnackbar(error.message || 'Failed to add comment', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete this ${type.slice(0, -1)}?`)) return;
    
    try {
      setLoading(true);
      let response;
      
      switch (type) {
        case 'tickets':
          response = await ticketAPI.deleteTicket(item._id);
          break;
        case 'bugs':
          response = await bugAPI.deleteBug(item._id);
          break;
        case 'contacts':
          response = await contactAPI.deleteContact(item._id);
          break;
      }
      
      if (response?.success) {
        enqueueSnackbar(`${getTypeTitle()} deleted successfully`, { variant: 'success' });
        onUpdate();
        onClose();
      } else {
        enqueueSnackbar(response?.message || `Failed to delete ${type.slice(0, -1)}`, { variant: 'error' });
      }
    } catch (error: any) {
      console.error('Failed to delete:', error);
      enqueueSnackbar(error.message || `Failed to delete ${type.slice(0, -1)}`, { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const statusMap: Record<string, any> = {
      'open': 'warning',
      'pending': 'warning',
      'new': 'info',
      'in_progress': 'info',
      'resolved': 'success',
      'read': 'success',
      'replied': 'primary',
      'closed': 'default',
      'archived': 'default',
    };
    return statusMap[status] || 'default';
  };

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      'open': 'Open',
      'pending': 'Pending',
      'new': 'New',
      'in_progress': 'In Progress',
      'resolved': 'Resolved',
      'read': 'Read',
      'replied': 'Replied',
      'closed': 'Closed',
      'archived': 'Archived',
    };
    return statusMap[status] || status;
  };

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

  const getTypeTitle = () => {
    switch (type) {
      case 'tickets':
        return 'Ticket';
      case 'bugs':
        return 'Bug Report';
      case 'contacts':
        return 'Contact Message';
      default:
        return 'Item';
    }
  };

  const renderTicketContent = (ticket: Ticket) => (
    <>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Chip
          label={getStatusLabel(ticket.status)}
          color={getStatusColor(ticket.status) as any}
          size="medium"
        />
        <Chip
          label={ticket.queue}
          variant="outlined"
          size="medium"
        />
        {ticket.priority && (
          <Chip
            label={ticket.priority.toUpperCase()}
            color={
              ticket.priority === 'critical' ? 'error' :
              ticket.priority === 'high' ? 'warning' :
              ticket.priority === 'medium' ? 'info' : 'success'
            }
            size="medium"
          />
        )}
      </Stack>

      <Card sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Summary
          </Typography>
          <Typography variant="body1">
            {ticket.summary}
          </Typography>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Description
          </Typography>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
            {ticket.description}
          </Typography>
        </CardContent>
      </Card>
    </>
  );

  const renderBugContent = (bug: BugReportType) => (
    <>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Chip
          label={getStatusLabel(bug.status)}
          color={getStatusColor(bug.status) as any}
          size="medium"
        />
        <Chip
          label={`Ref: ${bug.referenceNumber}`}
          variant="outlined"
          size="medium"
        />
      </Stack>

      <Card sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Title
          </Typography>
          <Typography variant="body1">
            {bug.title}
          </Typography>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Description
          </Typography>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
            {bug.description}
          </Typography>
        </CardContent>
      </Card>
    </>
  );

  const renderContactContent = (contact: ContactMessage) => (
    <>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Chip
          label={getStatusLabel(contact.status)}
          color={getStatusColor(contact.status) as any}
          size="medium"
        />
      </Stack>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 3, borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Personal Information
              </Typography>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Name
                  </Typography>
                  <Typography variant="body1">
                    {contact.name}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Email
                  </Typography>
                  <Typography variant="body1">
                    {contact.email}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Phone
                  </Typography>
                  <Typography variant="body1">
                    {contact.phone}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Address
                  </Typography>
                  <Typography variant="body1">
                    {contact.address}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 3, borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Message
              </Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                {contact.message}
              </Typography>
              {contact.consent && (
                <Chip
                  label="Consent Given"
                  color="success"
                  size="small"
                  sx={{ mt: 2 }}
                />
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );

  const renderAttachments = () => {
    const attachments = type === 'tickets' ? (item as Ticket).attachments : 
                       type === 'bugs' ? (item as BugReportType).attachments : [];
    
    if (attachments.length === 0) return null;

    return (
      <Card sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Attachments ({attachments.length})
          </Typography>
          <Grid container spacing={2}>
            {attachments.map((file: any, index: number) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardContent>
                    {file.mimetype?.startsWith('image/') ? (
                      <Box sx={{ mb: 2, textAlign: 'center' }}>
                        <img 
                          src={file.url} 
                          alt={file.originalName}
                          style={{ 
                            maxWidth: '100%', 
                            maxHeight: '150px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            objectFit: 'contain'
                          }}
                          onClick={() => handleViewAttachment(file)}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                      </Box>
                    ) : (
                      <Box sx={{ mb: 2, textAlign: 'center', py: 3 }}>
                        <AttachFile fontSize="large" color="action" />
                      </Box>
                    )}
                    
                    <Typography variant="body2" noWrap title={file.originalName}>
                      {file.originalName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatFileSize(file.size)}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                      <Button
                        size="small"
                        startIcon={<Visibility />}
                        onClick={() => handleViewAttachment(file)}
                        disabled={!file.url}
                      >
                        View
                      </Button>
                      <Button
                        size="small"
                        startIcon={<Download />}
                        onClick={() => handleDownloadAttachment(file)}
                        disabled={!file.publicId && !file.url}
                      >
                        Download
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    );
  };

  const renderComments = () => {
    const comments = type === 'tickets' ? (item as Ticket).adminComments : 
                     type === 'bugs' ? (item as BugReportType).adminComments : [];
    
    if (type === 'contacts') {
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography color="text.secondary">
            Contact messages don't have comments
          </Typography>
        </Box>
      );
    }

    return (
      <Card sx={{ borderRadius: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" fontWeight="bold">
              Comments ({comments?.length || 0})
            </Typography>
            <Button
              variant="outlined"
              startIcon={<CommentIcon />}
              onClick={() => setShowCommentForm(!showCommentForm)}
              disabled={loading}
            >
              Add Comment
            </Button>
          </Box>

          {showCommentForm && (
            <Box sx={{ mb: 3 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Type your comment here..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                sx={{ mb: 2 }}
                disabled={loading}
              />
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button onClick={() => setShowCommentForm(false)} disabled={loading}>
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  startIcon={<Send />}
                  onClick={handleAddComment}
                  disabled={!comment.trim() || loading}
                >
                  {loading ? <CircularProgress size={20} /> : 'Post Comment'}
                </Button>
              </Stack>
            </Box>
          )}

          <Stack spacing={2}>
            {comments && comments.length > 0 ? (
              comments.map((comment: any, index: number) => (
                <Card key={index} variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Stack direction="row" spacing={2} alignItems="flex-start">
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {comment.commentedBy?.name?.charAt(0) || 'A'}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {comment.commentedBy?.name || 'Admin'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {format(new Date(comment.createdAt), 'MMM dd, yyyy HH:mm')}
                          </Typography>
                        </Stack>
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                          {comment.comment}
                        </Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Typography color="text.secondary" textAlign="center" py={2}>
                No comments yet
              </Typography>
            )}
          </Stack>
        </CardContent>
      </Card>
    );
  };

  const renderQuickActions = () => {
    if (type === 'contacts') return null;

    const getAvailableStatuses = () => {
      const currentStatus = item.status;
      
      switch (type) {
        case 'tickets':
          return [
            { value: 'open', label: 'Re-open', icon: Error },
            { value: 'in_progress', label: 'Start Progress', icon: Schedule },
            { value: 'resolved', label: 'Mark Resolved', icon: CheckCircle },
            { value: 'closed', label: 'Close Ticket', icon: CheckCircle },
          ].filter(status => status.value !== currentStatus);
          
        case 'bugs':
          return [
            { value: 'pending', label: 'Mark Pending', icon: Error },
            { value: 'in_progress', label: 'Start Progress', icon: Schedule },
            { value: 'resolved', label: 'Mark Resolved', icon: CheckCircle },
            { value: 'closed', label: 'Close Bug', icon: CheckCircle },
          ].filter(status => status.value !== currentStatus);
          
        default:
          return [];
      }
    };

    const statuses = getAvailableStatuses();

    return (
      <Card sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Quick Actions
          </Typography>
          <Stack spacing={1}>
            {statuses.map((status, index) => (
              <Button
                key={index}
                variant="outlined"
                startIcon={<status.icon />}
                onClick={() => handleStatusChange(status.value)}
                disabled={loading}
                fullWidth
                sx={{ justifyContent: 'flex-start' }}
              >
                {status.label}
              </Button>
            ))}
            
            <Button
              variant="outlined"
              color="error"
              startIcon={<Delete />}
              onClick={handleDelete}
              disabled={loading}
              fullWidth
              sx={{ justifyContent: 'flex-start', mt: 1 }}
            >
              Delete {getTypeTitle()}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    );
  };

  const renderSidebar = () => {
    const getRequesterInfo = () => {
      if (type === 'tickets') {
        const ticket = item as Ticket;
        return {
          name: ticket.createdBy?.name || 'Unknown',
          email: ticket.createdBy?.email || '',
          phone: ticket.createdBy?.phone || '',
          type: 'Requester',
        };
      } else if (type === 'bugs') {
        const bug = item as BugReportType;
        return {
          name: bug.reportedBy?.name || 'Unknown',
          email: bug.reportedBy?.email || '',
          phone: bug.reportedBy?.phone || '',
          type: 'Reporter',
        };
      } else {
        const contact = item as ContactMessage;
        return {
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          type: 'Sender',
        };
      }
    };

    const requester = getRequesterInfo();

    return (
      <Box sx={{ p: 3, bgcolor: 'grey.50', height: '100%' }}>
        {renderQuickActions()}

        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              {requester.type} Info
            </Typography>
            <Stack spacing={2}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  {requester.name?.charAt(0) || '?'}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {requester.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {requester.email}
                  </Typography>
                </Box>
              </Stack>

              <Stack spacing={1}>
                {requester.phone && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Phone fontSize="small" color="action" />
                    <Typography variant="body2">
                      {requester.phone}
                    </Typography>
                  </Stack>
                )}
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              {getTypeTitle()} Info
            </Typography>
            <Stack spacing={2}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Reference
                </Typography>
                <Typography variant="body2" fontWeight="bold">
                  {type === 'tickets' ? (item as Ticket).referenceNumber : 
                   type === 'bugs' ? (item as BugReportType).referenceNumber : 
                   `MSG-${item._id.slice(-6).toUpperCase()}`}
                </Typography>
              </Box>
              
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Created
                </Typography>
                <Typography variant="body2">
                  {format(new Date(item.createdAt), 'MMM dd, yyyy HH:mm')}
                </Typography>
              </Box>
              
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Last Updated
                </Typography>
                <Typography variant="body2">
                  {format(new Date(item.updatedAt), 'MMM dd, yyyy HH:mm')}
                </Typography>
              </Box>
              
              {type === 'contacts' && (item as ContactMessage).consent && (
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Consent
                  </Typography>
                  <Typography variant="body2" color="success.main">
                    Given ✓
                  </Typography>
                </Box>
              )}
            </Stack>
          </CardContent>
        </Card>
      </Box>
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2, height: '90vh' }
      }}
    >
      <DialogTitle sx={{ m: 0, p: 3, pb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              {getTypeIcon()}
              <Typography variant="h5" fontWeight="bold">
                {getTypeTitle()} Details
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              {type === 'tickets' ? (item as Ticket).referenceNumber : 
               type === 'bugs' ? (item as BugReportType).referenceNumber : 
               `From: ${(item as ContactMessage).name}`} • 
              Created {format(new Date(item.createdAt), 'MMM dd, yyyy HH:mm')}
            </Typography>
          </Box>
          <IconButton onClick={onClose} disabled={loading}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0 }}>
        <Grid container>
          <Grid item xs={12} md={8}>
            <Box sx={{ p: 3 }}>
              <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ mb: 3 }}>
                <Tab label="Details" />
                {type !== 'contacts' && <Tab label="Comments" />}
                {(['tickets', 'bugs'].includes(type)) && 
                 ((item as Ticket | BugReportType).attachments?.length > 0) && (
                  <Tab 
                    label={
                      <Badge 
                        badgeContent={(item as Ticket | BugReportType).attachments.length} 
                        color="primary"
                      >
                        Attachments
                      </Badge>
                    } 
                  />
                )}
              </Tabs>

              {activeTab === 0 && (
                <>
                  {type === 'tickets' && renderTicketContent(item as Ticket)}
                  {type === 'bugs' && renderBugContent(item as BugReportType)}
                  {type === 'contacts' && renderContactContent(item as ContactMessage)}
                </>
              )}

              {activeTab === 1 && type !== 'contacts' && renderComments()}
              
              {activeTab === 2 && (type === 'tickets' || type === 'bugs') && renderAttachments()}
            </Box>
          </Grid>

          <Grid item xs={12} md={4}>
            {renderSidebar()}
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SupportDetailsModal;