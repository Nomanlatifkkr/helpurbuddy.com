const express = require('express');
const router = express.Router();
const campaignController = require('../controller/campaignController');
const { protect, admin } = require('../Middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

/* ================= UPLOAD CONFIG ================= */

// Absolute upload path (Windows safe)
const uploadDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(
      null,
      `${file.fieldname}-${unique}${path.extname(file.originalname)}`
    );
  }
});

// Image validation
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

// Multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

/* ================= PUBLIC ROUTES ================= */

// Get all active campaigns
router.get('/', campaignController.getAllCampaigns);

// Search campaigns
router.get('/search', campaignController.searchCampaigns);

// Get campaigns by category
router.get('/category/:categorySlug', campaignController.getCampaignsByCategory);

// Get campaigns by subcategory
router.get(
  '/subcategory/:subCategorySlug',
  campaignController.getCampaignBySubCategory
);

// Check subcategory availability
router.get(
  '/check-subcategory/:subCategorySlug',
  campaignController.checkSubcategoryAvailability
);

// Get all subcategories
router.get('/subcategories/all', campaignController.getAllSubcategories);

/* ================= ADMIN ROUTES ================= */

// Admin – get all campaigns
router.get(
  '/admin/all',
  protect,
  admin,
  campaignController.getAllCampaignsAdmin
);

// Admin – get campaign by ID
router.get(
  '/admin/:id',
  protect,
  admin,
  campaignController.getCampaignByIdAdmin
);

/* ================= PROTECTED ROUTES ================= */

// Like / Unlike campaign
router.post('/:id/like', protect, campaignController.likeCampaign);

/* ================= ADMIN CRUD ================= */

// Create campaign
router.post(
  '/',
  protect,
  admin,
  upload.fields([
    { name: 'featuredImage', maxCount: 1 },
    { name: 'images', maxCount: 10 }
  ]),
  campaignController.createCampaign
);

// Update campaign
router.put(
  '/:id',
  protect,
  admin,
  upload.fields([
    { name: 'featuredImage', maxCount: 1 },
    { name: 'images', maxCount: 10 }
  ]),
  campaignController.updateCampaign
);

// Delete campaign
router.delete(
  '/:id',
  protect,
  admin,
  campaignController.deleteCampaign
);

/* ================= FALLBACK ================= */

// ⚠️ MUST BE LAST — get campaign by ID (public)
router.get('/:id', campaignController.getCampaignById);

module.exports = router;
