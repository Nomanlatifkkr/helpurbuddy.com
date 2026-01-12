import React from 'react';
import {
  Paper,
  Stack,
  TextField,
  MenuItem,
  Button,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  FormControlLabel,
  Switch,
  Box,
  Checkbox,
  ListItemText,
  OutlinedInput,
  Chip,
} from '@mui/material';
import { Search, FilterList, Clear } from '@mui/icons-material';
import type { CampaignFilters } from '../../types/Campaign';

interface Category {
  name: string;
  slug: string;
  icon?: string;
  color?: string;
}

interface SubCategory {
  name: string;
  slug: string;
}

type Props = {
  filters: CampaignFilters;
  categories: Category[];
  subCategories: SubCategory[];
  onFilterChange: (key: keyof CampaignFilters, value: any) => void;
  onClear: () => void;
  showStatusFilter?: boolean;
};

const statusOptions = [
  { value: 'all', label: 'All Status' },
  { value: 'active', label: 'Active' },
  { value: 'draft', label: 'Draft' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
];

const CampaignFilters = ({
  filters,
  categories,
  subCategories,
  onFilterChange,
  onClear,
  showStatusFilter = true,
}: Props) => {
  const hasActiveFilters = 
    filters.search || 
    filters.category !== 'all' || 
    filters.subCategory !== 'all' ||
    filters.status !== 'all' ||
    filters.featured !== undefined ||
    filters.trending !== undefined;

  return (
    <Paper sx={{ p: 3, borderRadius: 2, mb: 4 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
        {/* Search Input */}
        <Box flex={1}>
          <TextField
            fullWidth
            placeholder="Search by title, description, category..."
            value={filters.search}
            onChange={e => onFilterChange('search', e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            size="small"
          />
        </Box>

        {/* Category Filter */}
        <Box flex={1}>
          <FormControl fullWidth size="small">
            <InputLabel>Category</InputLabel>
            <Select
              value={filters.category}
              label="Category"
              onChange={e => onFilterChange('category', e.target.value)}
              renderValue={(selected) => {
                if (selected === 'all') return 'All Categories';
                const category = categories.find(c => c.slug === selected);
                return category?.name || selected;
              }}
            >
              <MenuItem value="all">All Categories</MenuItem>
              {categories.map(cat => (
                <MenuItem key={cat.slug} value={cat.slug}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    {cat.icon && <span>{cat.icon}</span>}
                    <span>{cat.name}</span>
                  </Stack>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* Subcategory Filter */}
        <Box flex={1}>
          <FormControl fullWidth size="small">
            <InputLabel>Subcategory</InputLabel>
            <Select
              value={filters.subCategory}
              label="Subcategory"
              onChange={e => onFilterChange('subCategory', e.target.value)}
              renderValue={(selected) => {
                if (selected === 'all') return 'All Subcategories';
                const subCategory = subCategories.find(sc => sc.slug === selected);
                return subCategory?.name || selected;
              }}
              disabled={subCategories.length === 0}
            >
              <MenuItem value="all">All Subcategories</MenuItem>
              {subCategories.map(sc => (
                <MenuItem key={sc.slug} value={sc.slug}>
                  {sc.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* Status Filter - Only show for admin */}
        {showStatusFilter && (
          <Box flex={1}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={filters.status}
                label="Status"
                onChange={e => onFilterChange('status', e.target.value)}
                renderValue={(selected) => {
                  if (selected === 'all') return 'All Status';
                  const status = statusOptions.find(s => s.value === selected);
                  return status?.label || selected;
                }}
              >
                {statusOptions.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        )}

        {/* Toggle Filters */}
        <Stack direction="row" spacing={2} alignItems="center">
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={filters.featured === true}
                onChange={e => onFilterChange('featured', e.target.checked ? true : undefined)}
                color="primary"
              />
            }
            label="Featured"
          />
          
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={filters.trending === true}
                onChange={e => onFilterChange('trending', e.target.checked ? true : undefined)}
                color="secondary"
              />
            }
            label="Trending"
          />
        </Stack>

        {/* Clear Button */}
        <Button
          variant="outlined"
          startIcon={<Clear />}
          onClick={onClear}
          sx={{ 
            minWidth: 100,
            borderColor: hasActiveFilters ? 'primary.main' : 'grey.400',
            color: hasActiveFilters ? 'primary.main' : 'grey.600',
          }}
          size="small"
          disabled={!hasActiveFilters}
        >
          Clear
        </Button>
      </Stack>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <Box mt={2}>
          <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
            {filters.search && (
              <Chip 
                label={`Search: ${filters.search}`} 
                size="small" 
                onDelete={() => onFilterChange('search', '')}
              />
            )}
            {filters.category !== 'all' && (
              <Chip 
                label={`Category: ${categories.find(c => c.slug === filters.category)?.name || filters.category}`} 
                size="small" 
                onDelete={() => onFilterChange('category', 'all')}
              />
            )}
            {filters.subCategory !== 'all' && (
              <Chip 
                label={`Subcategory: ${subCategories.find(sc => sc.slug === filters.subCategory)?.name || filters.subCategory}`} 
                size="small" 
                onDelete={() => onFilterChange('subCategory', 'all')}
              />
            )}
            {filters.status !== 'all' && showStatusFilter && (
              <Chip 
                label={`Status: ${statusOptions.find(s => s.value === filters.status)?.label || filters.status}`} 
                size="small" 
                onDelete={() => onFilterChange('status', 'all')}
              />
            )}
            {filters.featured === true && (
              <Chip 
                label="Featured" 
                size="small" 
                onDelete={() => onFilterChange('featured', undefined)}
                color="primary"
              />
            )}
            {filters.trending === true && (
              <Chip 
                label="Trending" 
                size="small" 
                onDelete={() => onFilterChange('trending', undefined)}
                color="secondary"
              />
            )}
          </Stack>
        </Box>
      )}
    </Paper>
  );
};

export default CampaignFilters;