// src/components/common/LoadingSpinner.tsx
import { Box, CircularProgress, Typography } from '@mui/material';

interface LoadingSpinnerProps {
  message?: string;
}

const LoadingSpinner = ({ message = 'Loading...' }: LoadingSpinnerProps) => {
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight="400px"
    >
      <CircularProgress size={60} thickness={4} />
      {message && (
        <Typography variant="body1" color="text.secondary" mt={3}>
          {message}
        </Typography>
      )}
    </Box>
  );
};

export default LoadingSpinner;