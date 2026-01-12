const Bug = require('../model/BugReport');

// Helper function to delete file from Cloudinary
const deleteBugFile = async (publicId) => {
  try {
    const cloudinary = require('../config/cloudinary');
    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === 'ok';
  } catch (error) {
    console.error('Error deleting file from Cloudinary:', error.message);
    return false;
  }
};

// ---------------------------------------------
// Submit a new bug report
// POST /api/bug
// ---------------------------------------------
exports.submitBug = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title and description are required'
      });
    }

    const attachments = [];

    if (req.files?.length) {
      for (const file of req.files) {
        attachments.push({
          publicId: file.filename, // Cloudinary public_id
          url: file.path, // Cloudinary secure_url
          originalName: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
          uploadedBy: req.user._id
        });
      }
    }

    const bug = await Bug.create({
      reportedBy: req.user._id,
      title,
      description,
      attachments
    });

    res.status(201).json({
      success: true,
      message: 'Bug report submitted successfully',
      data: {
        id: bug._id,
        referenceNumber: bug.referenceNumber,
        title: bug.title,
        status: bug.status,
        createdAt: bug.createdAt
      }
    });
  } catch (error) {
    console.error('Submit bug error:', error);
    
    // Clean up uploaded files if error occurred
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        await deleteBugFile(file.filename);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to submit bug report'
    });
  }
};

// ---------------------------------------------
// Get all bugs (Admin)
// GET /api/bug
// ---------------------------------------------
exports.getAllBugs = async (req, res) => {
  try {
    const bugs = await Bug.find()
      .populate('reportedBy', 'name email phone')
      .populate('adminComments.commentedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bugs.length,
      data: bugs
    });
  } catch (error) {
    console.error('Get all bugs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bugs'
    });
  }
};

// ---------------------------------------------
// Get bug by ID
// GET /api/bug/:id
// ---------------------------------------------
exports.getBugById = async (req, res) => {
  try {
    const bug = await Bug.findById(req.params.id)
      .populate('reportedBy', 'name email phone')
      .populate('adminComments.commentedBy', 'name');

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found'
      });
    }

    if (
      req.user.role !== 'admin' &&
      bug.reportedBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this bug'
      });
    }

    res.json({
      success: true,
      data: bug
    });
  } catch (error) {
    console.error('Get bug by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bug'
    });
  }
};

// ---------------------------------------------
// Update bug status (Admin)
// PUT /api/bug/:id/status
// ---------------------------------------------
exports.updateBugStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['pending', 'in_progress', 'resolved', 'closed'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const bug = await Bug.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found'
      });
    }

    res.json({
      success: true,
      message: 'Bug status updated successfully',
      data: bug
    });
  } catch (error) {
    console.error('Update bug status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update bug status'
    });
  }
};

// ---------------------------------------------
// Add admin comment
// POST /api/bug/:id/comments
// ---------------------------------------------
exports.addComment = async (req, res) => {
  try {
    const { comment } = req.body;

    if (!comment) {
      return res.status(400).json({
        success: false,
        message: 'Comment is required'
      });
    }

    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found'
      });
    }

    bug.adminComments.push({
      comment,
      commentedBy: req.user._id
    });

    await bug.save();
    await bug.populate('adminComments.commentedBy', 'name');

    res.json({
      success: true,
      message: 'Comment added successfully',
      data: bug
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add comment'
    });
  }
};

// ---------------------------------------------
// Get logged-in user's bugs
// GET /api/bug/user/my-bugs
// ---------------------------------------------
exports.getUserBugs = async (req, res) => {
  try {
    const bugs = await Bug.find({ reportedBy: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bugs.length,
      data: bugs
    });
  } catch (error) {
    console.error('Get user bugs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your bugs'
    });
  }
};

// ---------------------------------------------
// Download attachment
// GET /api/bug/download/:filename
// ---------------------------------------------
exports.downloadAttachment = async (req, res) => {
  try {
    const { filename } = req.params;
    
    // Find bug with this attachment using publicId
    const bug = await Bug.findOne({ 'attachments.publicId': filename });
    
    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    const attachment = bug.attachments.find(att => att.publicId === filename);
    
    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    // Set appropriate headers for download
    res.setHeader('Content-Type', attachment.mimetype);
    res.setHeader('Content-Disposition', `attachment; filename="${attachment.originalName}"`);
    
    // Redirect to Cloudinary URL
    res.redirect(attachment.url);
    
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download file'
    });
  }
};

// ---------------------------------------------
// Delete bug (Admin only)
// DELETE /api/bug/:id
// ---------------------------------------------
exports.deleteBug = async (req, res) => {
  try {
    const bug = await Bug.findById(req.params.id);
    
    if (!bug) {
      return res.status(404).json({
        success: false,
        message: 'Bug not found'
      });
    }

    // Delete all attachment files from Cloudinary
    for (const attachment of bug.attachments) {
      await deleteBugFile(attachment.publicId);
    }

    // Delete the bug from database
    await Bug.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Bug report deleted successfully'
    });
  } catch (error) {
    console.error('Delete bug error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete bug report'
    });
  }
};