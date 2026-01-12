const Donation = require('../model/Donation');
const User = require('../model/User');
const { createOrder, verifyPayment } = require('../utils/razorpay');
const { uploadImage } = require('../utils/cloudinary');
const { sendDonationConfirmation, sendDonationUpdate } = require('../utils/emailService');

// @desc    Create Razorpay order + pending donation
// @route   POST /api/donations/create-order
// @access  Private
exports.createDonationOrder = async (req, res) => {
  try {
    const {
      amount,
      category,
      name,
      email,
      mobile,
      isAnonymous = false
    } = req.body;

    // ===============================
    // VALIDATION
    // ===============================
    if (!amount || isNaN(amount) || Number(amount) < 10) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donation amount (minimum 10)'
      });
    }

    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Donation category is required'
      });
    }

    if (!isAnonymous) {
      if (!name || !email || !mobile) {
        return res.status(400).json({
          success: false,
          message: 'Name, email and mobile are required for non-anonymous donations'
        });
      }
    }

    // ===============================
    // CREATE RAZORPAY ORDER
    // ===============================
    const receiptId = `don_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const orderResult = await createOrder(
      Number(amount),
      'INR',
      receiptId
    );

    if (!orderResult || !orderResult.order || !orderResult.order.id) {
      console.error('Razorpay order creation failed:', orderResult);

      return res.status(502).json({
        success: false,
        message: 'Payment gateway error. Please try again.'
      });
    }

    // ===============================
    // CREATE DONATION (PENDING)
    // ===============================
    const donationData = {
      user: req.user._id,
      amount: Number(amount),
      category,
      name: isAnonymous ? 'Anonymous' : name,
      email: isAnonymous ? 'anonymous@example.com' : email,
      mobile: isAnonymous ? '0000000000' : mobile,
      isAnonymous: Boolean(isAnonymous),
      razorpayOrderId: orderResult.order.id,
      status: 'pending'
    };

    // Generate preliminary trackingId for pending status
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(1000 + Math.random() * 9000);
    donationData.trackingId = `PND${year}${month}${day}${random}`;

    const donation = await Donation.create(donationData);

    // ===============================
    // RESPONSE
    // ===============================
    return res.status(201).json({
      success: true,
      message: 'Donation order created successfully',
      order: {
        id: orderResult.order.id,
        amount: orderResult.order.amount,
        currency: orderResult.order.currency
      },
      donation: {
        id: donation._id,
        trackingId: donation.trackingId,
        status: donation.status,
        amount: donation.amount,
        category: donation.category,
        createdAt: donation.createdAt
      }
    });

  } catch (error) {
    console.error('Create donation order error:', error);
    
    // Handle duplicate trackingId error
    if (error.code === 11000 && error.keyPattern && error.keyPattern.trackingId) {
      // Retry with new trackingId
      return exports.createDonationOrder(req, res);
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Verify payment
exports.verifyDonationPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, donationId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !donationId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment details'
      });
    }

    // Find donation
    const donation = await Donation.findOne({
      _id: donationId,
      razorpayOrderId: razorpay_order_id,
      user: req.user._id
    });

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Verify payment
    const isVerified = verifyPayment(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isVerified) {
      donation.status = 'failed';
      await donation.save();
      
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }

    // Update donation - trackingId will be auto-generated by pre-save hook
    donation.razorpayPaymentId = razorpay_payment_id;
    donation.razorpaySignature = razorpay_signature;
    donation.status = 'paid';
    
    await donation.save();

    // Fetch updated donation
    const updatedDonation = await Donation.findById(donation._id);

    // Send confirmation email if not anonymous
    if (!updatedDonation.isAnonymous && updatedDonation.trackingId) {
      try {
        await sendDonationConfirmation({
          name: updatedDonation.name,
          email: updatedDonation.email,
          amount: updatedDonation.amount,
          trackingId: updatedDonation.trackingId,
          category: updatedDonation.category,
          impactDetails: updatedDonation.impactDetails,
          date: updatedDonation.createdAt
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }
    }

    // Update user stats if not anonymous
    if (!updatedDonation.isAnonymous) {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: {
          totalDonations: 1,
          totalDonated: updatedDonation.amount
        }
      });
    }

    res.json({
      success: true,
      message: 'Payment verified successfully',
      donation: {
        id: updatedDonation._id,
        trackingId: updatedDonation.trackingId,
        amount: updatedDonation.amount,
        status: updatedDonation.status,
        category: updatedDonation.category,
        impactDetails: updatedDonation.impactDetails,
        createdAt: updatedDonation.createdAt
      }
    });

  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get user's donations
exports.getMyDonations = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, category } = req.query;
    const skip = (page - 1) * limit;

    let query = { user: req.user._id };
    
    if (status) query.status = status;
    if (category) query.category = category;

    const donations = await Donation.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-razorpaySignature -__v');

    const total = await Donation.countDocuments(query);

    // Get stats
    const stats = {
      totalDonations: await Donation.countDocuments({ user: req.user._id }),
      successfulDonations: await Donation.countDocuments({ 
        user: req.user._id, 
        status: { $in: ['paid', 'accepted', 'completed'] } 
      }),
      totalDonated: await Donation.aggregate([
        { $match: { user: req.user._id, status: { $in: ['paid', 'accepted', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]).then(result => result[0]?.total || 0),
      pendingDonations: await Donation.countDocuments({ 
        user: req.user._id, 
        status: 'pending' 
      })
    };

    res.json({
      success: true,
      donations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      },
      stats
    });

  } catch (error) {
    console.error('Get donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get donation by ID
exports.getDonationById = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .select('-razorpaySignature -__v');

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Check permission
    if (donation.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    res.json({
      success: true,
      donation
    });

  } catch (error) {
    console.error('Get donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Update donation status (Admin only)
exports.updateDonationStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    const oldStatus = donation.status;
    donation.status = status;
    if (notes) donation.notes = notes;
    
    await donation.save();

    // Send email update if status changed and has trackingId
    if (oldStatus !== status && donation.trackingId && !donation.isAnonymous) {
      try {
        await sendDonationUpdate({
          email: donation.email,
          name: donation.name,
          trackingId: donation.trackingId,
          oldStatus,
          newStatus: status,
          notes
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Donation status updated',
      donation: {
        id: donation._id,
        trackingId: donation.trackingId,
        status: donation.status,
        updatedAt: donation.updatedAt
      }
    });

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Assign beneficiary (Admin only)
exports.assignBeneficiary = async (req, res) => {
  try {
    const { name, location, age, details } = req.body;

    if (!name || !location) {
      return res.status(400).json({
        success: false,
        message: 'Name and location are required'
      });
    }

    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Update beneficiary
    donation.beneficiary = {
      name,
      location,
      age: age || null,
      details: details || '',
      assignedDate: new Date()
    };

    // Update status if still paid
    if (donation.status === 'paid') {
      donation.status = 'accepted';
    }

    await donation.save();

    // Send notification if has trackingId
    if (donation.trackingId && !donation.isAnonymous) {
      try {
        await sendDonationUpdate({
          email: donation.email,
          name: donation.name,
          trackingId: donation.trackingId,
          message: 'Your donation has been assigned to a beneficiary',
          beneficiary: donation.beneficiary
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Beneficiary assigned',
      donation: {
        id: donation._id,
        trackingId: donation.trackingId,
        beneficiary: donation.beneficiary,
        status: donation.status
      }
    });

  } catch (error) {
    console.error('Assign beneficiary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
// @desc    Upload donation images (Admin only)
// @route   POST /api/donations/:id/images
// @access  Private/Admin
exports.uploadDonationImages = async (req, res) => {
  try {
    // Check if files were uploaded using multer
    if (!req.files || Object.keys(req.files).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No images uploaded'
      });
    }

    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    const { caption } = req.body;
    const files = req.files; // This will be available from multer middleware

    // Convert to array if single file
    const imagesArray = Array.isArray(files.images) ? files.images : [files.images];
    
    if (imagesArray.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No images found in upload'
      });
    }

    // Upload each image to Cloudinary
    for (const file of imagesArray) {
      try {
        // Make sure we have a valid file path
        if (!file || !file.tempFilePath) {
          console.error('File missing tempFilePath:', file);
          continue;
        }

        const result = await uploadImage(file.tempFilePath, 'donations');
        
        if (result.success) {
          donation.images.push({
            url: result.url,
            caption: caption || 'Donation delivery',
            uploadedAt: new Date(),
            uploadedBy: req.user._id
          });
        } else {
          console.error('Cloudinary upload failed:', result.message);
        }
      } catch (uploadError) {
        console.error('Upload error for single file:', uploadError);
      }
    }

    // Update status if images uploaded successfully
    if (donation.images.length > 0 && donation.status === 'accepted') {
      donation.status = 'completed';
      donation.completedAt = new Date();
    }

    await donation.save();

    // Send notification if has trackingId
    if (donation.trackingId && !donation.isAnonymous) {
      try {
        await sendDonationUpdate({
          email: donation.email,
          name: donation.name,
          trackingId: donation.trackingId,
          message: 'Images have been uploaded for your donation',
          imageCount: donation.images.length,
          donationId: donation._id
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }
    }

    res.json({
      success: true,
      message: `Successfully uploaded ${donation.images.length} image(s)`,
      data: {
        images: donation.images,
        status: donation.status,
        imageCount: donation.images.length
      }
    });

  } catch (error) {
    console.error('Upload images error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during image upload',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Track donation (Public)
exports.trackDonation = async (req, res) => {
  try {
    const { trackingId } = req.params;

    const donation = await Donation.findOne({ 
      $or: [
        { trackingId },
        { _id: trackingId }
      ]
    })
    .select('-razorpaySignature -razorpayPaymentId -__v');

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Don't show sensitive info for anonymous donations
    if (donation.isAnonymous) {
      return res.json({
        success: true,
        donation: {
          trackingId: donation.trackingId,
          amount: donation.amount,
          category: donation.category,
          status: donation.status,
          createdAt: donation.createdAt,
          impactDetails: donation.impactDetails,
          isAnonymous: true
        }
      });
    }

    res.json({
      success: true,
      donation
    });

  } catch (error) {
    console.error('Track donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get all donations (Admin only)
exports.getAllDonations = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      category, 
      startDate, 
      endDate,
      search 
    } = req.query;
    
    const skip = (page - 1) * limit;

    let query = {};
    
    if (status) query.status = status;
    if (category) query.category = category;
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    if (search) {
      query.$or = [
        { trackingId: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'beneficiary.name': { $regex: search, $options: 'i' } }
      ];
    }

    const donations = await Donation.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-razorpaySignature -__v');

    const total = await Donation.countDocuments(query);

    res.json({
      success: true,
      donations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get all donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Dashboard stats (Admin)
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    // Today's stats
    const todayStats = await Donation.aggregate([
      { $match: { createdAt: { $gte: today } } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } }
    ]);

    // Yesterday's stats
    const yesterdayStats = await Donation.aggregate([
      { $match: { createdAt: { $gte: yesterday, $lt: today } } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } }
    ]);

    // This month stats
    const thisMonthStats = await Donation.aggregate([
      { $match: { createdAt: { $gte: thisMonth } } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } }
    ]);

    // Last month stats
    const lastMonthStats = await Donation.aggregate([
      { $match: { createdAt: { $gte: lastMonth, $lt: thisMonth } } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } }
    ]);

    // Total stats
    const totalStats = await Donation.aggregate([
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } }
    ]);

    // Status counts
    const statusCounts = await Donation.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      stats: {
        today: {
          count: todayStats[0]?.count || 0,
          amount: todayStats[0]?.amount || 0
        },
        yesterday: {
          count: yesterdayStats[0]?.count || 0,
          amount: yesterdayStats[0]?.amount || 0
        },
        thisMonth: {
          count: thisMonthStats[0]?.count || 0,
          amount: thisMonthStats[0]?.amount || 0
        },
        lastMonth: {
          count: lastMonthStats[0]?.count || 0,
          amount: lastMonthStats[0]?.amount || 0
        },
        total: {
          count: totalStats[0]?.count || 0,
          amount: totalStats[0]?.amount || 0
        },
        statusCounts: statusCounts.reduce((acc, curr) => {
          acc[curr._id] = curr.count;
          return acc;
        }, {})
      }
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Generate receipt (Admin)
exports.generateTaxReceipt = async (req, res) => {
  try {
    const { certificateNo } = req.body;

    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    if (!donation.trackingId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot generate receipt for donation without tracking ID'
      });
    }

    const receiptUrl = `${process.env.NEXTJS}/profile`;

    donation.receiptUrl = receiptUrl;
    donation.taxCertificateNo = certificateNo || `80G-${Date.now()}-${donation.trackingId}`;
    donation.isTaxReceiptGenerated = true;
    
    await donation.save();

    // Send receipt email
    if (!donation.isAnonymous) {
      try {
        await sendDonationUpdate({
          email: donation.email,
          name: donation.name,
          trackingId: donation.trackingId,
          message: 'Your tax receipt is ready',
          receiptUrl,
          certificateNo: donation.taxCertificateNo
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Tax receipt generated',
      receipt: {
        url: receiptUrl,
        certificateNo: donation.taxCertificateNo
      }
    });

  } catch (error) {
    console.error('Generate receipt error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Admin: Update tracking info
exports.updateTrackingInfo = async (req, res) => {
  try {
    const { trackingId, notes, status } = req.body;

    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Update trackingId if provided and different
    if (trackingId && trackingId !== donation.trackingId) {
      // Check if new trackingId already exists
      const existingDonation = await Donation.findOne({ trackingId });
      if (existingDonation && existingDonation._id.toString() !== donation._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Tracking ID already exists'
        });
      }
      donation.trackingId = trackingId;
    }

    if (notes) donation.notes = notes;
    if (status) donation.status = status;

    await donation.save();

    // Send update email if not anonymous
    if (!donation.isAnonymous && donation.trackingId) {
      try {
        await sendDonationUpdate({
          email: donation.email,
          name: donation.name,
          trackingId: donation.trackingId,
          message: 'Your donation tracking information has been updated',
          status: donation.status,
          notes: donation.notes
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Tracking information updated',
      donation: {
        id: donation._id,
        trackingId: donation.trackingId,
        status: donation.status,
        notes: donation.notes,
        updatedAt: donation.updatedAt
      }
    });

  } catch (error) {
    console.error('Update tracking info error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
// In your donationController.js
exports.exportDonations = async (req, res) => {
  try {
    const { status, category, startDate, endDate, search } = req.query;

    let query = {};
    
    if (status) query.status = status;
    if (category) query.category = category;
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    if (search) {
      query.$or = [
        { trackingId: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const donations = await Donation.find(query)
      .select('-razorpaySignature -__v -updatedAt')
      .sort({ createdAt: -1 });

    // Convert to CSV
    const csvData = donations.map(donation => ({
      'Tracking ID': donation.trackingId,
      'Donor Name': donation.name,
      'Donor Email': donation.email,
      'Mobile': donation.mobile,
      'Amount': donation.amount,
      'Currency': 'INR',
      'Category': donation.category,
      'Status': donation.status,
      'Payment Date': donation.createdAt.toISOString().split('T')[0],
      'Is Anonymous': donation.isAnonymous ? 'Yes' : 'No',
      'Beneficiary Name': donation.beneficiary?.name || '',
      'Beneficiary Location': donation.beneficiary?.location || '',
      'Tax Receipt': donation.isTaxReceiptGenerated ? 'Yes' : 'No',
      'Certificate No': donation.taxCertificateNo || '',
      'Notes': donation.notes || ''
    }));

    // Create CSV string
    const csvString = [
      Object.keys(csvData[0] || {}).join(','),
      ...csvData.map(row => Object.values(row).map(value => `"${value}"`).join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=donations-${Date.now()}.csv`);
    res.send(csvString);

  } catch (error) {
    console.error('Export donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
// @desc    Send email to donor - ADMIN ONLY
// @route   POST /api/donations/:id/send-email
// @access  Private/Admin
exports.sendDonorEmail = async (req, res) => {
  try {
    const { subject, message } = req.body;
    const donationId = req.params.id;

    // Validation
    if (!subject || !subject.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Email subject is required'
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Email message is required'
      });
    }

    // Find donation
    const donation = await Donation.findById(donationId);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // Check if donation has donor email
    if (!donation.email || donation.isAnonymous) {
      return res.status(400).json({
        success: false,
        message: 'Cannot send email to anonymous donor or donor without email'
      });
    }

    // Prepare email data
    const emailData = {
      to: donation.email,
      subject: subject.trim(),
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 5px 5px; border: 1px solid #e5e7eb; }
            .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; }
            .donation-info { background-color: white; padding: 15px; border-radius: 5px; border: 1px solid #e5e7eb; margin: 15px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>${process.env.APP_NAME || 'Donation Platform'} - Admin Message</h2>
            </div>
            <div class="content">
              <p>Dear ${donation.name},</p>
              
              ${message.split('\n').map(paragraph => `<p>${paragraph}</p>`).join('')}
              
              <div class="donation-info">
                <h4>Donation Reference</h4>
                <p><strong>Tracking ID:</strong> ${donation.trackingId || 'N/A'}</p>
                <p><strong>Amount:</strong> ₹${donation.amount}</p>
                <p><strong>Date:</strong> ${new Date(donation.createdAt).toLocaleDateString()}</p>
              </div>
              
              <p>Thank you for your generous contribution to our cause.</p>
              
              <p>Warm regards,<br>
              ${process.env.APP_NAME || 'Donation Platform'} Team</p>
            </div>
            <div class="footer">
              <p>This is an automated message from the ${process.env.APP_NAME || 'Donation Platform'} Admin Team.</p>
              <p>Please do not reply to this email. If you have any questions, please contact our support team.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Dear ${donation.name},

        ${message}

        ---
        Donation Reference:
        Tracking ID: ${donation.trackingId || 'N/A'}
        Amount: ₹${donation.amount}
        Date: ${new Date(donation.createdAt).toLocaleDateString()}
        
        Thank you for your generous contribution to our cause.

        Warm regards,
        ${process.env.APP_NAME || 'Donation Platform'} Team
        
        ---
        This is an automated message from the ${process.env.APP_NAME || 'Donation Platform'} Admin Team.
        Please do not reply to this email. If you have any questions, please contact our support team.
      `
    };

    // Send email using your email service
    try {
      await sendDonationUpdate({
        email: donation.email,
        name: donation.name,
        subject: emailData.subject,
        html: emailData.html,
        text: emailData.text
      });

      // Log the email sent
      console.log(`Email sent to ${donation.email} for donation ${donation.trackingId}`);

      res.json({
        success: true,
        message: 'Email sent successfully',
        data: {
          to: donation.email,
          subject: emailData.subject,
          donationId: donation._id,
          trackingId: donation.trackingId,
          sentAt: new Date()
        }
      });

    } catch (emailError) {
      console.error('Email sending error:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send email. Please try again later.',
        error: process.env.NODE_ENV === 'development' ? emailError.message : undefined
      });
    }

  } catch (error) {
    console.error('Send email error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};