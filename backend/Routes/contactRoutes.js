const express = require('express');
const router = express.Router();
const {
  submitContact,
  getAllContacts,
  deleteContact
} = require('../controller/contactController');

// Public route - submit contact form
router.post('/', submitContact);

// Admin routes (you can add auth middleware later)
router.get('/', getAllContacts);
router.delete('/:id', deleteContact);

module.exports = router;