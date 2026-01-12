// components/reports/CampaignPerformanceChart.tsx
import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Box, Stack, Typography, LinearProgress } from '@mui/material';
import type { CampaignPerformance } from '../../types/reports';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface CampaignPerformanceChartProps {
  data: CampaignPerformance[];
  showDetails?: boolean;
}

const CampaignPerformanceChart: React.FC<CampaignPerformanceChartProps> = ({ data, showDetails = false }) => {
  const chartData = {
    labels: data.map(item => item.campaign),
    datasets: [
      {
        label: 'Amount Raised ($)',
        data: data.map(item => item.amount),
        backgroundColor: 'rgba(33, 150, 243, 0.8)',
        borderColor: 'rgba(33, 150, 243, 1)',
        borderWidth: 1,
        borderRadius: 4,
      },
      {
        label: 'Target ($)',
        data: data.map(item => item.target),
        backgroundColor: 'rgba(158, 158, 158, 0.3)',
        borderColor: 'rgba(158, 158, 158, 1)',
        borderWidth: 1,
        borderRadius: 4,
        type: 'bar' as const,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            label += new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
            }).format(context.parsed.y);
            return label;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Amount ($)',
        },
        ticks: {
          callback: (value: number) => `$${value.toLocaleString()}`,
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  if (showDetails) {
    return (
      <Box sx={{ height: 500 }}>
        <Bar data={chartData} options={options} />
      </Box>
    );
  }

  return (
    <Stack spacing={2}>
      {data.map((campaign, index) => (
        <Box key={index}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2" fontWeight="medium">
              {campaign.campaign}
            </Typography>
            <Typography variant="body2" fontWeight="bold">
              ${campaign.amount.toLocaleString()}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ flexGrow: 1 }}>
              <LinearProgress
                variant="determinate"
                value={campaign.progress}
                sx={{ height: 8, borderRadius: 4 }}
                color={campaign.progress >= 100 ? 'success' : campaign.progress >= 70 ? 'primary' : 'warning'}
              />
            </Box>
            <Typography variant="caption" color="text.secondary">
              {campaign.progress}%
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              {campaign.donations} donations
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Target: ${campaign.target.toLocaleString()}
            </Typography>
          </Box>
        </Box>
      ))}
    </Stack>
  );
};

export default CampaignPerformanceChart;