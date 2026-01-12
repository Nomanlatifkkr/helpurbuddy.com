const express = require('express');
const router = express.Router();

const settingsController = require('../controller/settingsController');
const { protect, admin } = require('../Middleware/authMiddleware');

// Cloudinary upload middlewares
const {
  uploadBannerMedia,
  uploadAllSettingsFiles
} = require('../Middleware/cloudinarySettingsMiddleware');

/* ===========================
   PUBLIC ROUTES
=========================== */

// Public settings for frontend
router.get('/public', settingsController.getPublicSettings);

/* ===========================
   ADMIN ROUTES
=========================== */

// Get all settings
router.get('/', protect, admin, settingsController.getSettings);

// Get specific section
router.get('/section/:section', protect, admin, settingsController.getSettingsSection);

/* ===========================
   BANNER ROUTES
=========================== */

// Update banner (image OR video OR external URL)
router.put(
  '/banner',
  protect,
  admin,
  uploadBannerMedia,
  settingsController.updateBanner
);

/* ===========================
   SOCIAL LINKS
=========================== */

router.put(
  '/social-links',
  protect,
  admin,
  settingsController.updateSocialLinks
);

/* ===========================
   SEO SETTINGS
=========================== */

router.put(
  '/seo',
  protect,
  admin,
  settingsController.updateSEOSettings
);

/* ===========================
   UPDATE ALL SETTINGS
=========================== */

router.put(
  '/all',
  protect,
  admin,
  uploadAllSettingsFiles,
  settingsController.updateAllSettings
);

/* ===========================
   RESET SETTINGS
=========================== */

router.delete(
  '/reset',
  protect,
  admin,
  settingsController.resetSettings
);

module.exports = router;