const express = require('express');
const router = express.Router();
const volunteerController = require('../controller/volunteerController');
const { protect, admin, protectOptional } = require('../Middleware/authMiddleware');

// Public routes
router.post('/apply', protectOptional, volunteerController.applyVolunteer);
router.post('/complete-application', volunteerController.completeVolunteerApplication);

// Protected routes (logged-in users)
router.get('/my-application', protect, volunteerController.getMyVolunteerApplication);
router.put('/my-application', protect, volunteerController.updateMyVolunteerApplication);

// Admin routes
router.get('/', protect, admin, volunteerController.getAllVolunteers);
router.get('/stats', protect, admin, volunteerController.getVolunteerStats);
router.get('/:id', protect, admin, volunteerController.getVolunteerById);
router.put('/:id/approve', protect, admin, volunteerController.approveVolunteer);
router.put('/:id/reject', protect, admin, volunteerController.rejectVolunteer);
router.put('/:id/cancel', protect, admin, volunteerController.cancelVolunteer);

module.exports = router;