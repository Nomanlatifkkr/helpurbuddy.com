const express = require('express');
const router = express.Router();
const CampaignDonationController = require('../controller/CampaignDonationController');
const { protect, admin } = require('../Middleware/authMiddleware');
const { handleCampaignFileUpload } = require('../Middleware/campaignUploadMiddleware');

// Public routes
router.get('/track/:trackingId', CampaignDonationController.trackCampaignDonation);

// User routes (protected)
router.post('/create-order', protect, CampaignDonationController.createCampaignDonationOrder);
router.post('/verify-payment', protect, CampaignDonationController.verifyCampaignDonationPayment);
router.get('/my-donations', protect, CampaignDonationController.getMyCampaignDonations);
router.get('/my-uploads-required', protect, CampaignDonationController.getUserUploadRequiredDonations);
router.get('/:id', protect, CampaignDonationController.getCampaignDonationById);

// User media upload route
router.post(
  '/:id/upload-user-media',
  protect,
  handleCampaignFileUpload(), // No parameters needed
  CampaignDonationController.uploadUserMedia
);

// Admin routes
router.get('/admin/all', protect, admin, CampaignDonationController.getAllCampaignDonations);
router.get('/admin/analytics', protect, admin, CampaignDonationController.getCampaignDonationAnalytics);
router.put('/:id/status', protect, admin, CampaignDonationController.updateCampaignDonationStatus);
router.put('/:id/assign-beneficiary', protect, admin, CampaignDonationController.assignBeneficiary);
router.put('/:id/assignment', protect, admin, CampaignDonationController.updateDonationAssignment);

// Admin media upload routes
router.post(
  '/:id/upload-admin-media',
  protect,
  admin,
  handleCampaignFileUpload(), // No parameters needed
  CampaignDonationController.uploadAdminMedia
);

router.delete('/:donationId/media/:mediaId', protect, admin, CampaignDonationController.deleteCampaignDonationMedia);

module.exports = router;