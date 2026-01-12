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
} from '@mui/material';
import {
  Add,
  FilterList,
  Refresh,
  Delete,
  MarkEmailRead,
  MoreVert,
  Notifications,
  Email,
  Sms,
  NotificationImportant,
  Error,
  CheckCircle,
  Schedule,
  Drafts,
  Search,
  Settings,
  Send,
  Archive,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

import NotificationList from '../components/notifications/NotificationList';
import NotificationStatsCards from '../components/notifications/NotificationStatsCards';
import SendNotificationDialog from '../components/notifications/SendNotificationDialog';
import type { Notification, NotificationStats } from '../types/notification';

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<NotificationStats>({
    total: 0,
    unread: 0,
    sentToday: 0,
    failed: 0,
    byType: { email: 0, sms: 0, push: 0, inApp: 0 },
  });

  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [sendDialogOpen, setSendDialogOpen] = useState(false);

  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const [bulkAnchor, setBulkAnchor] = useState<HTMLElement | null>(null);

  const [loading, setLoading] = useState(false);

  /* ---------------- MOCK DATA ---------------- */
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const data: Notification[] = [
        {
          id: '1',
          title: 'New Donation Received',
          message: 'John Smith donated $500',
          type: 'success',
          category: 'donation',
          recipientType: 'admin',
          status: 'sent',
          priority: 'medium',
          read: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          title: 'Payment Failed',
          message: 'Donation #1234 failed',
          type: 'error',
          category: 'payment',
          recipientType: 'admin',
          status: 'failed',
          priority: 'high',
          read: true,
          createdAt: new Date().toISOString(),
        },
      ];

      setNotifications(data);
      setStats({
        total: data.length,
        unread: data.filter(n => !n.read).length,
        sentToday: data.filter(n => n.status === 'sent').length,
        failed: data.filter(n => n.status === 'failed').length,
        byType: { email: 60, sms: 20, push: 15, inApp: 5 },
      });
      setLoading(false);
    }, 400);
  }, []);

  /* ---------------- ACTIONS ---------------- */
  const handleMarkRead = (ids: string[]) => {
    setNotifications(prev =>
      prev.map(n => (ids.includes(n.id) ? { ...n, read: true } : n))
    );
    setSelected([]);
  };

  const handleDelete = (ids: string[]) => {
    setNotifications(prev => prev.filter(n => !ids.includes(n.id)));
    setSelected([]);
  };

  /* ---------------- FILTER ---------------- */
  const filtered = notifications.filter(n => {
    if (showUnreadOnly && n.read) return false;
    if (filter !== 'all' && n.status !== filter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      n.title.toLowerCase().includes(q) ||
      n.message.toLowerCase().includes(q)
    );
  });

  /* ---------------- UI ---------------- */
  return (
    <Box sx={{ p: { xs: 2, md: 3 }, width: '100%' }}>
      {/* HEADER */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          justifyContent: 'space-between',
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold">
            Notifications
          </Typography>
          <Typography color="text.secondary">
            Manage and send notifications
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setSendDialogOpen(true)}
          sx={{ borderRadius: 2 }}
        >
          Send Notification
        </Button>
      </Box>

      {/* STATS */}
      <NotificationStatsCards stats={stats} />

      {/* MAIN CONTENT */}
      <Box
        sx={{
          mt: 3,
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          gap: 3,
        }}
      >
        {/* LEFT PANEL */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Paper
            sx={{
              height: '100%',
              borderRadius: 2,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* TOOLBAR */}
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
                Notifications ({filtered.length})
              </Typography>

              <Stack direction="row" spacing={1} flexWrap="wrap">
                <TextField
                  size="small"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />

                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={showUnreadOnly}
                      onChange={e => setShowUnreadOnly(e.target.checked)}
                    />
                  }
                  label="Unread"
                />

                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<FilterList />}
                  onClick={e => setFilterAnchor(e.currentTarget)}
                >
                  Filter
                </Button>

                {selected.length > 0 && (
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<MoreVert />}
                    onClick={e => setBulkAnchor(e.currentTarget)}
                  >
                    Actions
                  </Button>
                )}

                <IconButton onClick={() => console.log('refresh')}>
                  <Refresh />
                </IconButton>
              </Stack>
            </Box>

            {/* TABS */}
            <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
              <Tab label="All" />
              <Tab label={`Unread (${stats.unread})`} />
              <Tab label={`Failed (${stats.failed})`} />
            </Tabs>

            {/* LIST */}
            <Box sx={{ flex: 1, overflow: 'auto' }}>
              <NotificationList
                notifications={filtered}
                selectedIds={selected}
                onSelect={(id, c) =>
                  setSelected(prev =>
                    c ? [...prev, id] : prev.filter(x => x !== id)
                  )
                }
                onSelectAll={checked =>
                  setSelected(checked ? filtered.map(n => n.id) : [])
                }
                loading={loading}
              />
            </Box>
          </Paper>
        </Box>

        {/* RIGHT PANEL */}
        <Box sx={{ width: { xs: '100%', lg: 360 } }}>
          <Stack spacing={3}>
            {/* TEMPLATES */}
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  mb: 2,
                }}
              >
                <Typography fontWeight="bold">
                  Templates
                </Typography>
                <Button
                  size="small"
                  startIcon={<Settings />}
                  onClick={() => navigate('/settings/notification-templates')}
                >
                  Manage
                </Button>
              </Box>

              <Stack spacing={1}>
                {[
                  { name: 'Donation Receipt', icon: <Email /> },
                  { name: 'Campaign Update', icon: <Sms /> },
                  { name: 'System Alert', icon: <Notifications /> },
                ].map((t, i) => (
                  <Box
                    key={i}
                    sx={{
                      p: 1.5,
                      borderRadius: 1,
                      border: 1,
                      borderColor: 'divider',
                      display: 'flex',
                      gap: 1.5,
                      cursor: 'pointer',
                      '&:hover': { bgcolor: 'action.hover' },
                    }}
                  >
                    {t.icon}
                    <Typography>{t.name}</Typography>
                  </Box>
                ))}
              </Stack>
            </Paper>

            {/* QUICK ACTIONS */}
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography fontWeight="bold" mb={2}>
                Quick Actions
              </Typography>

              <Stack spacing={1.5}>
                <Button
                  variant="outlined"
                  startIcon={<MarkEmailRead />}
                  onClick={() =>
                    handleMarkRead(
                      notifications.filter(n => !n.read).map(n => n.id)
                    )
                  }
                >
                  Mark All Read
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<Drafts />}
                  onClick={() => navigate('/notifications/drafts')}
                >
                  Drafts
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<Schedule />}
                  onClick={() => navigate('/notifications/scheduled')}
                >
                  Scheduled
                </Button>
              </Stack>
            </Paper>
          </Stack>
        </Box>
      </Box>

      {/* MENUS */}
      <Menu
        anchorEl={filterAnchor}
        open={Boolean(filterAnchor)}
        onClose={() => setFilterAnchor(null)}
      >
        {['all', 'sent', 'failed', 'draft'].map(f => (
          <MenuItem
            key={f}
            onClick={() => {
              setFilter(f);
              setFilterAnchor(null);
            }}
          >
            {f.toUpperCase()}
          </MenuItem>
        ))}
      </Menu>

      <Menu
        anchorEl={bulkAnchor}
        open={Boolean(bulkAnchor)}
        onClose={() => setBulkAnchor(null)}
      >
        <MenuItem onClick={() => handleMarkRead(selected)}>
          <MarkEmailRead sx={{ mr: 1 }} /> Mark Read
        </MenuItem>
        <MenuItem onClick={() => handleDelete(selected)} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* SEND DIALOG */}
      <SendNotificationDialog
        open={sendDialogOpen}
        onClose={() => setSendDialogOpen(false)}
        onSend={() => setSendDialogOpen(false)}
      />
    </Box>
  );
};

export default NotificationsPage;
