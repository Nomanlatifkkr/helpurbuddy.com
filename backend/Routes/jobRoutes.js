const express = require('express');
const router = express.Router();
const {
  createJob,
  getAllJobs,
  getAllJobsAdmin,
  getJob,
  updateJob,
  deleteJob,
  toggleJobActive
} = require('../controller/jobController');
const { protect, admin } = require('../Middleware/authMiddleware');

// Public routes
router.get('/', getAllJobs);
router.get('/:id', getJob);

// Admin routes
router.post('/', protect, admin, createJob);
router.get('/admin/all', protect, admin, getAllJobsAdmin);
router.put('/:id', protect, admin, updateJob);
router.delete('/:id', protect, admin, deleteJob);
router.patch('/:id/toggle-active', protect, admin, toggleJobActive);

module.exports = router;