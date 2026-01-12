import React from 'react';
import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Edit, Delete, ZoomIn } from '@mui/icons-material';
import type { GalleryItem } from '../../lib/api/galleryAPI';

interface GalleryGridProps {
  gallery: GalleryItem[];
  onView?: (item: GalleryItem) => void;
  onEdit?: (item: GalleryItem) => void;
  onDelete?: (item: GalleryItem) => void;
  showAdminControls?: boolean;
}

const GalleryGrid: React.FC<GalleryGridProps> = ({
  gallery,
  onView,
  onEdit,
  onDelete,
  showAdminControls = false,
}) => {
  return (
    <Grid container spacing={3}>
      {gallery.map((item) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={item._id}>
          <Card
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 6,
                '& .action-buttons': {
                  opacity: 1,
                },
              },
            }}
          >
            {/* Image Container */}
            <Box sx={{ position: 'relative', overflow: 'hidden' }}>
              <CardMedia
                component="img"
                height="200"
                image={item.imageUrl}
                alt={item.title}
                sx={{
                  objectFit: 'cover',
                  transition: 'transform 0.3s',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                }}
                onClick={() => onView && onView(item)}
              />
              
              {/* Gradient Overlay */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.3))',
                  opacity: 0,
                  transition: 'opacity 0.3s',
                  '&:hover': {
                    opacity: 1,
                  },
                }}
              />
              
              {/* Action Buttons - Always visible on hover */}
              <Box
                className="action-buttons"
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  display: 'flex',
                  gap: 1,
                  opacity: 0,
                  transition: 'opacity 0.3s',
                }}
              >
                {/* View Button (Always visible for all users) */}
                {onView && (
                  <Tooltip title="View">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onView(item);
                      }}
                      sx={{
                        bgcolor: 'background.paper',
                        color: 'primary.main',
                        '&:hover': {
                          bgcolor: 'primary.main',
                          color: 'white',
                        },
                      }}
                    >
                      <ZoomIn fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                
                {/* Edit Button (Admin only) */}
                {showAdminControls && onEdit && (
                  <Tooltip title="Edit">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(item);
                      }}
                      sx={{
                        bgcolor: 'background.paper',
                        color: 'info.main',
                        '&:hover': {
                          bgcolor: 'info.main',
                          color: 'white',
                        },
                      }}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                
                {/* Delete Button (Admin only) */}
                {showAdminControls && onDelete && (
                  <Tooltip title="Delete">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item);
                      }}
                      sx={{
                        bgcolor: 'background.paper',
                        color: 'error.main',
                        '&:hover': {
                          bgcolor: 'error.main',
                          color: 'white',
                        },
                      }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
              
              {/* Category Badge on Image */}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 8,
                  left: 8,
                }}
              >
                <Chip
                  label={item.category}
                  size="small"
                  sx={{
                    bgcolor: 'rgba(0, 0, 0, 0.7)',
                    color: 'white',
                    fontWeight: 500,
                    backdropFilter: 'blur(4px)',
                  }}
                />
              </Box>
            </Box>

            {/* Content */}
            <CardContent sx={{ flexGrow: 1, pt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Typography 
                  variant="h6" 
                  component="div" 
                  noWrap
                  sx={{ 
                    fontWeight: 600,
                    cursor: 'pointer',
                    '&:hover': {
                      color: 'primary.main',
                    },
                  }}
                  onClick={() => onView && onView(item)}
                >
                  {item.title}
                </Typography>
              </Box>
              
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  lineHeight: 1.5,
                  mb: 1,
                }}
              >
                {item.description}
              </Typography>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto' }}>
                <Typography variant="caption" color="text.secondary">
                  {new Date(item.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </Typography>
                
                {/* Quick Action Buttons at Bottom (Visible on Card Hover) */}
                <Box 
                  className="action-buttons"
                  sx={{ 
                    display: 'flex', 
                    gap: 0.5,
                    opacity: 0,
                    transition: 'opacity 0.3s',
                  }}
                >
                  {onView && (
                    <Tooltip title="Quick View">
                      <IconButton
                        size="small"
                        onClick={() => onView(item)}
                        sx={{ 
                          color: 'text.secondary',
                          '&:hover': { color: 'primary.main' }
                        }}
                      >
                        <ZoomIn fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  
                  {showAdminControls && onEdit && (
                    <Tooltip title="Quick Edit">
                      <IconButton
                        size="small"
                        onClick={() => onEdit && onEdit(item)}
                        sx={{ 
                          color: 'text.secondary',
                          '&:hover': { color: 'info.main' }
                        }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  
                  {showAdminControls && onDelete && (
                    <Tooltip title="Quick Delete">
                      <IconButton
                        size="small"
                        onClick={() => onDelete && onDelete(item)}
                        sx={{ 
                          color: 'text.secondary',
                          '&:hover': { color: 'error.main' }
                        }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default GalleryGrid;