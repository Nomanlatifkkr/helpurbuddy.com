import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
} from '@mui/material';
import {
  Notifications,
  MarkEmailUnread,
  Send,
  Error as ErrorIcon,
  Email,
  Sms,
  NotificationImportant,
  Forum,
} from '@mui/icons-material';
import type { NotificationStats } from '../../types/notification';

interface Props {
  stats: NotificationStats;
}

const NotificationStatsCards: React.FC<Props> = ({ stats }) => {
  const statCards = [
    {
      title: 'Total Notifications',
      value: stats.total.toLocaleString(),
      icon: Notifications,
      color: '#2196f3',
      trend: '+12%',
      up: true,
    },
    {
      title: 'Unread',
      value: stats.unread,
      icon: MarkEmailUnread,
      color: '#ff9800',
      trend: `${Math.round((stats.unread / stats.total) * 100) || 0}%`,
      up: stats.unread > 0,
    },
    {
      title: 'Sent Today',
      value: stats.sentToday,
      icon: Send,
      color: '#4caf50',
      trend: '+8',
      up: true,
    },
    {
      title: 'Failed',
      value: stats.failed,
      icon: ErrorIcon,
      color: '#f44336',
      trend: '-2',
      up: false,
    },
  ];

  const distribution = [
    { label: 'Email', value: stats.byType.email, icon: Email, color: '#2196f3' },
    { label: 'SMS', value: stats.byType.sms, icon: Sms, color: '#4caf50' },
    { label: 'Push', value: stats.byType.push, icon: NotificationImportant, color: '#ff9800' },
    { label: 'In-App', value: stats.byType.inApp, icon: Forum, color: '#9c27b0' },
  ];

  return (
    <Box>
      {/* TOP STATS */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
          gap: 3,
        }}
      >
        {statCards.map((stat, index) => (
          <Card key={index} sx={{ borderRadius: 2 }}>
            <CardContent>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="flex-start"
                spacing={2}
              >
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {stat.title}
                  </Typography>

                  <Typography variant="h4" fontWeight="bold">
                    {stat.value}
                  </Typography>

                  <Typography
                    variant="caption"
                    sx={{
                      color: stat.up ? 'success.main' : 'error.main',
                      mt: 0.5,
                      display: 'block',
                    }}
                  >
                    {stat.up ? '↑' : '↓'} {stat.trend} from yesterday
                  </Typography>
                </Box>

                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 2,
                    bgcolor: `${stat.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <stat.icon sx={{ color: stat.color, fontSize: 26 }} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* DISTRIBUTION */}
      <Card sx={{ borderRadius: 2, mt: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" mb={3}>
            Notification Distribution
          </Typography>

          <Box
            sx={{
              display: 'flex',
              gap: 3,
              flexWrap: 'wrap',
              justifyContent: 'space-between',
            }}
          >
            {distribution.map((item, index) => (
              <Box
                key={index}
                sx={{
                  flex: {
                    xs: '1 1 100%',
                    sm: '1 1 calc(50% - 12px)',
                    md: '1 1 calc(25% - 18px)',
                  },
                  minWidth: 220,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2,
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 2,
                    bgcolor: `${item.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <item.icon sx={{ color: item.color }} />
                </Box>

                <Box>
                  <Typography fontWeight="bold">
                    {item.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.label}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default NotificationStatsCards;
