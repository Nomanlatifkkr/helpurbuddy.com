const express = require('express');
const {
  registerUser,
  verifyRegistrationOTP,
  loginUser,
  sendOTP,
  verifyOTP,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  updateProfile,
  changePassword,
  resendOTP,
  test,
  // Admin functions
  adminLogin,
  getAllUsers,
  getUserById,
  updateUserRole,
  updateUserStatus,
  deleteUser,
  adminUpdateProfile,
  adminChangePassword
} = require('../controller/authController');
const { protect } = require('../Middleware/authMiddleware');

const router = express.Router();

// Public routes
router.get('/test', test);
router.post('/register', registerUser);
router.post('/verify-registration', verifyRegistrationOTP);
router.post('/login', loginUser);
router.post('/admin/login', adminLogin); // Admin login
router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/resend-otp', resendOTP);

// Protected routes (regular users)
router.get('/me', protect, getCurrentUser);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Admin only routes
router.get('/admin/users', protect, getAllUsers);
router.get('/admin/users/:id', protect, getUserById);
router.put('/admin/users/:id/role', protect, updateUserRole);
router.put('/admin/users/:id/status', protect, updateUserStatus);
router.delete('/admin/users/:id', protect, deleteUser);
router.put('/admin/profile', protect, adminUpdateProfile);
router.put('/admin/change-password', protect, adminChangePassword);

module.exports = router;