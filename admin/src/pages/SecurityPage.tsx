// pages/SecurityPage.tsx
import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  IconButton,
} from '@mui/material';
import {
  Security,
  Lock,
  VerifiedUser,
  Shield,
  SecurityUpdateGood,
  ExpandMore,
  CheckCircle,
  Error,
  Warning,
  Info,
  Refresh,
} from '@mui/icons-material';

const SecurityPage: React.FC = () => {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [ipWhitelist, setIpWhitelist] = useState('192.168.1.1, 10.0.0.1');

  const securityFeatures = [
    {
      title: 'Data Encryption',
      description: 'AES-256 encryption at rest and in transit.',
      icon: <Lock color="primary" />,
      status: 'active',
    },
    {
      title: 'Two-Factor Authentication',
      description: 'Extra verification layer for logins.',
      icon: <VerifiedUser color="success" />,
      status: twoFactorEnabled ? 'active' : 'inactive',
    },
    {
      title: 'SSL / TLS Security',
      description: 'TLS 1.3 secure communication.',
      icon: <SecurityUpdateGood color="info" />,
      status: 'active',
    },
    {
      title: 'Security Audits',
      description: 'Monthly vulnerability scans.',
      icon: <Shield color="warning" />,
      status: 'active',
    },
  ];

  const securityChecklist = [
    { label: 'Strong password policy', ok: true },
    { label: 'Session timeout enabled', ok: true },
    { label: 'IP whitelisting', ok: true },
    { label: 'Failed login monitoring', ok: true },
    { label: '3rd-party security audit', ok: false },
  ];

  const recentActivities = [
    { action: 'Successful login', time: '2 mins ago', status: 'success' },
    { action: 'Password changed', time: '1 hour ago', status: 'warning' },
    { action: 'Failed login attempt', time: '3 hours ago', status: 'error' },
  ];

  const statusIcon = (s: string) => {
    if (s === 'success') return <CheckCircle color="success" fontSize="small" />;
    if (s === 'warning') return <Warning color="warning" fontSize="small" />;
    if (s === 'error') return <Error color="error" fontSize="small" />;
    return <Info color="info" fontSize="small" />;
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* HEADER */}
      <Box mb={4}>
        <Typography variant="h4" fontWeight="bold">
          Security Settings
        </Typography>
        <Typography color="text.secondary">
          Manage authentication, access control, and compliance
        </Typography>
      </Box>

      {/* OVERVIEW */}
      <Card sx={{ borderRadius: 2, mb: 4 }}>
        <CardContent>
          <Alert severity="success" sx={{ mb: 3 }}>
            Your account security is strong and up to date.
          </Alert>

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            {securityFeatures.map((f, i) => (
              <Box
                key={i}
                sx={{
                  flex: {
                    xs: '1 1 100%',
                    sm: '1 1 calc(50% - 8px)',
                    md: '1 1 calc(25% - 12px)',
                  },
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2,
                  p: 2,
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  {f.icon}
                  <Box>
                    <Typography fontWeight="bold">{f.title}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {f.description}
                    </Typography>
                  </Box>
                  <Chip
                    label={f.status}
                    size="small"
                    color={f.status === 'active' ? 'success' : 'default'}
                    sx={{ ml: 'auto' }}
                  />
                </Stack>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* MAIN CONTENT */}
      <Box
        sx={{
          display: 'flex',
          gap: 3,
          flexWrap: 'wrap',
        }}
      >
        {/* LEFT */}
        <Box flex="1 1 65%" minWidth={320}>
          <Stack spacing={3}>
            {/* AUTH SETTINGS */}
            <Card sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" mb={2}>
                  Authentication Settings
                </Typography>

                <FormControlLabel
                  control={
                    <Switch
                      checked={twoFactorEnabled}
                      onChange={(e) => setTwoFactorEnabled(e.target.checked)}
                    />
                  }
                  label="Enable Two-Factor Authentication"
                />

                <Divider sx={{ my: 2 }} />

                <Typography fontWeight="bold" mb={1}>
                  Session Timeout
                </Typography>
                <TextField
                  select
                  value={sessionTimeout}
                  onChange={(e) => setSessionTimeout(e.target.value)}
                  SelectProps={{ native: true }}
                  size="small"
                  sx={{ maxWidth: 200 }}
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                </TextField>

                <Divider sx={{ my: 2 }} />

                <Typography fontWeight="bold" mb={1}>
                  IP Whitelist
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  value={ipWhitelist}
                  onChange={(e) => setIpWhitelist(e.target.value)}
                />
              </CardContent>
            </Card>

            {/* CHECKLIST */}
            <Card sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" mb={2}>
                  Security Checklist
                </Typography>

                <List dense>
                  {securityChecklist.map((c, i) => (
                    <ListItem key={i}>
                      <ListItemIcon>
                        {c.ok ? (
                          <CheckCircle color="success" fontSize="small" />
                        ) : (
                          <Error color="error" fontSize="small" />
                        )}
                      </ListItemIcon>
                      <ListItemText primary={c.label} />
                      <Chip
                        label={c.ok ? 'Enabled' : 'Disabled'}
                        size="small"
                        color={c.ok ? 'success' : 'error'}
                        variant="outlined"
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Stack>
        </Box>

        {/* RIGHT */}
        <Box flex="1 1 30%" minWidth={300}>
          <Stack spacing={3}>
            {/* ACTIVITY */}
            <Card sx={{ borderRadius: 2 }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" mb={2}>
                  <Typography variant="h6" fontWeight="bold">
                    Recent Activities
                  </Typography>
                  <IconButton size="small">
                    <Refresh fontSize="small" />
                  </IconButton>
                </Stack>

                <Stack spacing={2}>
                  {recentActivities.map((a, i) => (
                    <Paper
                      key={i}
                      sx={{
                        p: 2,
                        borderRadius: 1,
                        border: 1,
                        borderColor: 'divider',
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        {statusIcon(a.status)}
                        <Typography variant="body2" fontWeight="medium">
                          {a.action}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {a.time}
                      </Typography>
                    </Paper>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            {/* FAQ */}
            <Card sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" mb={2}>
                  Security FAQ
                </Typography>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    How is my data protected?
                  </AccordionSummary>
                  <AccordionDetails>
                    AES-256 encryption, TLS 1.3, and strict access control.
                  </AccordionDetails>
                </Accordion>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    How can I improve security?
                  </AccordionSummary>
                  <AccordionDetails>
                    Enable 2FA, monitor activity, and use IP whitelisting.
                  </AccordionDetails>
                </Accordion>
              </CardContent>
            </Card>
          </Stack>
        </Box>
      </Box>

      {/* DISCLAIMER */}
      <Alert severity="info" sx={{ mt: 4 }}>
        Always use strong passwords and report suspicious activity immediately.
      </Alert>
    </Container>
  );
};

export default SecurityPage;
