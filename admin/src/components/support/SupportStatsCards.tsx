import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
} from '@mui/material';
import {
  SupportAgent,
  BugReport,
  ContactMail,
  Error as ErrorIcon,
  CheckCircle,
  Schedule,
  Drafts,
  TrendingUp,
  TrendingDown,
} from '@mui/icons-material';

import type {
  TicketStats,
  BugStats,
  ContactStats,
} from '../../types/NotifactionType';

interface Props {
  type: 'tickets' | 'bugs' | 'contacts';
  stats: TicketStats | BugStats | ContactStats;
}

interface StatCard {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
  trend: string;
  up: boolean;
}

const SupportStatsCards: React.FC<Props> = ({ type, stats }) => {
  const getTypeConfig = (): {
    title: string;
    color: string;
    statCards: StatCard[];
  } => {
    switch (type) {
      case 'tickets': {
        const s = stats as TicketStats;

        return {
          title: 'Support Tickets',
          color: '#2196f3',
          statCards: [
            {
              title: 'Total Tickets',
              value: s.total ?? 0,
              icon: SupportAgent,
              color: '#2196f3',
              trend: '+12%',
              up: true,
            },
            {
              title: 'Open',
              value: s.open ?? 0,
              icon: ErrorIcon,
              color: '#ff9800',
              trend: '+3',
              up: false,
            },
            {
              title: 'In Progress',
              value: s.inProgress ?? 0,
              icon: Schedule,
              color: '#00bcd4',
              trend: '+2',
              up: false,
            },
            {
              title: 'Resolved',
              value: s.resolved ?? 0,
              icon: CheckCircle,
              color: '#4caf50',
              trend: '+5',
              up: true,
            },
            {
              title: 'Closed',
              value: s.closed ?? 0,
              icon: Drafts,
              color: '#9e9e9e',
              trend: '+1',
              up: true,
            },
          ],
        };
      }

      case 'bugs': {
        const s = stats as BugStats;

        return {
          title: 'Bug Reports',
          color: '#f44336',
          statCards: [
            {
              title: 'Total Bugs',
              value: s.total ?? 0,
              icon: BugReport,
              color: '#f44336',
              trend: '+8%',
              up: true,
            },
            {
              title: 'Pending',
              value: s.pending ?? 0,
              icon: ErrorIcon,
              color: '#ff9800',
              trend: '+2',
              up: false,
            },
            {
              title: 'In Progress',
              value: s.inProgress ?? 0,
              icon: Schedule,
              color: '#00bcd4',
              trend: '+1',
              up: false,
            },
            {
              title: 'Resolved',
              value: s.resolved ?? 0,
              icon: CheckCircle,
              color: '#4caf50',
              trend: '+3',
              up: true,
            },
            {
              title: 'Closed',
              value: s.closed ?? 0,
              icon: Drafts,
              color: '#9e9e9e',
              trend: '+2',
              up: true,
            },
          ],
        };
      }

      case 'contacts': {
        const s = stats as ContactStats;

        return {
          title: 'Contact Messages',
          color: '#9c27b0',
          statCards: [
            {
              title: 'Total Messages',
              value: s.total ?? 0,
              icon: ContactMail,
              color: '#9c27b0',
              trend: '+15%',
              up: true,
            },
            {
              title: 'New',
              value: s.new ?? 0,
              icon: ErrorIcon,
              color: '#ff9800',
              trend: '+4',
              up: false,
            },
            {
              title: 'Read',
              value: s.read ?? 0,
              icon: Schedule,
              color: '#00bcd4',
              trend: '+3',
              up: true,
            },
            {
              title: 'Replied',
              value: s.replied ?? 0,
              icon: CheckCircle,
              color: '#4caf50',
              trend: '+5',
              up: true,
            },
            {
              title: 'Archived',
              value: s.archived ?? 0,
              icon: Drafts,
              color: '#9e9e9e',
              trend: '+2',
              up: true,
            },
          ],
        };
      }

      default:
        return { title: '', color: '#2196f3', statCards: [] };
    }
  };

  const config = getTypeConfig();

  return (
    <Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(5, 1fr)',
          },
          gap: 3,
        }}
      >
        {config.statCards.map((stat, index) => (
          <Card key={index} sx={{ borderRadius: 2 }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between">
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {stat.title}
                  </Typography>

                  <Typography variant="h4" fontWeight="bold">
                    {stat.value.toLocaleString()}
                  </Typography>

                  <Typography
                    variant="caption"
                    sx={{
                      color: stat.up ? 'success.main' : 'error.main',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      mt: 0.5,
                    }}
                  >
                    {stat.up ? (
                      <TrendingUp fontSize="inherit" />
                    ) : (
                      <TrendingDown fontSize="inherit" />
                    )}
                    {stat.trend} from yesterday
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
                  }}
                >
                  <stat.icon sx={{ color: stat.color, fontSize: 26 }} />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};

export default SupportStatsCards;
