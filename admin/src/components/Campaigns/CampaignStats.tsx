import { Paper, Box, Typography, Stack } from '@mui/material';

interface Stat {
  label: string;
  value: string | number;
  icon: string;
  color: string;
}

interface CampaignStatsProps {
  stats: Stat[];
}

const CampaignStats = ({ stats }: CampaignStatsProps) => {
  return (
    <Stack
      direction="row"
      flexWrap="wrap"
      gap={2}
      mb={4}
    >
      {stats.map((stat, index) => (
        <Paper 
          key={index} 
          sx={{ 
            p: 3, 
            flex: '1 1 220px',
            minWidth: { xs: '100%', sm: 'calc(50% - 16px)', md: 'calc(25% - 16px)' }
          }}
        >
          <Box display="flex" alignItems="center" gap={2}>
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: `${stat.color}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 56,
                height: 56,
              }}
            >
              <Typography variant="h4">{stat.icon}</Typography>
            </Box>
            <Box>
              <Typography variant="h5" fontWeight="bold">
                {stat.value}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {stat.label}
              </Typography>
            </Box>
          </Box>
        </Paper>
      ))}
    </Stack>
  );
};

export default CampaignStats;
