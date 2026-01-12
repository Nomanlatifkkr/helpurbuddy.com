// routes/donationRoutes.js
const express = require('express');
const router = express.Router();
const donationController = require('../controller/donationController');
const { protect, admin } = require('../Middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

// Configure multer for temporary storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, '/tmp/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images are allowed.'), false);
  }
};

// Create upload middleware
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
    files: 10 // max 10 files
  },
  fileFilter: fileFilter
});

// Public route
router.get('/track/:trackingId', donationController.trackDonation);

// User routes
router.post('/create-order', protect, donationController.createDonationOrder);
router.post('/verify-payment', protect, donationController.verifyDonationPayment);
router.get('/my-donations', protect, donationController.getMyDonations);
router.get('/:id', protect, donationController.getDonationById);

// Admin routes
router.post('/:id/send-email', protect, admin, donationController.sendDonorEmail);
router.get('/export', protect, admin, donationController.exportDonations);
router.put('/:id/status', protect, admin, donationController.updateDonationStatus);
router.put('/:id/beneficiary', protect, admin, donationController.assignBeneficiary);

// Image upload route with multer middleware
router.post('/:id/images', 
  protect, 
  admin, 
  upload.array('images', 10), // Handle multiple files, max 10
  donationController.uploadDonationImages
);

router.post('/:id/generate-receipt', protect, admin, donationController.generateTaxReceipt);
router.get('/admin/all', protect, admin, donationController.getAllDonations);
router.get('/admin/stats', protect, admin, donationController.getDashboardStats);
router.put('/:id/tracking', protect, admin, donationController.updateTrackingInfo);

module.exports = router;