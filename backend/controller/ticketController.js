const Ticket = require('../model/Ticket');
const { deleteTicketFile } = require('../Middleware/cloudinaryTicketMiddleware');

// @desc    Submit a new ticket
// @route   POST /api/tickets
// @access  Private
exports.createTicket = async (req, res) => {
  try {
    console.log('📝 Creating ticket request received');
    console.log('📝 Body:', req.body);
    console.log('📝 Files:', req.files ? req.files.length : 0);
    
    const { queue, summary, description } = req.body;

    // Validation
    if (!summary || !description) {
      return res.status(400).json({
        success: false,
        message: 'Summary and description are required'
      });
    }

    if (summary.length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Summary must be at least 5 characters long'
      });
    }

    if (description.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Description must be at least 10 characters long'
      });
    }

    // Process attachments if any
    const attachments = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        attachments.push({
          publicId: file.filename, // Cloudinary public_id
          url: file.path, // Cloudinary secure_url
          originalName: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
          uploadedAt: new Date()
        });
      });
    }

    // Generate unique reference number
    const generateReference = () => {
      const timestamp = Date.now().toString().slice(-6);
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      return `TKT-${timestamp}${random}`;
    };

    let referenceNumber = generateReference();
    let attempts = 0;
    let ticket;
    
    // Try to create ticket with retry logic for duplicate reference numbers
    while (attempts < 5) {
      try {
        ticket = await Ticket.create({
          createdBy: req.user.id,
          queue: queue || 'Donor Support',
          summary: summary.trim(),
          description: description.trim(),
          attachments,
          referenceNumber: attempts > 0 ? `${referenceNumber}-${attempts}` : referenceNumber
        });
        break; // Success, exit loop
      } catch (error) {
        if (error.code === 11000 && error.keyPattern && error.keyPattern.referenceNumber) {
          // Duplicate reference, generate new one and retry
          attempts++;
          referenceNumber = generateReference();
        } else {
          // Some other error, throw it
          throw error;
        }
      }
    }

    if (!ticket) {
      // Clean up uploaded files if ticket creation failed
      if (attachments.length > 0) {
        for (const attachment of attachments) {
          await deleteTicketFile(attachment.publicId);
        }
      }
      
      return res.status(500).json({
        success: false,
        message: 'Failed to create ticket after multiple attempts'
      });
    }

    console.log('✅ Ticket created successfully:', ticket.referenceNumber);

    res.status(201).json({
      success: true,
      message: 'Ticket submitted successfully',
      data: {
        referenceNumber: ticket.referenceNumber,
        id: ticket._id,
        summary: ticket.summary,
        status: ticket.status,
        createdAt: ticket.createdAt,
        attachmentsCount: ticket.attachments.length
      }
    });
  } catch (error) {
    console.error('❌ Create ticket error:', error.message);
    
    // Clean up uploaded files if error occurred
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        await deleteTicketFile(file.filename);
      }
    }
    
    // Handle specific MongoDB errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate data error. Please try again.'
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit ticket'
    });
  }
};

// @desc    Get all tickets (admin)
// @route   GET /api/tickets
// @access  Private/Admin
exports.getAllTickets = async (req, res) => {
  try {
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    // Search filter
    const search = req.query.search || '';
    const statusFilter = req.query.status;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { summary: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { referenceNumber: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (statusFilter) {
      query.status = statusFilter;
    }
    
    const [tickets, total] = await Promise.all([
      Ticket.find(query)
        .populate('createdBy', 'name email')
        .populate('adminComments.commentedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Ticket.countDocuments(query)
    ]);
    
    const totalPages = Math.ceil(total / limit);
    
    res.json({
      success: true,
      count: tickets.length,
      total,
      page,
      totalPages,
      data: tickets
    });
  } catch (error) {
    console.error('Get all tickets error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tickets'
    });
  }
};

// @desc    Get ticket by ID
// @route   GET /api/tickets/:id
// @access  Private
exports.getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('createdBy', 'name email phone')
      .populate('adminComments.commentedBy', 'name');

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Check if user is admin or ticket creator
    if (req.user.role !== 'admin' && ticket.createdBy._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this ticket'
      });
    }

    res.json({
      success: true,
      data: ticket
    });
  } catch (error) {
    console.error('Get ticket by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ticket'
    });
  }
};

