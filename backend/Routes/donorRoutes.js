const express = require('express');
const router = express.Router();

const donorController = require('../controller/donorController');
const { protect, admin } = require('../Middleware/authMiddleware');

/* ================================
   ADMIN ROUTES
================================ */

// Get all donors
router.get('/', protect, admin, donorController.getAllDonors);

// Get donor by ID
router.get('/:id', protect, admin, donorController.getDonorById);

// Create donor
router.post('/', protect, admin, donorController.createDonor);

// Update donor
router.put('/:id', protect, admin, donorController.updateDonor);

// Delete donor
router.delete('/:id', protect, admin, donorController.deleteDonor);

// Update donor status
router.put('/:id/status', protect, admin, donorController.updateDonorStatus);


/* ================================
   DONOR SELF ROUTES
================================ */

// Get own profile
router.get('/profile/me', protect, donorController.getMyProfile);

// Update own profile
router.put('/profile/update', protect, donorController.updateMyProfile);

module.exports = router;
