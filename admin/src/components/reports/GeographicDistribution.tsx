// components/reports/GeographicDistribution.tsx
import React from 'react';
import { Box, Typography, Stack, Chip } from '@mui/material';
import { Public, LocationOn } from '@mui/icons-material';
import type { DonationReport } from '../../types/reports';

interface GeographicDistributionProps {
  data: DonationReport[];
}

const GeographicDistribution: React.FC<GeographicDistributionProps> = ({ data }) => {
  const countryStats = data.reduce((acc, donation) => {
    acc[donation.country] = (acc[donation.country] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sortedCountries = Object.entries(countryStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const totalDonations = data.length;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Public color="primary" />
        <Typography variant="h6" fontWeight="bold">
          Top Countries
        </Typography>
      </Box>

      <Stack spacing={2}>
        {sortedCountries.map(([country, count], index) => {
          const percentage = (count / totalDonations) * 100;
          return (
            <Box key={index}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationOn fontSize="small" color="action" />
                  <Typography variant="body2" fontWeight="medium">
                    {country}
                  </Typography>
                </Box>
                <Chip label={`${count} donations`} size="small" />
              </Box>
              <Box sx={{ position: 'relative', height: 8, bgcolor: 'grey.200', borderRadius: 4, overflow: 'hidden' }}>
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    height: '100%',
                    width: `${percentage}%`,
                    bgcolor: index === 0 ? '#2196f3' : 
                            index === 1 ? '#4caf50' : 
                            index === 2 ? '#ff9800' : 
                            index === 3 ? '#9c27b0' : '#00bcd4',
                    borderRadius: 4,
                  }}
                />
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                {percentage.toFixed(1)}% of total donations
              </Typography>
            </Box>
          );
        })}
      </Stack>

      {Object.keys(countryStats).length > 5 && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
          +{Object.keys(countryStats).length - 5} more countries
        </Typography>
      )}
    </Box>
  );
};

export default GeographicDistribution;