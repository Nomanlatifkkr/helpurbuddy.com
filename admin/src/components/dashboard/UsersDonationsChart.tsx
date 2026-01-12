// components/dashboard/UsersDonationsChart.tsx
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
} from 'recharts';
import { Typography, Box } from '@mui/material';

const UsersDonationsChart = () => {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    // Mock data
    const mockData = [
      { month: 'Jan', users: 45, donations: 45000 },
      { month: 'Feb', users: 52, donations: 52000 },
      { month: 'Mar', users: 48, donations: 48000 },
      { month: 'Apr', users: 61, donations: 61000 },
      { month: 'May', users: 55, donations: 55000 },
      { month: 'Jun', users: 72, donations: 72000 },
    ];
    setData(mockData);
  }, []);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box sx={{ bgcolor: 'white', p: 2, border: '1px solid #ccc', borderRadius: 1 }}>
          <Typography variant="body2">{`Month: ${label}`}</Typography>
          {payload.map((item: any, index: number) => (
            <Typography key={index} variant="body2" color={item.color}>
              {`${item.name}: ${item.name === 'donations' ? '₹' : ''}${item.value.toLocaleString()}${item.name === 'donations' ? '' : ' users'}`}
            </Typography>
          ))}
        </Box>
      );
    }
    return null;
  };

  return (
    <>
      <Typography variant="h6" gutterBottom>
        Users vs Donations Trend
      </Typography>
      <ResponsiveContainer width="100%" height="90%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar yAxisId="left" dataKey="users" name="Active Users" fill="#8884d8" />
          <Bar yAxisId="right" dataKey="donations" name="Donations (₹)" fill="#82ca9d" />
        </BarChart>
      </ResponsiveContainer>
    </>
  );
};

export default UsersDonationsChart;