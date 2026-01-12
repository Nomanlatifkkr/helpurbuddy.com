// components/reports/PaymentMethodDistribution.tsx (Simplified)
import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Box, Typography, useTheme } from '@mui/material';
import type { DonationReport } from '../../types/reports';

ChartJS.register(ArcElement, Tooltip, Legend);

interface PaymentMethodDistributionProps {
  data: DonationReport[];
}

const PaymentMethodDistribution: React.FC<PaymentMethodDistributionProps> = ({ data }) => {
  const theme = useTheme();

  // Calculate payment method distribution
  const paymentMethods = data.reduce((acc, donation) => {
    const method = donation.paymentMethod || 'Unknown';
    acc[method] = (acc[method] || 0) + donation.amount;
    return acc;
  }, {} as Record<string, number>);

  const labels = Object.keys(paymentMethods);
  const values = Object.values(paymentMethods);
  const total = values.reduce((sum, value) => sum + value, 0);

  // Generate colors based on MUI theme
  const colors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.error.main,
    theme.palette.info.main,
  ];

  const chartData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors.slice(0, labels.length),
        borderWidth: 2,
        borderColor: theme.palette.background.paper,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
        },
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed;
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: $${value.toLocaleString()} (${percentage}%)`;
          },
        },
      },
    },
  };

  // Handle empty data
  if (data.length === 0) {
    return (
      <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography color="text.secondary">No payment data available</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'relative', height: 300 }}>
      <Doughnut data={chartData} options={options} />
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
        }}
      >
        <Typography variant="h6" fontWeight="bold">
          ${total.toLocaleString()}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Total
        </Typography>
      </Box>
    </Box>
  );
};

export default PaymentMethodDistribution;