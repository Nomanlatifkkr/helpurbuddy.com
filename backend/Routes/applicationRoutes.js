const express = require('express');
const router = express.Router();
const {
  submitApplication,
  getAllApplications,
  getApplication,
  updateApplicationStatus,
  getApplicationStats,
  getResumeFile
} = require('../controller/applicationController');
const {
  uploadApplicationFiles,
  handleApplicationUploadError
} = require('../Middleware/uploadApplicationMiddleware');
const { protect, admin } = require('../Middleware/authMiddleware');

// Public routes
router.post(
  '/',
  uploadApplicationFiles,
  handleApplicationUploadError,
  submitApplication
);

// Admin routes
router.get('/', protect, admin, getAllApplications);
router.get('/stats', protect, admin, getApplicationStats);
router.get('/:id', protect, admin, getApplication);
router.put('/:id/status', protect, admin, updateApplicationStatus);
router.get('/:id/resume', protect, admin, getResumeFile);

module.exports = router;