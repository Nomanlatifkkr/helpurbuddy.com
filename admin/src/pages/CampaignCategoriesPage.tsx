import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Stack,
  IconButton,
  Divider,
  Chip,
  Alert,
} from '@mui/material';
import {
  Add,
  Delete,
  Category,
  Save,
} from '@mui/icons-material';

/* ================= TYPES ================= */
type CampaignCategory = {
  id: string;
  name: string;
  subcategories: string[];
};

/* ================= COMPONENT ================= */
const CampaignCategoriesPage: React.FC = () => {
  /* -------- STATES -------- */
  const [categories, setCategories] = useState<CampaignCategory[]>([
    {
      id: 'education',
      name: 'Education',
      subcategories: ['School Fees', 'Books', 'Digital Learning'],
    },
    {
      id: 'healthcare',
      name: 'Healthcare',
      subcategories: ['Medical Aid', 'Vaccination'],
    },
  ]);

  const [categoryName, setCategoryName] = useState('');
  const [subcategoryInputs, setSubcategoryInputs] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  /* -------- HANDLERS -------- */
  const handleAddCategory = () => {
    if (!categoryName.trim()) {
      setError('Category name is required');
      return;
    }

    setCategories([
      ...categories,
      {
        id: Date.now().toString(),
        name: categoryName.trim(),
        subcategories: [],
      },
    ]);

    setCategoryName('');
    setError('');
  };

  const handleDeleteCategory = (id: string) => {
    setCategories(categories.filter(c => c.id !== id));
  };

  const handleAddSubcategory = (categoryId: string) => {
    const value = subcategoryInputs[categoryId]?.trim();
    if (!value) return;

    setCategories(prev =>
      prev.map(cat =>
        cat.id === categoryId
          ? { ...cat, subcategories: [...cat.subcategories, value] }
          : cat
      )
    );

    setSubcategoryInputs({ ...subcategoryInputs, [categoryId]: '' });
  };

  const handleRemoveSubcategory = (categoryId: string, sub: string) => {
    setCategories(prev =>
      prev.map(cat =>
        cat.id === categoryId
          ? {
              ...cat,
              subcategories: cat.subcategories.filter(s => s !== sub),
            }
          : cat
      )
    );
  };

  /* ================= RENDER ================= */
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* ===== HEADER ===== */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold">
          Campaign Categories
        </Typography>
        <Typography color="text.secondary">
          Manage campaign categories and their subcategories
        </Typography>
      </Box>

      {/* ===== ADD CATEGORY ===== */}
      <Paper sx={{ p: 3, borderRadius: 2, mb: 4 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems="stretch"
        >
          <TextField
            label="New Category Name"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            fullWidth
          />

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddCategory}
            sx={{ px: 4 }}
          >
            Add Category
          </Button>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      {/* ===== CATEGORY LIST ===== */}
      <Stack spacing={3}>
        {categories.map((category) => (
          <Paper key={category.id} sx={{ p: 3, borderRadius: 2 }}>
            {/* Category Header */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2,
                mb: 2,
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <Category color="primary" />
                <Typography variant="h6" fontWeight="bold">
                  {category.name}
                </Typography>
              </Stack>

              <IconButton
                color="error"
                onClick={() => handleDeleteCategory(category.id)}
              >
                <Delete />
              </IconButton>
            </Box>

            <Divider sx={{ mb: 2 }} />

            {/* Subcategories */}
            <Stack spacing={2}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {category.subcategories.map((sub) => (
                  <Chip
                    key={sub}
                    label={sub}
                    onDelete={() =>
                      handleRemoveSubcategory(category.id, sub)
                    }
                    color="primary"
                    variant="outlined"
                  />
                ))}
              </Box>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
              >
                <TextField
                  size="small"
                  label="New Subcategory"
                  value={subcategoryInputs[category.id] || ''}
                  onChange={(e) =>
                    setSubcategoryInputs({
                      ...subcategoryInputs,
                      [category.id]: e.target.value,
                    })
                  }
                  fullWidth
                />

                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={() => handleAddSubcategory(category.id)}
                >
                  Add
                </Button>
              </Stack>
            </Stack>
          </Paper>
        ))}
      </Stack>

      {/* ===== SAVE NOTE ===== */}
      <Alert severity="info" sx={{ mt: 4 }}>
        Categories are currently stored locally. Connect this page to your API
        to save them permanently.
      </Alert>

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="contained" startIcon={<Save />}>
          Save Changes
        </Button>
      </Box>
    </Container>
  );
};

export default CampaignCategoriesPage;
