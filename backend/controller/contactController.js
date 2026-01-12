const ContactMessage = require('../model/ContactMessage');

// ---------------------------------------------
// Submit Contact Form (Public)
// POST /api/contact
// ---------------------------------------------
exports.submitContact = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      message,
      consent,
      recaptchaToken
    } = req.body;

    console.log('Received contact form data:', req.body);

    // Basic validation (removed recaptchaToken from required check)
    if (!name || !email || !phone || !address || !message) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be filled'
      });
    }

    // Create contact message (consent is optional)
    await ContactMessage.create({
      name,
      email,
      phone,
      address,
      message,
      consent: Boolean(consent),
      recaptchaToken: recaptchaToken || 'dummy-token'
    });

    res.status(201).json({
      success: true,
      message: 'Your message has been submitted successfully'
    });
  } catch (error) {
    console.error('Submit contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit your message'
    });
  }
};

// ---------------------------------------------
// Get all contact messages (Admin)
// GET /api/contact
// ---------------------------------------------
exports.getAllContacts = async (req, res) => {
  try {
    const messages = await ContactMessage.find()
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contact messages'
    });
  }
};

// ---------------------------------------------
// Delete contact message (Admin)
// DELETE /api/contact/:id
// ---------------------------------------------
exports.deleteContact = async (req, res) => {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete message'
    });
  }
};