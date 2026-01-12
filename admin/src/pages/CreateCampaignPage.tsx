// pages/campaigns/CreateCampaignPage.tsx
import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  Chip,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Alert,
} from '@mui/material';
import {
  AddPhotoAlternate,
  Delete,
  AttachMoney,
  Category,
  Description,
  Title,
  Numbers,
  Add,
  Remove,
  Save,
  Cancel,
  CloudUpload,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

/* ================= TYPES ================= */
type CampaignCategory = {
  id: string;
  name: string;
  subcategories: string[];
};

/* ================= COMPONENT ================= */
const CreateCampaignPage: React.FC = () => {
  const navigate = useNavigate();

  /* -------- STATES -------- */
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [milestones, setMilestones] = useState<string[]>(['']);
  const [tags, setTags] = useState<string[]>(['Children', 'Education']);
  const [tagInput, setTagInput] = useState('');

  /* -------- CATEGORY DATA -------- */
  const categories: CampaignCategory[] = [
    {
      id: 'child_welfare',
      name: 'Child Welfare',
      subcategories: ['Food & Nutrition', 'Education', 'Healthcare'],
    },
    {
      id: 'education',
      name: 'Education',
      subcategories: ['School Fees', 'Books', 'Scholarships'],
    },
    {
      id: 'healthcare',
      name: 'Healthcare',
      subcategories: ['Medical Treatment', 'Vaccination', 'Emergency'],
    },
  ];

  const selectedCategoryData = categories.find(c => c.id === category);

  /* -------- HANDLERS -------- */
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setSelectedImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleAddMilestone = () => setMilestones([...milestones, '']);
  const handleRemoveMilestone = (i: number) =>
    setMilestones(milestones.filter((_, idx) => idx !== i));
  const handleMilestoneChange = (i: number, v: string) => {
    const copy = [...milestones];
    copy[i] = v;
    setMilestones(copy);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleSubmit = () => {
    if (!title || !description || !targetAmount || !category) return;
    alert('Campaign created successfully');
    navigate('/campaigns');
  };

  /* ================= RENDER ================= */
  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      {/* Header */}
      <Typography variant="h4" fontWeight="bold">
        Create New Campaign
      </Typography>
      <Typography color="text.secondary" mb={3}>
        Start a new donation campaign
      </Typography>

      {/* Main Layout */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={3}
        alignItems="flex-start"
      >
        {/* LEFT SIDE */}
        <Stack flex={2} spacing={3} width="100%">
          {/* Image */}
          <Paper sx={{ p: 3 }}>
            <Typography fontWeight="bold" mb={2}>
              Campaign Image
            </Typography>

            {selectedImage ? (
              <Box position="relative">
                <CardMedia
                  component="img"
                  height="200"
                  image={selectedImage}
                  sx={{ borderRadius: 2 }}
                />
                <IconButton
                  onClick={() => setSelectedImage(null)}
                  sx={{ position: 'absolute', top: 8, right: 8, bgcolor: '#fff' }}
                >
                  <Delete color="error" />
                </IconButton>
              </Box>
            ) : (
              <Box
                sx={{
                  border: '2px dashed',
                  p: 4,
                  textAlign: 'center',
                  cursor: 'pointer',
                }}
                onClick={() => document.getElementById('img')?.click()}
              >
                <CloudUpload sx={{ fontSize: 40 }} />
                <Typography>Upload Image</Typography>
              </Box>
            )}

            <input
              id="img"
              hidden
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
            />
          </Paper>

          {/* Basic Info */}
          <Paper sx={{ p: 3 }}>
            <Stack spacing={2}>
              <TextField
                label="Campaign Title *"
                value={title}
                onChange={e => setTitle(e.target.value)}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Title />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Description *"
                value={description}
                onChange={e => setDescription(e.target.value)}
                multiline
                rows={4}
                fullWidth
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <FormControl fullWidth>
                  <InputLabel>Category *</InputLabel>
                  <Select
                    value={category}
                    label="Category"
                    onChange={e => {
                      setCategory(e.target.value);
                      setSubcategory('');
                    }}
                  >
                    {categories.map(c => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl fullWidth disabled={!category}>
                  <InputLabel>Subcategory</InputLabel>
                  <Select
                    value={subcategory}
                    label="Subcategory"
                    onChange={e => setSubcategory(e.target.value)}
                  >
                    {selectedCategoryData?.subcategories.map(s => (
                      <MenuItem key={s} value={s}>
                        {s}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
            </Stack>
          </Paper>

          {/* Amount */}
          <Paper sx={{ p: 3 }}>
            <TextField
              label="Target Amount *"
              value={targetAmount}
              onChange={e => setTargetAmount(e.target.value)}
              type="number"
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">₹</InputAdornment>
                ),
              }}
            />
          </Paper>
        </Stack>

        {/* RIGHT SIDE */}
        <Stack flex={1} spacing={3} width="100%">
          {/* Tags */}
          <Paper sx={{ p: 3 }}>
            <Typography fontWeight="bold">Tags</Typography>
            <Stack direction="row" flexWrap="wrap" gap={1} my={2}>
              {tags.map(tag => (
                <Chip
                  key={tag}
                  label={tag}
                  onDelete={() =>
                    setTags(tags.filter(t => t !== tag))
                  }
                />
              ))}
            </Stack>
            <Stack direction="row" spacing={1}>
              <TextField
                size="small"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                fullWidth
              />
              <Button onClick={handleAddTag}>
                <Add />
              </Button>
            </Stack>
          </Paper>

          {/* Milestones */}
          <Paper sx={{ p: 3 }}>
            <Typography fontWeight="bold">Milestones</Typography>
            <Stack spacing={2} mt={2}>
              {milestones.map((m, i) => (
                <Stack key={i} direction="row" spacing={1}>
                  <TextField
                    size="small"
                    value={m}
                    onChange={e =>
                      handleMilestoneChange(i, e.target.value)
                    }
                    fullWidth
                  />
                  {milestones.length > 1 && (
                    <IconButton onClick={() => handleRemoveMilestone(i)}>
                      <Remove />
                    </IconButton>
                  )}
                </Stack>
              ))}
              <Button onClick={handleAddMilestone} startIcon={<Add />}>
                Add Milestone
              </Button>
            </Stack>
          </Paper>

          {/* Preview */}
          <Paper sx={{ p: 2 }}>
            <Card>
              {selectedImage && (
                <CardMedia component="img" height="120" image={selectedImage} />
              )}
              <CardContent>
                <Typography fontWeight="bold">
                  {title || 'Campaign Title'}
                </Typography>
                <Typography variant="body2">
                  ₹{targetAmount || 0}
                </Typography>
              </CardContent>
            </Card>
          </Paper>
        </Stack>
      </Stack>

      {/* Actions */}
      <Stack direction="row" justifyContent="flex-end" spacing={2} mt={4}>
        <Button variant="outlined" startIcon={<Cancel />} onClick={() => navigate('/campaigns')}>
          Cancel
        </Button>
        <Button variant="contained" startIcon={<Save />} onClick={handleSubmit}>
          Create Campaign
        </Button>
      </Stack>

      {(!title || !description || !targetAmount || !category) && (
        <Alert sx={{ mt: 3 }} severity="info">
          Please fill all required fields
        </Alert>
      )}
    </Container>
  );
};

export default CreateCampaignPage;
