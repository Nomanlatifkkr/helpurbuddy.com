import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Chip,
  Stack,
  Box,
  LinearProgress,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material';
import {
  Favorite,
  FavoriteBorder,
  MoreVert,
  TrendingUp,
  Star,
  Visibility,
  Edit,
  Delete,
  ContentCopy,
  OpenInNew,
  Share,
} from '@mui/icons-material';
import type { Campaign } from '../../types/Campaign';

interface CampaignCardProps {
  campaign: Campaign;
  onFavorite: (id: string, featured: boolean) => void;
  onMenu: (action: string, campaign: Campaign) => void;
}

const CampaignCard = ({ campaign, onFavorite, onMenu }: CampaignCardProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  // Calculate progress percentage
  const progressPercentage = campaign.targetAmount 
    ? Math.min(100, Math.round((campaign.raisedAmount / campaign.targetAmount) * 100))
    : 0;

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMenuItemClick = (action: string) => {
    onMenu(action, campaign);
    handleMenuClose();
  };

  const statusColors = {
    draft: 'default',
    active: 'success',
    paused: 'warning',
    completed: 'info',
  } as const;

  return (
    <Card sx={{ 
      flex: '1 1 300px', 
      maxWidth: 350, 
      position: 'relative',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Status Badge */}
      <Box position="absolute" top={8} left={8} zIndex={1}>
        <Chip
          label={campaign.status}
          size="small"
          color={statusColors[campaign.status]}
          sx={{ textTransform: 'capitalize' }}
        />
      </Box>

      {/* Featured/Trending Badges */}
      {campaign.featured && (
        <Box position="absolute" top={8} right={8} zIndex={1}>
          <Chip
            icon={<Star />}
            label="Featured"
            size="small"
            color="primary"
          />
        </Box>
      )}

      {campaign.trending && (
        <Box position="absolute" top={campaign.featured ? 45 : 8} right={8} zIndex={1}>
          <Chip
            icon={<TrendingUp />}
            label="Trending"
            size="small"
            color="secondary"
          />
        </Box>
      )}

      {/* Campaign Image */}
      <Box position="relative">
        <CardMedia
          component="img"
          height="180"
          image={campaign.featuredImage?.url || '/placeholder.jpg'}
          alt={campaign.title}
          sx={{ objectFit: 'cover' }}
        />

        {/* Favorite Button */}
        <Tooltip title={campaign.featured ? "Unfeature" : "Feature"}>
          <IconButton
            onClick={() => onFavorite(campaign._id, campaign.featured)}
            sx={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              bgcolor: 'background.paper',
              '&:hover': { bgcolor: 'grey.100' },
            }}
            size="small"
          >
            {campaign.featured ? (
              <Favorite color="error" />
            ) : (
              <FavoriteBorder />
            )}
          </IconButton>
        </Tooltip>
      </Box>

      <CardContent sx={{ flexGrow: 1 }}>
        <Stack spacing={1.5}>
          {/* Category and Price */}
          <Box display="flex" justifyContent="space-between" alignItems="flex-start">
            <Chip
              label={campaign.category?.name || 'Uncategorized'}
              size="small"
              sx={{ 
                bgcolor: campaign.category?.color || '#666', 
                color: 'white',
                fontWeight: 'medium'
              }}
            />
            <Typography variant="h6" fontWeight="bold" noWrap>
              ₹{campaign.basePrice}
              <Typography component="span" variant="body2" color="text.secondary">
                {campaign.unit || '/Child'}
              </Typography>
            </Typography>
          </Box>

          {/* Title */}
          <Typography variant="h6" fontWeight="bold" sx={{
            display: '-webkit-box',
            WebkitLineClamp: 1,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.2,
          }}>
            {campaign.title}
          </Typography>

          {/* Subcategory */}
          <Typography variant="body2" color="text.secondary" noWrap>
            {campaign.subCategory?.name || 'No Subcategory'}
          </Typography>

          {/* Short Description */}
          <Typography variant="body2" color="text.secondary" sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: '2.8em',
          }}>
            {campaign.shortDescription}
          </Typography>

          {/* Progress Bar - Only show if targetAmount exists */}
          {campaign.targetAmount && (
            <>
              <LinearProgress
                variant="determinate"
                value={progressPercentage}
                sx={{ 
                  height: 8, 
                  borderRadius: 4, 
                  mt: 1,
                  backgroundColor: 'grey.200'
                }}
              />
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="caption">
                  ₹{campaign.raisedAmount?.toLocaleString() || 0} raised
                </Typography>
                <Typography variant="caption" fontWeight="medium">
                  {progressPercentage}%
                </Typography>
              </Box>
            </>
          )}

          {/* Stats and Menu */}
          <Box display="flex" justifyContent="space-between" alignItems="center" pt={1}>
            <Stack direction="row" spacing={1}>
              <Chip
                label={`${campaign.donorCount || 0} donors`}
                size="small"
                variant="outlined"
              />
              <Chip
                label={`${campaign.views || 0} views`}
                size="small"
                variant="outlined"
                icon={<Visibility fontSize="small" />}
              />
            </Stack>

            <IconButton 
              onClick={handleMenuClick} 
              size="small"
              sx={{ ml: 1 }}
            >
              <MoreVert />
            </IconButton>
          </Box>
        </Stack>
      </CardContent>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        
        <MenuItem onClick={() => handleMenuItemClick('edit')}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        
        <MenuItem onClick={() => handleMenuItemClick('duplicate')}>
          <ContentCopy fontSize="small" sx={{ mr: 1 }} />
          Duplicate
        </MenuItem>
        <MenuItem 
          onClick={() => handleMenuItemClick('delete')} 
          sx={{ color: 'error.main' }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
    </Card>
  );
};

export default CampaignCard;