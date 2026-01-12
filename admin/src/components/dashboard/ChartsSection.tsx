// components/dashboard/ChartsSection.tsx
import { Box, Paper, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const ChartsSection = () => {
  const [donationData, setDonationData] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading chart data
    const loadChartData = async () => {
      setLoading(true);
      
      // Mock data for charts - replace with actual API calls
      const mockDonationData = [
        { month: 'Jan', amount: 45000 },
        { month: 'Feb', amount: 52000 },
        { month: 'Mar', amount: 48000 },
        { month: 'Apr', amount: 61000 },
        { month: 'May', amount: 55000 },
        { month: 'Jun', amount: 72000 },
      ];

      const mockStatusData = [
        { name: 'Completed', value: 65, color: '#10B981' },
        { name: 'Pending', value: 20, color: '#F59E0B' },
        { name: 'Paid', value: 10, color: '#3B82F6' },
        { name: 'Failed', value: 5, color: '#EF4444' },
      ];

      // Simulate API delay
      setTimeout(() => {
        setDonationData(mockDonationData);
        setStatusData(mockStatusData);
        setLoading(false);
      }, 500);
    };

    loadChartData();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        <Paper sx={{ flex: 2, minWidth: 300, p: 3, height: 400 }}>
          <Typography>Loading donation chart...</Typography>
        </Paper>
        <Paper sx={{ flex: 1, minWidth: 280, p: 3, height: 400 }}>
          <Typography>Loading status chart...</Typography>
        </Paper>
      </Box>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box sx={{ bgcolor: 'white', p: 2, border: '1px solid #ccc', borderRadius: 1 }}>
          <Typography variant="body2">{`${label}: ₹${payload[0].value.toLocaleString()}`}</Typography>
        </Box>
      );
    }
    return null;
  };

  return (
    <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
      {/* Left Chart - Donation Trends */}
      <Paper sx={{ flex: 2, minWidth: 300, p: 3, height: 400, borderRadius: 2, boxShadow: 2 }}>
        <Typography variant="h6" gutterBottom>
          Donation Trends (Last 6 Months)
        </Typography>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={donationData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis 
              tickFormatter={(value) => `₹${(value / 1000)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="amount" name="Amount (₹)" fill="#3B82F6" />
          </BarChart>
        </ResponsiveContainer>
      </Paper>

      {/* Right Pie Chart - Status Distribution */}
      <Paper sx={{ flex: 1, minWidth: 280, p: 3, height: 400, borderRadius: 2, boxShadow: 2 }}>
        <Typography variant="h6" gutterBottom>
          Donation Status Distribution
        </Typography>
        <ResponsiveContainer width="100%" height="90%">
          <PieChart>
            <Pie
              data={statusData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {statusData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </Paper>
    </Box>
  );
};

export default ChartsSection;