// @desc    Update ticket status (admin only)
// @route   PUT /api/tickets/:id/status
// @access  Private/Admin
exports.updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    ticket.status = status;
    ticket.updatedAt = Date.now();
    await ticket.save();

    res.json({
      success: true,
      message: 'Ticket status updated successfully',
      data: ticket
    });
  } catch (error) {
    console.error('Update ticket status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update ticket status'
    });
  }
};

// @desc    Add admin comment to ticket
// @route   POST /api/tickets/:id/comments
// @access  Private/Admin
exports.addComment = async (req, res) => {
  try {
    const { comment } = req.body;

    if (!comment || comment.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Comment is required and cannot be empty'
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    ticket.adminComments.push({
      comment: comment.trim(),
      commentedBy: req.user.id
    });

    ticket.updatedAt = Date.now();
    await ticket.save();

    // Populate the commenter's name
    await ticket.populate('adminComments.commentedBy', 'name');

    res.json({
      success: true,
      message: 'Comment added successfully',
      data: {
        comments: ticket.adminComments,
        lastComment: ticket.adminComments[ticket.adminComments.length - 1]
      }
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add comment'
    });
  }
};

// @desc    Get user's tickets
// @route   GET /api/tickets/my-tickets
// @access  Private
exports.getUserTickets = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status;
    
    let query = { createdBy: req.user.id };
    
    if (status) {
      query.status = status;
    }
    
    const [tickets, total] = await Promise.all([
      Ticket.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Ticket.countDocuments(query)
    ]);
    
    const totalPages = Math.ceil(total / limit);
    
    res.json({
      success: true,
      count: tickets.length,
      total,
      page,
      totalPages,
      data: tickets
    });
  } catch (error) {
    console.error('Get user tickets error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your tickets'
    });
  }
};

// @desc    Download attachment
// @route   GET /api/tickets/download/:filename
// @access  Private
exports.downloadAttachment = async (req, res) => {
  try {
    const { filename } = req.params;
    
    // Find ticket with this attachment using publicId
    const ticket = await Ticket.findOne({ 'attachments.publicId': filename });
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    const attachment = ticket.attachments.find(att => att.publicId === filename);
    
    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    // Set appropriate headers for download
    res.setHeader('Content-Type', attachment.mimetype);
    res.setHeader('Content-Disposition', `attachment; filename="${attachment.originalName}"`);
    
    // Redirect to Cloudinary URL (already a direct download link)
    res.redirect(attachment.url);
    
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download file'
    });
  }
};

// @desc    Delete attachment (admin only)
// @route   DELETE /api/tickets/:ticketId/attachments/:filename
// @access  Private/Admin
exports.deleteAttachment = async (req, res) => {
  try {
    const { ticketId, filename } = req.params;

    const ticket = await Ticket.findById(ticketId);
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Find the attachment
    const attachmentIndex = ticket.attachments.findIndex(
      attachment => attachment.publicId === filename
    );
    
    if (attachmentIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Attachment not found'
      });
    }

    const attachment = ticket.attachments[attachmentIndex];
    
    // Delete the file from Cloudinary
    const deleteResult = await deleteTicketFile(attachment.publicId);
    
    if (!deleteResult) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete file from storage'
      });
    }

    // Remove the attachment from the array
    ticket.attachments.splice(attachmentIndex, 1);
    ticket.updatedAt = Date.now();
    await ticket.save();

    res.json({
      success: true,
      message: 'Attachment deleted successfully',
      data: {
        attachments: ticket.attachments
      }
    });
  } catch (error) {
    console.error('Delete attachment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete attachment'
    });
  }
};

// @desc    Delete ticket (admin only)
// @route   DELETE /api/tickets/:id
// @access  Private/Admin
exports.deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    // Delete all attachment files from Cloudinary
    for (const attachment of ticket.attachments) {
      await deleteTicketFile(attachment.publicId);
    }

    // Delete the ticket from database
    await Ticket.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Ticket deleted successfully'
    });
  } catch (error) {
    console.error('Delete ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete ticket'
    });
  }
};