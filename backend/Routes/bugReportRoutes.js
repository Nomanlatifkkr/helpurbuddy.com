const express = require('express');
const router = express.Router();
const bugController = require('../controller/bugReportController');
const { protect, admin } = require('../Middleware/authMiddleware');
const { uploadBugFiles, handleBugUploadError } = require('../Middleware/cloudinaryBugMiddleware');

// User routes
router.post('/', protect, uploadBugFiles, handleBugUploadError, bugController.submitBug);
router.get('/user/my-bugs', protect, bugController.getUserBugs);
router.get('/download/:filename', protect, bugController.downloadAttachment);

// Admin routes
router.get('/', protect, admin, bugController.getAllBugs);
router.get('/:id', protect, bugController.getBugById);
router.put('/:id/status', protect, admin, bugController.updateBugStatus);
router.post('/:id/comments', protect, admin, bugController.addComment);
router.delete('/:id', protect, admin, bugController.deleteBug);

module.exports = router;