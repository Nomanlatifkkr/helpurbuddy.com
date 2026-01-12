// components/dashboard/DonationStatusPie.tsx
import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Typography } from '@mui/material';

const DonationStatusPie = () => {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    // Mock data
    const mockData = [
      { name: 'Completed', value: 65, color: '#10B981' },
      { name: 'Pending', value: 20, color: '#F59E0B' },
      { name: 'Paid', value: 10, color: '#3B82F6' },
      { name: 'Failed', value: 5, color: '#EF4444' },
    ];
    setData(mockData);
  }, []);

  return (
    <>
      <Typography variant="h6" gutterBottom>
        Donation Status Distribution
      </Typography>
      <ResponsiveContainer width="100%" height="90%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </>
  );
};

export default DonationStatusPie;