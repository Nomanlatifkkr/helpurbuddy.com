const express = require('express');
const router = express.Router();
const ticketController = require('../controller/ticketController');
const { protect, admin } = require('../Middleware/authMiddleware');
const { 
  uploadTicketFiles,  // Cloudinary middleware
  deleteTicketFile 
} = require('../Middleware/cloudinaryTicketMiddleware');

// ==================== USER ROUTES ====================
// Submit new ticket (with Cloudinary upload)
router.post('/', protect, uploadTicketFiles, ticketController.createTicket);

// Get user's own tickets
router.get('/my-tickets', protect, ticketController.getUserTickets);

// Download attachment (redirects to Cloudinary URL)
router.get('/download/:filename', protect, ticketController.downloadAttachment);

// Get specific ticket (user can only see their own, admin can see all)
router.get('/:id', protect, ticketController.getTicketById);

// ==================== ADMIN ROUTES ====================
// Get all tickets (with pagination and search)
router.get('/', protect, admin, ticketController.getAllTickets);

// Update ticket status
router.put('/:id/status', protect, admin, ticketController.updateTicketStatus);

// Add admin comment
router.post('/:id/comments', protect, admin, ticketController.addComment);

// Delete attachment
router.delete('/:ticketId/attachments/:filename', protect, admin, ticketController.deleteAttachment);

// Delete entire ticket
router.delete('/:id', protect, admin, ticketController.deleteTicket);

module.exports = router;