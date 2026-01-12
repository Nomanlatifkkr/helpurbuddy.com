import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Stack,
  IconButton,
  Menu,
  MenuItem,
  Tabs,
  Tab,
  Paper,
  Divider,
  TextField,
  InputAdornment,
  Switch,
  FormControlLabel,
  Alert,
  Snackbar,
  CircularProgress,
} from '@mui/material';
import {
  Refresh,
  Delete,
  MoreVert,
  Search,
  SupportAgent,
  BugReport,
  ContactMail,
  CheckCircle,
  Error as ErrorIcon,
  Schedule,
  Drafts,
  FilterList,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

import SupportList from '../components/support/SupportList';
import SupportStatsCards from '../components/support/SupportStatsCards';
import SupportDetailsModal from '../components/support/SupportDetailsModal';
import type { 
  Ticket, BugReport as BugReportType, ContactMessage, 
  TicketStats, BugStats, ContactStats, SupportType 
} from '../types/NotifactionType';
import { ticketAPI, bugAPI, contactAPI } from '../lib/api/supportApi';

const SupportPage: React.FC = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(0);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [bugs, setBugs] = useState<BugReportType[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  
  const [ticketStats, setTicketStats] = useState<TicketStats>({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
    byQueue: {
      'Donor Support': 0,
      'Technical Support': 0,
      'Billing Support': 0,
      'Other': 0,
    },
  });
  
  const [bugStats, setBugStats] = useState<BugStats>({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
  });
  
  const [contactStats, setContactStats] = useState<ContactStats>({
    total: 0,
    new: 0,
    read: 0,
    replied: 0,
    archived: 0,
  });

  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Ticket | BugReportType | ContactMessage | null>(null);

  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const [bulkAnchor, setBulkAnchor] = useState<HTMLElement | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const getCurrentType = (): SupportType => {
    switch (activeTab) {
      case 0: return 'tickets';
      case 1: return 'bugs';
      case 2: return 'contacts';
      default: return 'tickets';
    }
  };

  const getCurrentItems = () => {
    switch (getCurrentType()) {
      case 'tickets': return tickets;
      case 'bugs': return bugs;
      case 'contacts': return contacts;
      default: return [];
    }
  };

  const getCurrentStats = () => {
    switch (getCurrentType()) {
      case 'tickets': return ticketStats;
      case 'bugs': return bugStats;
      case 'contacts': return contactStats;
      default: return ticketStats;
    }
  };

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await ticketAPI.getAllTickets({
        page: 1,
        limit: 50,
        ...(filter !== 'all' && { status: filter }),
        ...(searchQuery && { search: searchQuery }),
      });
      
      if (response.success) {
        const ticketData = response.data || [];
        setTickets(ticketData);
        
        const stats: TicketStats = {
          total: ticketData.length,
          open: ticketData.filter(t => t.status === 'open').length,
          inProgress: ticketData.filter(t => t.status === 'in_progress').length,
          resolved: ticketData.filter(t => t.status === 'resolved').length,
          closed: ticketData.filter(t => t.status === 'closed').length,
          byQueue: {
            'Donor Support': ticketData.filter(t => t.queue === 'Donor Support').length,
            'Technical Support': ticketData.filter(t => t.queue === 'Technical Support').length,
            'Billing Support': ticketData.filter(t => t.queue === 'Billing Support').length,
            'Other': ticketData.filter(t => 
              !['Donor Support', 'Technical Support', 'Billing Support'].includes(t.queue)
            ).length,
          },
        };
        setTicketStats(stats);
      } else {
        setError(response.message || 'Failed to fetch tickets');
      }
    } catch (error: any) {
      console.error('Failed to fetch tickets:', error);
      setError(error.message || 'Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const fetchBugs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await bugAPI.getAllBugs({
        page: 1,
        limit: 50,
        ...(filter !== 'all' && { status: filter }),
        ...(searchQuery && { search: searchQuery }),
      });
      
      if (response.success) {
        const bugData = response.data || [];
        setBugs(bugData);
        
        const stats: BugStats = {
          total: bugData.length,
          pending: bugData.filter(b => b.status === 'pending').length,
          inProgress: bugData.filter(b => b.status === 'in_progress').length,
          resolved: bugData.filter(b => b.status === 'resolved').length,
          closed: bugData.filter(b => b.status === 'closed').length,
        };
        setBugStats(stats);
      } else {
        setError(response.message || 'Failed to fetch bugs');
      }
    } catch (error: any) {
      console.error('Failed to fetch bugs:', error);
      setError(error.message || 'Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const fetchContacts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await contactAPI.getAllContacts({
        page: 1,
        limit: 50,
        ...(filter !== 'all' && { status: filter }),
        ...(searchQuery && { search: searchQuery }),
      });
      
      if (response.success) {
        const contactData = response.data || [];
        setContacts(contactData);
        
        const stats: ContactStats = {
          total: contactData.length,
          new: contactData.filter(c => c.status === 'new').length,
          read: contactData.filter(c => c.status === 'read').length,
          replied: contactData.filter(c => c.status === 'replied').length,
          archived: contactData.filter(c => c.status === 'archived').length,
        };
        setContactStats(stats);
      } else {
        setError(response.message || 'Failed to fetch contacts');
      }
    } catch (error: any) {
      console.error('Failed to fetch contacts:', error);
      setError(error.message || 'Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const fetchData = () => {
    switch (getCurrentType()) {
      case 'tickets':
        fetchTickets();
        break;
      case 'bugs':
        fetchBugs();
        break;
      case 'contacts':
        fetchContacts();
        break;
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab, filter]);

  const handleDeleteItem = async (id: string) => {
    if (!confirm(`Are you sure you want to delete this ${getCurrentType().slice(0, -1)}?`)) return;
    
    try {
      setLoading(true);
      const currentType = getCurrentType();
      
      switch (currentType) {
        case 'tickets':
          await ticketAPI.deleteTicket(id);
          break;
        case 'bugs':
          await bugAPI.deleteBug(id);
          break;
        case 'contacts':
          await contactAPI.deleteContact(id);
          break;
      }
      
      setSnackbar({ 
        open: true, 
        message: `${currentType.slice(0, -1)} deleted successfully`, 
        severity: 'success' 
      });
      
      setSelected(prev => prev.filter(itemId => itemId !== id));
      fetchData();
    } catch (error: any) {
      console.error('Failed to delete item:', error);
      setSnackbar({ 
        open: true, 
        message: error.message || 'Failed to delete item', 
        severity: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (selected.length === 0) return;
    if (!confirm(`Delete ${selected.length} selected items?`)) return;
    
    try {
      setLoading(true);
      const currentType = getCurrentType();
      let successCount = 0;
      let errorCount = 0;
      
      for (const id of selected) {
        try {
          switch (currentType) {
            case 'tickets':
              await ticketAPI.deleteTicket(id);
              break;
            case 'bugs':
              await bugAPI.deleteBug(id);
              break;
            case 'contacts':
              await contactAPI.deleteContact(id);
              break;
          }
          successCount++;
        } catch (error) {
          console.error(`Failed to delete item ${id}:`, error);
          errorCount++;
        }
      }
      
      if (errorCount > 0) {
        setSnackbar({ 
          open: true, 
          message: `${successCount} items deleted, ${errorCount} failed`, 
          severity: 'warning' 
        });
      } else {
        setSnackbar({ 
          open: true, 
          message: `${successCount} items deleted successfully`, 
          severity: 'success' 
        });
      }
      
      setSelected([]);
      fetchData();
    } catch (error) {
      console.error('Failed to delete selected items:', error);
      setSnackbar({ open: true, message: 'Failed to delete items', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleViewItem = async (id: string) => {
    try {
      setLoading(true);
      const type = getCurrentType();
      let item = null;
      
      switch (type) {
        case 'tickets':
          const ticketRes = await ticketAPI.getTicketById(id);
          if (ticketRes.success) {
            item = ticketRes.data;
          }
          break;
        case 'bugs':
          const bugRes = await bugAPI.getBugById(id);
          if (bugRes.success) {
            item = bugRes.data;
          }
          break;
        case 'contacts':
          item = contacts.find(c => c._id === id) || null;
          break;
      }
      
      if (item) {
        setSelectedItem(item);
        setDetailsModalOpen(true);
      }
    } catch (error) {
      console.error('Failed to fetch item details:', error);
      setSnackbar({ open: true, message: 'Failed to load item details', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateData = () => {
    fetchData();
  };

  const filteredItems = getCurrentItems().filter(item => {
    if (showUnreadOnly && getCurrentType() === 'contacts') {
      if ((item as ContactMessage).status !== 'new') return false;
    }
    if (filter !== 'all' && item.status !== filter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    
    if (getCurrentType() === 'tickets') {
      const ticket = item as Ticket;
      return (
        ticket.summary.toLowerCase().includes(q) ||
        ticket.description.toLowerCase().includes(q) ||
        ticket.referenceNumber.toLowerCase().includes(q)
      );
    }
    if (getCurrentType() === 'bugs') {
      const bug = item as BugReportType;
      return (
        bug.title.toLowerCase().includes(q) ||
        bug.description.toLowerCase().includes(q) ||
        bug.referenceNumber.toLowerCase().includes(q)
      );
    }
    if (getCurrentType() === 'contacts') {
      const contact = item as ContactMessage;
      return (
        contact.name.toLowerCase().includes(q) ||
        contact.email.toLowerCase().includes(q) ||
        contact.message.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, width: '100%' }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          severity={snackbar.severity} 
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold">
            Support Center
          </Typography>
          <Typography color="text.secondary">
            Manage tickets, bug reports, and contact messages
          </Typography>
        </Box>

        <IconButton 
          onClick={fetchData} 
          disabled={loading}
          sx={{ 
            bgcolor: 'primary.main', 
            color: 'white',
            '&:hover': { bgcolor: 'primary.dark' },
            width: 40,
            height: 40,
          }}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : <Refresh />}
        </IconButton>
      </Box>

      <SupportStatsCards type={getCurrentType()} stats={getCurrentStats()} />

      <Box sx={{ mt: 3 }}>
        <Paper sx={{ borderRadius: 2 }}>
          <Box
            sx={{
              p: 2,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Typography fontWeight="bold">
              {getCurrentType() === 'tickets' && 'Support Tickets'}
              {getCurrentType() === 'bugs' && 'Bug Reports'}
              {getCurrentType() === 'contacts' && 'Contact Messages'}
              {' '}({filteredItems.length})
            </Typography>

            <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
              <TextField
                size="small"
                placeholder="Search..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && fetchData()}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 200 }}
                disabled={loading}
              />

              {getCurrentType() === 'contacts' && (
                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={showUnreadOnly}
                      onChange={e => setShowUnreadOnly(e.target.checked)}
                      disabled={loading}
                    />
                  }
                  label="New Only"
                />
              )}

              <Button
                size="small"
                variant="outlined"
                startIcon={<FilterList />}
                onClick={e => setFilterAnchor(e.currentTarget)}
                disabled={loading}
              >
                Filter
              </Button>

              {selected.length > 0 && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<MoreVert />}
                  onClick={e => setBulkAnchor(e.currentTarget)}
                  disabled={loading}
                  color="error"
                >
                  Delete ({selected.length})
                </Button>
              )}
            </Stack>
          </Box>

          <Tabs 
            value={activeTab} 
            onChange={(_, v) => {
              setActiveTab(v);
              setSelected([]);
              setSearchQuery('');
              setFilter('all');
              setShowUnreadOnly(false);
            }}
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SupportAgent fontSize="small" />
                  Tickets
                  {ticketStats.open > 0 && (
                    <Chip
                      label={ticketStats.open}
                      size="small"
                      color="warning"
                      sx={{ ml: 1 }}
                    />
                  )}
                </Box>
              } 
              disabled={loading}
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <BugReport fontSize="small" />
                  Bug Reports
                  {bugStats.pending > 0 && (
                    <Chip
                      label={bugStats.pending}
                      size="small"
                      color="warning"
                      sx={{ ml: 1 }}
                    />
                  )}
                </Box>
              } 
              disabled={loading}
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ContactMail fontSize="small" />
                  Contacts
                  {contactStats.new > 0 && (
                    <Chip
                      label={contactStats.new}
                      size="small"
                      color="info"
                      sx={{ ml: 1 }}
                    />
                  )}
                </Box>
              } 
              disabled={loading}
            />
          </Tabs>

          <Box sx={{ maxHeight: 500, overflow: 'auto' }}>
            <SupportList
              type={getCurrentType()}
              items={filteredItems}
              selectedIds={selected}
              onSelect={(id, c) =>
                setSelected(prev =>
                  c ? [...prev, id] : prev.filter(x => x !== id)
                )
              }
              onSelectAll={checked =>
                setSelected(checked ? filteredItems.map(n => n._id) : [])
              }
              onView={handleViewItem}
              onDelete={handleDeleteItem}
              loading={loading}
            />
          </Box>
        </Paper>
      </Box>

      <Menu
        anchorEl={filterAnchor}
        open={Boolean(filterAnchor)}
        onClose={() => setFilterAnchor(null)}
      >
        <MenuItem onClick={() => { setFilter('all'); setFilterAnchor(null); }}>
          All Status
        </MenuItem>
        <Divider />
        {getCurrentType() === 'tickets' && (
          <>
            <MenuItem onClick={() => { setFilter('open'); setFilterAnchor(null); }}>
              <ErrorIcon fontSize="small" sx={{ mr: 1, color: 'warning.main' }} />
              Open
            </MenuItem>
            <MenuItem onClick={() => { setFilter('in_progress'); setFilterAnchor(null); }}>
              <Schedule fontSize="small" sx={{ mr: 1, color: 'info.main' }} />
              In Progress
            </MenuItem>
            <MenuItem onClick={() => { setFilter('resolved'); setFilterAnchor(null); }}>
              <CheckCircle fontSize="small" sx={{ mr: 1, color: 'success.main' }} />
              Resolved
            </MenuItem>
            <MenuItem onClick={() => { setFilter('closed'); setFilterAnchor(null); }}>
              <Drafts fontSize="small" sx={{ mr: 1, color: 'action' }} />
              Closed
            </MenuItem>
          </>
        )}
        {getCurrentType() === 'bugs' && (
          <>
            <MenuItem onClick={() => { setFilter('pending'); setFilterAnchor(null); }}>
              <ErrorIcon fontSize="small" sx={{ mr: 1, color: 'warning.main' }} />
              Pending
            </MenuItem>
            <MenuItem onClick={() => { setFilter('in_progress'); setFilterAnchor(null); }}>
              <Schedule fontSize="small" sx={{ mr: 1, color: 'info.main' }} />
              In Progress
            </MenuItem>
            <MenuItem onClick={() => { setFilter('resolved'); setFilterAnchor(null); }}>
              <CheckCircle fontSize="small" sx={{ mr: 1, color: 'success.main' }} />
              Resolved
            </MenuItem>
            <MenuItem onClick={() => { setFilter('closed'); setFilterAnchor(null); }}>
              <Drafts fontSize="small" sx={{ mr: 1, color: 'action' }} />
              Closed
            </MenuItem>
          </>
        )}
        {getCurrentType() === 'contacts' && (
          <>
            <MenuItem onClick={() => { setFilter('new'); setFilterAnchor(null); }}>
              <ErrorIcon fontSize="small" sx={{ mr: 1, color: 'info.main' }} />
              New
            </MenuItem>
            <MenuItem onClick={() => { setFilter('read'); setFilterAnchor(null); }}>
              <CheckCircle fontSize="small" sx={{ mr: 1, color: 'success.main' }} />
              Read
            </MenuItem>
            <MenuItem onClick={() => { setFilter('replied'); setFilterAnchor(null); }}>
              <Drafts fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
              Replied
            </MenuItem>
            <MenuItem onClick={() => { setFilter('archived'); setFilterAnchor(null); }}>
              <Drafts fontSize="small" sx={{ mr: 1, color: 'action' }} />
              Archived
            </MenuItem>
          </>
        )}
      </Menu>

      <Menu
        anchorEl={bulkAnchor}
        open={Boolean(bulkAnchor)}
        onClose={() => setBulkAnchor(null)}
      >
        <MenuItem onClick={() => { handleDeleteSelected(); setBulkAnchor(null); }} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} /> Delete Selected
        </MenuItem>
      </Menu>

      {selectedItem && (
        <SupportDetailsModal
          open={detailsModalOpen}
          onClose={() => {
            setDetailsModalOpen(false);
            setSelectedItem(null);
          }}
          type={getCurrentType()}
          item={selectedItem}
          onUpdate={handleUpdateData}
        />
      )}
    </Box>
  );
};

export default SupportPage;