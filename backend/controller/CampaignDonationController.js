const CampaignDonation = require('../model/campaignDonation');
const Campaign = require('../model/Campaign');
const User = require('../model/User');
const { createOrder, verifyPayment } = require('../utils/razorpay');
const { uploadImage, uploadVideo, deleteImage, deleteVideo } = require('../utils/cloudinary');
const { sendCampaignDonationConfiarmation, sendCampaignDonationUpdate } = require('../utils/emailService');

// ===============================
// 1. CREATE CAMPAIGN DONATION ORDER
exports.createCampaignDonationOrder = async (req, res) => {
  try {
    const {
      campaignId,
      baseAmount,
      count = 1,
      parcelName,
      serviceDate,
      instagramHandle,
      selectedPackages = [],
      selectedAddons = [],
      isAnonymous = false,
      customMessage
    } = req.body;

    // ===============================
    // VALIDATION
    // ===============================
    if (!campaignId) {
      return res.status(400).json({
        success: false,
        message: 'Campaign ID is required'
      });
    }

    if (!baseAmount || isNaN(baseAmount) || Number(baseAmount) < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid base amount'
      });
    }

    // Check if campaign exists
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Get user details
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // ===============================
    // PROCESS PACKAGES
    // ===============================
    const processedPackages = [];
    if (selectedPackages && selectedPackages.length > 0) {
      for (const pkgId of selectedPackages) {
        // Find package in campaign
        const campaignPackage = campaign.packages?.find(cp => cp._id.toString() === pkgId);
        if (campaignPackage) {
          processedPackages.push({
            packageId: campaignPackage._id,
            packageName: campaignPackage.name || campaignPackage.title,
            packagePrice: campaignPackage.price || 0,
            mediaType: campaignPackage.mediaType || 'image',
            description: campaignPackage.description || '',
            quantity: 1,
            requiresUpload: campaignPackage.requiresUpload || false,
            userMediaUploaded: false
          });
        }
      }
    }

    // ===============================
    // PROCESS ADDONS
    // ===============================
    const processedAddons = [];
    if (selectedAddons && selectedAddons.length > 0) {
      for (const addonId of selectedAddons) {
        const campaignAddon = campaign.addOns?.find(ca => ca._id.toString() === addonId);
        if (campaignAddon) {
          processedAddons.push({
            addonId: campaignAddon._id,
            name: campaignAddon.name || campaignAddon.title,
            price: campaignAddon.price || 0,
            description: campaignAddon.description || ''
          });
        }
      }
    }

    // ===============================
    // CALCULATE TOTAL AMOUNT
    // ===============================
    const packageTotal = processedPackages.reduce((sum, pkg) => sum + (pkg.packagePrice * (pkg.quantity || 1)), 0);
    const addonTotal = processedAddons.reduce((sum, addon) => sum + addon.price, 0);
    const totalAmount = (baseAmount * count) + packageTotal + addonTotal;

    // ===============================
    // CREATE RAZORPAY ORDER
    // ===============================
    const receiptId = `campdon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const orderResult = await createOrder(
      totalAmount,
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
    // CREATE CAMPAIGN DONATION (PENDING)
    // ===============================
    const donationData = {
      userId: req.user._id,
      userName: isAnonymous ? 'Anonymous Donor' : user.name,
      userEmail: isAnonymous ? 'anonymous@donation.com' : user.email,
      userPhone: isAnonymous ? '' : user.phone || '',
      campaignId: campaign._id,
      campaignTitle: campaign.title,
      campaignSlug: campaign.slug,
      baseAmount: Number(baseAmount),
      count: Number(count),
      totalAmount: totalAmount,
      selectedPackages: processedPackages,
      selectedAddons: processedAddons,
      parcelName: parcelName || user.name,
      serviceDate: serviceDate ? new Date(serviceDate) : new Date(),
      instagramHandle: instagramHandle || '',
      customMessage: customMessage || '',
      razorpayOrderId: orderResult.order.id,
      paymentStatus: 'pending',
      isAnonymous: Boolean(isAnonymous),
      currentStatus: 'Donation Placed',
      // Device info
      deviceInfo: req.headers['user-agent'] || 'Unknown',
      ipAddress: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress
    };

    const donation = await CampaignDonation.create(donationData);

    // ===============================
    // RESPONSE
    // ===============================
    return res.status(201).json({
      success: true,
      message: 'Campaign donation order created successfully',
      order: {
        id: orderResult.order.id,
        amount: orderResult.order.amount,
        currency: orderResult.order.currency
      },
      donation: {
        id: donation._id,
        trackingId: donation.trackingId,
        status: donation.currentStatus,
        baseAmount: donation.baseAmount,
        count: donation.count,
        totalAmount: donation.totalAmount,
        campaignTitle: donation.campaignTitle,
        selectedPackages: donation.selectedPackages,
        mediaRequirements: donation.mediaRequirements,
        requiresUserUpload: donation.mediaRequirements.userUploadRequired,
        createdAt: donation.createdAt
      }
    });

  } catch (error) {
    console.error('Create campaign donation order error:', error);
    
    // Handle duplicate trackingId error
    if (error.code === 11000 && error.keyPattern && error.keyPattern.trackingId) {
      // Retry with new trackingId
      return exports.createCampaignDonationOrder(req, res);
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};


// ===============================
// 2. VERIFY CAMPAIGN DONATION PAYMENT
// ===============================
exports.verifyCampaignDonationPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, donationId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !donationId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment details'
      });
    }

    // Find donation
    const donation = await CampaignDonation.findOne({
      _id: donationId,
      razorpayOrderId: razorpay_order_id,
      userId: req.user._id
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
      donation.paymentStatus = 'failed';
      await donation.save();
      
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }

    // Update donation
    donation.razorpayPaymentId = razorpay_payment_id;
    donation.razorpaySignature = razorpay_signature;
    donation.paymentStatus = 'paid';
    donation.currentStatus = 'Payment Completed';
    
    // Add tracking history
    donation.trackingHistory.push({
      step: 2,
      status: 'Payment Completed',
      description: 'Payment has been successfully verified and completed',
      updatedBy: 'system'
    });

    await donation.save();

    // Update campaign stats
    await Campaign.findByIdAndUpdate(donation.campaignId, {
      $inc: {
        raisedAmount: donation.totalAmount,
        donorCount: 1
      },
      $push: {
        recentDonors: {
          name: donation.userName,
          amount: donation.totalAmount,
          donatedAt: new Date(),
          anonymous: donation.isAnonymous,
          email: donation.userEmail,
          phone: donation.userPhone
        }
      },
      lastDonationAt: new Date()
    });

    // Update user donation stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        'donationStats.totalDonated': donation.totalAmount,
        'donationStats.donationsCount': 1,
        'donationStats.successfulDonations': 1,
        'donationStats.impactScore': Math.floor(donation.totalAmount / 100),
        'donationStats.livesImpacted': Math.ceil(donation.totalAmount / 350) // Assuming ₹350 per life impacted
      }
    });

    // Send confirmation email if not anonymous
    if (!donation.isAnonymous && donation.userEmail !== 'anonymous@donation.com') {
      try {
        await sendCampaignDonationConfirmation({
          name: donation.userName,
          email: donation.userEmail,
          amount: donation.totalAmount,
          trackingId: donation.trackingId,
          campaignTitle: donation.campaignTitle,
          selectedPackages: donation.selectedPackages,
          mediaRequirements: donation.mediaRequirements,
          date: donation.createdAt
        });
        
        donation.emailSent = true;
        await donation.save();
      } catch (emailError) {
        console.error('Email error:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Payment verified successfully',
      donation: {
        id: donation._id,
        trackingId: donation.trackingId,
        amount: donation.totalAmount,
        paymentStatus: donation.paymentStatus,
        currentStatus: donation.currentStatus,
        campaignTitle: donation.campaignTitle,
        mediaRequirements: donation.mediaRequirements,
        requiresUserUpload: donation.mediaRequirements.userUploadRequired,
        createdAt: donation.createdAt,
        trackingHistory: donation.trackingHistory
      }
    });

  } catch (error) {
    console.error('Verify campaign payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};


// ===============================
// 3. UPLOAD USER MEDIA FOR DONATION
// ===============================
exports.uploadUserMedia = async (req, res) => {
  try {
    const { caption, mediaType } = req.body;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const donation = await CampaignDonation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Campaign donation not found'
      });
    }

    // Check if user owns this donation
    if (donation.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to upload media for this donation'
      });
    }

    // Check if donation requires user upload
    if (!donation.mediaRequirements.userUploadRequired && mediaType !== 'image') {
      return res.status(400).json({
        success: false,
        message: 'This donation does not require user media upload'
      });
    }

    // Check if user has already uploaded media for this type
    const hasUserUploadedType = donation.uploadedMedia.some(media => 
      media.uploadedBy && 
      media.uploadedBy.toString() === req.user._id.toString() && 
      media.type === 'image'
    );
    
    if (hasUserUploadedType) {
      return res.status(400).json({
        success: false,
        message: 'You have already uploaded an image for this donation'
      });
    }

    // Upload to Cloudinary
    let uploadResult;
    const folderPath = `campaign-donations/${donation.campaignSlug}/${donation.trackingId}/user-uploads`;
    
    const finalMediaType = mediaType || 'image';
    
    if (finalMediaType === 'video') {
      uploadResult = await uploadVideo(req.file.path, folderPath);
    } else {
      uploadResult = await uploadImage(req.file.path, folderPath);
    }

    if (!uploadResult.success) {
      return res.status(500).json({
        success: false,
        message: `Failed to upload file to Cloudinary`,
        error: uploadResult.message
      });
    }

    // Create media object
    const media = {
      type: finalMediaType,
      url: uploadResult.url,
      publicId: uploadResult.public_id,
      uploadedAt: new Date(),
      uploadedBy: req.user._id,
      uploadedByUser: true,
      caption: caption || `Image uploaded by user for package`,
      size: req.file.size,
      format: uploadResult.format || req.file.mimetype.split('/')[1]
    };

    // Check if thumbnail available for video
    if (finalMediaType === 'video' && uploadResult.thumbnail_url) {
      media.thumbnailUrl = uploadResult.thumbnail_url;
    }

    // Add to uploaded media
    donation.uploadedMedia.push(media);
    
    // Mark user media as uploaded in the package if it's a package media
    donation.selectedPackages.forEach(pkg => {
      if (pkg.requiresUpload && (pkg.mediaType === finalMediaType || pkg.mediaType === 'both' || pkg.mediaType === 'image')) {
        pkg.userMediaUploaded = true;
      }
    });

    // Add to tracking history
    donation.trackingHistory.push({
      step: donation.trackingHistory.length + 1,
      status: 'Media Uploaded',
      description: 'User image uploaded for package',
      updatedBy: 'user',
      date: new Date()
    });

    await donation.save();

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      media: {
        type: media.type,
        url: media.url,
        caption: media.caption,
        uploadedByUser: true
      },
      donation: {
        id: donation._id,
        trackingId: donation.trackingId,
        selectedPackages: donation.selectedPackages
      }
    });

  } catch (error) {
    console.error('Upload user media error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ===============================
// 4. UPLOAD ADMIN MEDIA FOR DONATION
// ===============================
// ===============================
// UPLOAD ADMIN MEDIA FOR DONATION - FIXED VERSION
// ===============================
exports.uploadAdminMedia = async (req, res) => {
  try {
    console.log('=== UPLOAD ADMIN MEDIA START ===');
    console.log('Request params:', req.params);
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    console.log('Request cloudinaryResult:', req.cloudinaryResult);
    console.log('Request user:', req.user);

    const { mediaType, caption } = req.body;

    // Use cloudinaryResult from middleware if available
    if (!req.cloudinaryResult && !req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const donation = await CampaignDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Campaign donation not found'
      });
    }

    let mediaData;
    
    // If middleware already uploaded to Cloudinary (cloudinaryResult exists)
    if (req.cloudinaryResult) {
      const cloudinaryResult = req.cloudinaryResult;
      const finalMediaType = mediaType || cloudinaryResult.mediaType;
      
      if (!finalMediaType || !['image', 'video', 'certificate'].includes(finalMediaType)) {
        return res.status(400).json({
          success: false,
          message: 'Valid media type is required (image, video, certificate)'
        });
      }

      // Check if this media type is required
      let isRequired = false;
      if (finalMediaType === 'image' && donation.mediaRequirements.requiresImage) {
        isRequired = true;
      }
      if (finalMediaType === 'video' && donation.mediaRequirements.requiresVideo) {
        isRequired = true;
      }
      if (finalMediaType === 'certificate' && donation.mediaRequirements.requiresCertificate) {
        isRequired = true;
      }

      mediaData = {
        type: finalMediaType,
        url: cloudinaryResult.url,
        publicId: cloudinaryResult.public_id,
        uploadedAt: new Date(),
        uploadedBy: req.user._id,
        uploadedByUser: false,
        caption: caption || `${finalMediaType} for donation ${donation.trackingId}`,
        size: cloudinaryResult.bytes,
        format: cloudinaryResult.format,
        isRequired: isRequired
      };

      // Check if thumbnail available for video
      if (finalMediaType === 'video' && cloudinaryResult.thumbnail_url) {
        mediaData.thumbnailUrl = cloudinaryResult.thumbnail_url;
      }
    } 
    // Fallback: If middleware didn't handle upload but file exists (for backward compatibility)
    else if (req.file) {
      const finalMediaType = mediaType || (req.file.mimetype.startsWith('video/') ? 'video' : 'image');
      
      // Upload to Cloudinary manually
      let uploadResult;
      const folderPath = `campaign-donations/${donation.campaignSlug}/${donation.trackingId}/${finalMediaType}s`;
      
      if (finalMediaType === 'video') {
        uploadResult = await uploadVideo(req.file.path, folderPath);
      } else {
        uploadResult = await uploadImage(req.file.path, folderPath);
      }

      if (!uploadResult.success) {
        return res.status(500).json({
          success: false,
          message: `Failed to upload ${finalMediaType} to Cloudinary`,
          error: uploadResult.message
        });
      }

      // Check if this media type is required
      let isRequired = false;
      if (finalMediaType === 'image' && donation.mediaRequirements.requiresImage) {
        isRequired = true;
      }
      if (finalMediaType === 'video' && donation.mediaRequirements.requiresVideo) {
        isRequired = true;
      }
      if (finalMediaType === 'certificate' && donation.mediaRequirements.requiresCertificate) {
        isRequired = true;
      }

      mediaData = {
        type: finalMediaType,
        url: uploadResult.url,
        publicId: uploadResult.public_id,
        uploadedAt: new Date(),
        uploadedBy: req.user._id,
        uploadedByUser: false,
        caption: caption || `${finalMediaType} for donation ${donation.trackingId}`,
        size: req.file.size,
        format: uploadResult.format || req.file.mimetype.split('/')[1],
        isRequired: isRequired
      };

      // Check if thumbnail available for video
      if (finalMediaType === 'video' && uploadResult.thumbnail_url) {
        mediaData.thumbnailUrl = uploadResult.thumbnail_url;
      }
    }

    // Add to uploaded media
    donation.uploadedMedia.push(mediaData);

    await donation.save();

    // Send notification email to donor
    if (!donation.isAnonymous && donation.userEmail !== 'anonymous@donation.com') {
      try {
        await sendCampaignDonationUpdate({
          email: donation.userEmail,
          name: donation.userName,
          trackingId: donation.trackingId,
          message: `${mediaData.type} has been uploaded for your donation`,
          mediaType: mediaData.type,
          campaignTitle: donation.campaignTitle,
          mediaUrl: mediaData.url
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }
    }

    console.log('=== UPLOAD ADMIN MEDIA SUCCESS ===');
    
    res.json({
      success: true,
      message: `${mediaData.type} uploaded successfully`,
      media: {
        type: mediaData.type,
        url: mediaData.url,
        caption: mediaData.caption,
        isRequired: mediaData.isRequired
      },
      donation: {
        id: donation._id,
        trackingId: donation.trackingId,
        currentStatus: donation.currentStatus,
        uploadedMediaCount: donation.uploadedMedia.length
      }
    });

  } catch (error) {
    console.error('Upload admin media error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ===============================
// 5. GET USER'S CAMPAIGN DONATIONS
// ===============================
exports.getMyCampaignDonations = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, campaignId, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const skip = (page - 1) * limit;

    let query = { userId: req.user._id };
    
    if (status) query.currentStatus = status;
    if (campaignId) query.campaignId = campaignId;

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const donations = await CampaignDonation.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-razorpaySignature -__v')
      .populate('campaignId', 'title slug featuredImage category');

    const total = await CampaignDonation.countDocuments(query);

    // Get stats
    const stats = {
      totalCampaignDonations: await CampaignDonation.countDocuments({ userId: req.user._id }),
      successfulDonations: await CampaignDonation.countDocuments({ 
        userId: req.user._id, 
        paymentStatus: 'paid'
      }),
      totalDonated: await CampaignDonation.aggregate([
        { $match: { userId: req.user._id, paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]).then(result => result[0]?.total || 0),
      pendingDonations: await CampaignDonation.countDocuments({ 
        userId: req.user._id, 
        paymentStatus: 'pending' 
      }),
      campaignsSupported: await CampaignDonation.distinct('campaignId', { userId: req.user._id })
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
    console.error('Get campaign donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ===============================
// 6. GET CAMPAIGN DONATION BY ID
// ===============================
exports.getCampaignDonationById = async (req, res) => {
  try {
    const donation = await CampaignDonation.findById(req.params.id)
      .populate('campaignId', 'title slug description featuredImage category')
      .populate('assignedTo', 'name email')
      .populate('uploadedMedia.uploadedBy', 'name email')
      .select('-razorpaySignature -__v');

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Campaign donation not found'
      });
    }

    // Check permission
    if (donation.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this donation'
      });
    }

    res.json({
      success: true,
      donation
    });

  } catch (error) {
    console.error('Get campaign donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ===============================
// 7. UPDATE DONATION STATUS (Admin only)
// ===============================
exports.updateCampaignDonationStatus = async (req, res) => {
  try {
    const { status, description, notes } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const donation = await CampaignDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Campaign donation not found'
      });
    }

    const oldStatus = donation.currentStatus;
    donation.currentStatus = status;
    if (notes) donation.adminNotes = notes;
    
    // Add to tracking history
    donation.trackingHistory.push({
      step: donation.trackingHistory.length + 1,
      status: status,
      description: description || `Status changed from ${oldStatus} to ${status}`,
      updatedBy: req.user.name || 'admin',
      date: new Date()
    });

    // Mark as completed if final status
    if (status === 'Donation Completed') {
      donation.isCompleted = true;
      donation.completionDate = new Date();
    }

    await donation.save();

    // Send email update if status changed and not anonymous
    if (oldStatus !== status && donation.trackingId && !donation.isAnonymous) {
      try {
        await sendCampaignDonationUpdate({
          email: donation.userEmail,
          name: donation.userName,
          trackingId: donation.trackingId,
          oldStatus,
          newStatus: status,
          campaignTitle: donation.campaignTitle,
          description: description,
          notes: notes
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Campaign donation status updated',
      donation: {
        id: donation._id,
        trackingId: donation.trackingId,
        currentStatus: donation.currentStatus,
        trackingHistory: donation.trackingHistory,
        updatedAt: donation.updatedAt
      }
    });

  } catch (error) {
    console.error('Update campaign donation status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ===============================
// 8. ASSIGN BENEFICIARY (Admin only)
// ===============================
exports.assignBeneficiary = async (req, res) => {
  try {
    const { name, location, contact, details } = req.body;

    if (!name || !location) {
      return res.status(400).json({
        success: false,
        message: 'Beneficiary name and location are required'
      });
    }

    const donation = await CampaignDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Campaign donation not found'
      });
    }

    // Update beneficiary
    donation.beneficiary = {
      name,
      location,
      contact: contact || '',
      details: details || '',
      assignedDate: new Date()
    };

    // Update status
    if (donation.currentStatus === 'Media Uploaded' || donation.currentStatus === 'Campaign Processing') {
      donation.currentStatus = 'Transferred to Beneficiary';
      
      donation.trackingHistory.push({
        step: donation.trackingHistory.length + 1,
        status: 'Transferred to Beneficiary',
        description: `Donation transferred to beneficiary: ${name} in ${location}`,
        updatedBy: req.user.name || 'admin'
      });
    }

    await donation.save();

    // Send notification if not anonymous
    if (donation.trackingId && !donation.isAnonymous) {
      try {
        await sendCampaignDonationUpdate({
          email: donation.userEmail,
          name: donation.userName,
          trackingId: donation.trackingId,
          message: 'Your donation has been transferred to a beneficiary',
          beneficiary: donation.beneficiary,
          campaignTitle: donation.campaignTitle
        });
      } catch (emailError) {
        console.error('Email error:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Beneficiary assigned successfully',
      donation: {
        id: donation._id,
        trackingId: donation.trackingId,
        beneficiary: donation.beneficiary,
        currentStatus: donation.currentStatus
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

// ===============================
// 9. GET ALL CAMPAIGN DONATIONS (Admin)
// ===============================
exports.getAllCampaignDonations = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      campaignId, 
      startDate, 
      endDate,
      search,
      paymentStatus,
      mediaRequired
    } = req.query;
    
    const skip = (page - 1) * limit;

    let query = {};
    
    if (status) query.currentStatus = status;
    if (campaignId) query.campaignId = campaignId;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    if (search) {
      query.$or = [
        { trackingId: { $regex: search, $options: 'i' } },
        { userName: { $regex: search, $options: 'i' } },
        { userEmail: { $regex: search, $options: 'i' } },
        { campaignTitle: { $regex: search, $options: 'i' } },
        { 'beneficiary.name': { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by media requirements
    if (mediaRequired) {
      if (mediaRequired === 'image') query['mediaRequirements.requiresImage'] = true;
      if (mediaRequired === 'video') query['mediaRequirements.requiresVideo'] = true;
      if (mediaRequired === 'certificate') query['mediaRequirements.requiresCertificate'] = true;
      if (mediaRequired === 'user-upload') query['mediaRequirements.userUploadRequired'] = true;
    }

    const donations = await CampaignDonation.find(query)
      .populate('userId', 'name email phone')
      .populate('campaignId', 'title slug category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-razorpaySignature -__v');

    const total = await CampaignDonation.countDocuments(query);

    // Get summary stats
    const stats = {
      totalDonations: await CampaignDonation.countDocuments({}),
      totalAmount: await CampaignDonation.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]).then(result => result[0]?.total || 0),
      pendingDonations: await CampaignDonation.countDocuments({ paymentStatus: 'pending' }),
      completedDonations: await CampaignDonation.countDocuments({ isCompleted: true }),
      awaitingUserUpload: await CampaignDonation.countDocuments({ 
        'mediaRequirements.userUploadRequired': true,
        'selectedPackages.userMediaUploaded': false,
        paymentStatus: 'paid'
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
    console.error('Get all campaign donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ===============================
// 10. DELETE MEDIA (Admin only)
// ===============================
exports.deleteCampaignDonationMedia = async (req, res) => {
  try {
    const { mediaId } = req.params;

    const donation = await CampaignDonation.findById(req.params.donationId);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Campaign donation not found'
      });
    }

    // Find the media
    const mediaIndex = donation.uploadedMedia.findIndex(m => m._id.toString() === mediaId);
    if (mediaIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Media not found'
      });
    }

    const media = donation.uploadedMedia[mediaIndex];
    
    // Delete from Cloudinary
    if (media.publicId) {
      if (media.type === 'video') {
        await deleteVideo(media.publicId);
      } else {
        await deleteImage(media.publicId);
      }
    }

    // Remove from array
    donation.uploadedMedia.splice(mediaIndex, 1);
    
    // Update user media uploaded status if this was a user upload
    if (media.uploadedByUser) {
      donation.selectedPackages.forEach(pkg => {
        if (pkg.requiresUpload) {
          pkg.userMediaUploaded = false;
        }
      });
    }
    
    await donation.save();

    res.json({
      success: true,
      message: 'Media deleted successfully',
      mediaType: media.type
    });

  } catch (error) {
    console.error('Delete campaign donation media error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ===============================
// 11. TRACK DONATION BY TRACKING ID (Public)
// ===============================
exports.trackCampaignDonation = async (req, res) => {
  try {
    const { trackingId } = req.params;

    const donation = await CampaignDonation.findOne({ trackingId })
      .populate('campaignId', 'title slug featuredImage')
      .select('-razorpaySignature -razorpayPaymentId -__v -userId -userEmail -userPhone -adminNotes -assignedTo');

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    // For anonymous donations, hide sensitive info
    let responseData = {
      trackingId: donation.trackingId,
      amount: donation.totalAmount,
      campaignTitle: donation.campaignTitle,
      currentStatus: donation.currentStatus,
      trackingHistory: donation.trackingHistory,
      uploadedMedia: donation.uploadedMedia.filter(m => !m.uploadedByUser || !donation.isAnonymous), // Hide user uploads for anonymous
      createdAt: donation.createdAt,
      isAnonymous: donation.isAnonymous,
      mediaUploadProgress: donation.mediaUploadProgress
    };

    // Add campaign info if available
    if (donation.campaignId) {
      responseData.campaign = {
        title: donation.campaignId.title,
        slug: donation.campaignId.slug,
        featuredImage: donation.campaignId.featuredImage
      };
    }

    // Show donor name if not anonymous
    if (!donation.isAnonymous) {
      responseData.donorName = donation.userName;
    }

    res.json({
      success: true,
      donation: responseData
    });

  } catch (error) {
    console.error('Track campaign donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ===============================
// 12. GET CAMPAIGN DONATION ANALYTICS (Admin)
// ===============================
exports.getCampaignDonationAnalytics = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    // Today's stats
    const todayStats = await CampaignDonation.aggregate([
      { $match: { createdAt: { $gte: today }, paymentStatus: 'paid' } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } }
    ]);

    // Yesterday's stats
    const yesterdayStats = await CampaignDonation.aggregate([
      { $match: { createdAt: { $gte: yesterday, $lt: today }, paymentStatus: 'paid' } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } }
    ]);

    // This month stats
    const thisMonthStats = await CampaignDonation.aggregate([
      { $match: { createdAt: { $gte: thisMonth }, paymentStatus: 'paid' } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } }
    ]);

    // Last month stats
    const lastMonthStats = await CampaignDonation.aggregate([
      { $match: { createdAt: { $gte: lastMonth, $lt: thisMonth }, paymentStatus: 'paid' } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } }
    ]);

    // Total stats
    const totalStats = await CampaignDonation.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } }
    ]);

    // Status counts
    const statusCounts = await CampaignDonation.aggregate([
      { $group: { _id: '$currentStatus', count: { $sum: 1 } } }
    ]);

    // Campaign-wise stats
    const campaignStats = await CampaignDonation.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { 
        $group: { 
          _id: '$campaignId', 
          count: { $sum: 1 }, 
          amount: { $sum: '$totalAmount' }
        } 
      },
      { $sort: { amount: -1 } },
      { $limit: 10 }
    ]);

    // Package type stats
    const packageStats = await CampaignDonation.aggregate([
      { $unwind: '$selectedPackages' },
      { 
        $group: { 
          _id: '$selectedPackages.mediaType', 
          count: { $sum: 1 },
          totalAmount: { $sum: '$selectedPackages.packagePrice' }
        } 
      }
    ]);

    res.json({
      success: true,
      analytics: {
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
        }, {}),
        topCampaigns: campaignStats,
        packageDistribution: packageStats
      }
    });

  } catch (error) {
    console.error('Campaign donation analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ===============================
// 13. UPDATE DONATION ASSIGNMENT (Admin)
// ===============================
exports.updateDonationAssignment = async (req, res) => {
  try {
    const { assignedTo, priority, adminNotes } = req.body;

    const donation = await CampaignDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Campaign donation not found'
      });
    }

    if (assignedTo) donation.assignedTo = assignedTo;
    if (priority) donation.priority = priority;
    if (adminNotes !== undefined) donation.adminNotes = adminNotes;

    await donation.save();

    res.json({
      success: true,
      message: 'Donation assignment updated',
      donation: {
        id: donation._id,
        trackingId: donation.trackingId,
        assignedTo: donation.assignedTo,
        priority: donation.priority,
        updatedAt: donation.updatedAt
      }
    });

  } catch (error) {
    console.error('Update donation assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ===============================
// 14. GET USER UPLOAD REQUIRED DONATIONS
// ===============================
exports.getUserUploadRequiredDonations = async (req, res) => {
  try {
    const donations = await CampaignDonation.find({
      userId: req.user._id,
      paymentStatus: 'paid',
      'mediaRequirements.userUploadRequired': true,
      'selectedPackages.userMediaUploaded': false
    })
    .populate('campaignId', 'title slug featuredImage')
    .select('trackingId campaignTitle totalAmount createdAt selectedPackages mediaRequirements');

    res.json({
      success: true,
      donations,
      count: donations.length
    });
  } catch (error) {
    console.error('Get user upload required donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
// ===============================
// 15. BULK UPDATE STATUS (Admin)
// ===============================
exports.bulkUpdateCampaignDonationStatus = async (req, res) => {
  try {
    const { ids, status } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Array of donation IDs is required'
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const updatedDonations = [];

    for (const id of ids) {
      const donation = await CampaignDonation.findById(id);
      
      if (donation) {
        const oldStatus = donation.currentStatus;
        donation.currentStatus = status;
        
        // Add to tracking history
        donation.trackingHistory.push({
          step: donation.trackingHistory.length + 1,
          status: status,
          description: `Bulk status update from ${oldStatus} to ${status}`,
          updatedBy: req.user.name || 'admin',
          date: new Date()
        });

        await donation.save();
        updatedDonations.push(donation);
      }
    }

    res.json({
      success: true,
      message: `Updated ${updatedDonations.length} donation(s)`,
      updatedCount: updatedDonations.length
    });

  } catch (error) {
    console.error('Bulk update campaign donation status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ===============================
// 16. EXPORT DONATIONS (Admin)
// ===============================
exports.exportCampaignDonations = async (req, res) => {
  try {
    const { 
      status, 
      campaignId, 
      startDate, 
      endDate,
      search,
      paymentStatus,
      mediaRequired
    } = req.query;

    let query = {};
    
    if (status) query.currentStatus = status;
    if (campaignId) query.campaignId = campaignId;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    if (search) {
      query.$or = [
        { trackingId: { $regex: search, $options: 'i' } },
        { userName: { $regex: search, $options: 'i' } },
        { userEmail: { $regex: search, $options: 'i' } },
        { campaignTitle: { $regex: search, $options: 'i' } },
        { 'beneficiary.name': { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by media requirements
    if (mediaRequired) {
      if (mediaRequired === 'image') query['mediaRequirements.requiresImage'] = true;
      if (mediaRequired === 'video') query['mediaRequirements.requiresVideo'] = true;
      if (mediaRequired === 'certificate') query['mediaRequirements.requiresCertificate'] = true;
      if (mediaRequired === 'user-upload') query['mediaRequirements.userUploadRequired'] = true;
    }

    const donations = await CampaignDonation.find(query)
      .populate('userId', 'name email phone')
      .populate('campaignId', 'title slug category')
      .sort({ createdAt: -1 })
      .select('-razorpaySignature -__v');

    // Convert to CSV
    const headers = [
      'Tracking ID',
      'Donor Name',
      'Donor Email',
      'Campaign',
      'Amount',
      'Status',
      'Payment Status',
      'Payment Date',
      'Beneficiary Name',
      'Beneficiary Location',
      'Instagram Handle',
      'Custom Message',
      'Created At'
    ];

    const csvRows = donations.map(donation => {
      const row = [
        donation.trackingId || '',
        donation.userName || '',
        donation.userEmail || '',
        donation.campaignTitle || '',
        donation.totalAmount || 0,
        donation.currentStatus || '',
        donation.paymentStatus || '',
        donation.paymentDate ? new Date(donation.paymentDate).toLocaleDateString() : '',
        donation.beneficiary?.name || '',
        donation.beneficiary?.location || '',
        donation.instagramHandle || '',
        donation.customMessage || '',
        new Date(donation.createdAt).toLocaleDateString()
      ];
      
      // Escape commas and quotes
      return row.map(field => {
        const stringField = String(field);
        if (stringField.includes(',') || stringField.includes('"') || stringField.includes('\n')) {
          return `"${stringField.replace(/"/g, '""')}"`;
        }
        return stringField;
      }).join(',');
    });

    const csvContent = [headers.join(','), ...csvRows].join('\n');
    
    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=donations-${Date.now()}.csv`);
    
    res.send(csvContent);

  } catch (error) {
    console.error('Export campaign donations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ===============================
// 17. SEND EMAIL NOTIFICATION (Admin)
// ===============================
exports.sendCampaignDonationEmail = async (req, res) => {
  try {
    const { subject, message, type } = req.body;

    if (!subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Subject and message are required'
      });
    }

    const donation = await CampaignDonation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Campaign donation not found'
      });
    }

    // Don't send email if donor is anonymous
    if (donation.isAnonymous && donation.userEmail === 'anonymous@donation.com') {
      return res.status(400).json({
        success: false,
        message: 'Cannot send email to anonymous donor'
      });
    }

    // Send email using your email service
    try {
      await sendCampaignDonationUpdate({
        email: donation.userEmail,
        name: donation.userName,
        trackingId: donation.trackingId,
        subject: subject,
        message: message,
        type: type || 'status_update',
        campaignTitle: donation.campaignTitle
      });

      res.json({
        success: true,
        message: 'Email sent successfully'
      });

    } catch (emailError) {
      console.error('Email sending error:', emailError);
      res.status(500).json({
        success: false,
        message: 'Failed to send email'
      });
    }

  } catch (error) {
    console.error('Send campaign donation email error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// ===============================
// 18. GET DASHBOARD STATS (Admin)
// ===============================
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    // Quick stats
    const [
      totalDonations,
      totalAmount,
      todayDonations,
      activeCampaigns
    ] = await Promise.all([
      CampaignDonation.countDocuments(),
      CampaignDonation.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      CampaignDonation.countDocuments({ 
        createdAt: { $gte: today },
        paymentStatus: 'paid' 
      }),
      CampaignDonation.distinct('campaignId')
    ]);

    // Recent donations (last 5)
    const recentDonations = await CampaignDonation.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('trackingId userName totalAmount currentStatus createdAt')
      .populate('campaignId', 'title');

    // Status distribution
    const statusDistribution = await CampaignDonation.aggregate([
      { $group: { _id: '$currentStatus', count: { $sum: 1 } } }
    ]);

    // Top campaigns
    const topCampaigns = await CampaignDonation.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { 
        $group: { 
          _id: '$campaignId', 
          count: { $sum: 1 }, 
          amount: { $sum: '$totalAmount' }
        } 
      },
      { $sort: { amount: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      stats: {
        total: {
          count: totalDonations,
          amount: totalAmount[0]?.total || 0
        },
        today: todayDonations,
        activeCampaigns: activeCampaigns.length,
        statusDistribution: statusDistribution.reduce((acc, curr) => {
          acc[curr._id] = curr.count;
          return acc;
        }, {}),
        topCampaigns: topCampaigns,
        recentDonations: recentDonations
      }
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};