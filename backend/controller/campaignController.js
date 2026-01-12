const mongoose = require('mongoose');
const cloudinaryUtils = require('../utils/cloudinary');
const fs = require('fs');
const path = require('path');

// Helper function to validate ObjectId
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Helper function to generate slug
const generateSlug = (text) => {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
};

// Helper function to delete image from Cloudinary using utility
const deleteImageFromCloudinary = async (publicId) => {
  if (publicId) {
    try {
      const result = await cloudinaryUtils.deleteImage(publicId);
      if (result.success) {
        console.log(`Deleted image from Cloudinary: ${publicId}`);
      } else {
        console.error('Failed to delete image from Cloudinary:', result.message);
      }
    } catch (error) {
      console.error('Error deleting image from Cloudinary:', error);
    }
  }
};

// Helper function to upload image to Cloudinary using utility
const uploadImageToCloudinary = async (filePath, folder, options = {}) => {
  try {
    // Use the folder structure from options or default
    const cloudinaryFolder = `elpurbuddy/campaigns/${folder}`;
    console.log(`Uploading image to folder: ${cloudinaryFolder}`);
    
    const result = await cloudinaryUtils.uploadImage(filePath, cloudinaryFolder);
    
    if (!result.success) {
      throw new Error(result.message || 'Failed to upload image');
    }
    
    // Delete temp file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    return {
      secure_url: result.url,
      public_id: result.public_id,
      format: result.format,
      bytes: result.bytes
    };
  } catch (error) {
    // Delete temp file if exists
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    console.error('Error uploading to Cloudinary:', error);
    throw error;
  }
};

// Helper function to process uploaded files
const processUploadedFiles = async (files, existingCampaign = null) => {
  const processedFiles = {
    featuredImage: null,
    images: []
  };

  try {
    // Process featured image
    if (files?.featuredImage?.[0]) {
      const file = files.featuredImage[0];
      
      // Delete old featured image if exists
      if (existingCampaign?.featuredImage?.publicId) {
        await deleteImageFromCloudinary(existingCampaign.featuredImage.publicId);
      }
      
      const result = await uploadImageToCloudinary(file.path, 'featured');
      
      processedFiles.featuredImage = {
        url: result.secure_url,
        publicId: result.public_id,
        altText: 'Campaign featured image'
      };
    } else if (existingCampaign?.featuredImage) {
      // Keep existing featured image
      processedFiles.featuredImage = existingCampaign.featuredImage;
    }

    // Process additional images
    if (files?.images && files.images.length > 0) {
      // Start with existing images or empty array
      processedFiles.images = existingCampaign?.images ? [...existingCampaign.images] : [];
      
      for (let i = 0; i < files.images.length; i++) {
        const file = files.images[i];
        
        try {
          const result = await uploadImageToCloudinary(file.path, 'images');
          
          processedFiles.images.push({
            url: result.secure_url,
            publicId: result.public_id,
            altText: 'Campaign image',
            caption: `Image ${processedFiles.images.length + 1}`,
            order: processedFiles.images.length,
            isFeatured: false
          });
        } catch (error) {
          console.error(`Error uploading image ${i + 1}:`, error);
        }
      }
    } else if (existingCampaign?.images) {
      // Keep existing images if no new ones uploaded
      processedFiles.images = existingCampaign.images;
    }
  } catch (error) {
    // Cleanup any uploaded images if error occurs
    if (processedFiles.featuredImage?.publicId) {
      await deleteImageFromCloudinary(processedFiles.featuredImage.publicId);
    }
    
    for (const image of processedFiles.images) {
      if (image.publicId && !existingCampaign?.images?.some(img => img.publicId === image.publicId)) {
        await deleteImageFromCloudinary(image.publicId);
      }
    }
    
    throw error;
  }

  return processedFiles;
};

// Helper function to parse JSON fields
const parseJSONFields = (data, fields) => {
  const result = { ...data };
  
  fields.forEach(field => {
    if (result[field] && typeof result[field] === 'string') {
      try {
        result[field] = JSON.parse(result[field]);
      } catch (error) {
        console.error(`Failed to parse ${field}:`, error);
        // If it's not valid JSON, treat it as a string
        result[field] = result[field];
      }
    }
  });
  
  return result;
};

// Helper function to check subcategory availability
const checkSubcategoryAvailabilityHelper = async (subCategorySlug, excludeCampaignId = null) => {
  const Campaign = mongoose.model('Campaign');
  
  const query = {
    'subCategory.slug': subCategorySlug
  };
  
  if (excludeCampaignId) {
    query._id = { $ne: excludeCampaignId };
  }
  
  const existingCampaign = await Campaign.findOne(query);
  
  if (existingCampaign) {
    return {
      available: false,
      existingCampaign: {
        title: existingCampaign.title,
        _id: existingCampaign._id,
        status: existingCampaign.status,
        category: existingCampaign.category
      }
    };
  }
  
  return { available: true };
};

// ============ PUBLIC CONTROLLERS ============

// @desc    Get all ACTIVE campaigns (public)
exports.getAllCampaigns = async (req, res) => {
  try {
    const { 
      category, 
      subCategory, 
      search, 
      featured, 
      trending
    } = req.query;

    // Build query - always include active status
    const query = { status: 'active' };

    // Apply filters
    if (category && category !== 'all') {
      query['category.slug'] = category;
    }

    if (subCategory && subCategory !== 'all') {
      query['subCategory.slug'] = subCategory;
    }

    if (search && search.trim() !== '') {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
        { 'category.name': { $regex: search, $options: 'i' } },
        { 'subCategory.name': { $regex: search, $options: 'i' } },
        { keywords: { $regex: search, $options: 'i' } }
      ];
    }

    if (featured !== undefined) {
      query.featured = featured === 'true';
    }

    if (trending !== undefined) {
      query.trending = trending === 'true';
    }

    const campaigns = await mongoose.model('Campaign').find(query)
      .select('-longDescription -recentDonors -__v -likedBy')
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const formattedCampaigns = campaigns.map(campaign => ({
      ...campaign,
      progressPercentage: campaign.targetAmount
        ? Math.min(
            100,
            Math.round((campaign.raisedAmount / campaign.targetAmount) * 100)
          )
        : 0,
      formattedPrice: `₹${campaign.basePrice}${campaign.unit || '/Child'}`
    }));

    res.json({
      success: true,
      count: formattedCampaigns.length,
      data: formattedCampaigns
    });
  } catch (error) {
    console.error('Get campaigns error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch campaigns',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single ACTIVE campaign by ID (public)
exports.getCampaignById = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid campaign ID format'
      });
    }

    // Get only ACTIVE campaign for public access
    const campaign = await mongoose.model('Campaign').findOne({
      _id: id,
      status: 'active'
    })
    .populate('createdBy', 'name email')
    .lean();

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found or not active'
      });
    }

    // Check if current user has liked this campaign
    const userId = req.user ? req.user.id : null;
    const userLiked = userId && campaign.likedBy?.includes(userId.toString());

    // Format campaign data
    const formattedCampaign = {
      ...campaign,
      progressPercentage: campaign.targetAmount 
        ? Math.min(100, Math.round((campaign.raisedAmount / campaign.targetAmount) * 100))
        : 0,
      remainingAmount: Math.max(0, (campaign.targetAmount || 0) - campaign.raisedAmount),
      formattedPrice: `₹${campaign.basePrice}${campaign.unit || '/Child'}`,
      userLiked: userLiked || false
    };

    res.json({
      success: true,
      data: formattedCampaign
    });
  } catch (error) {
    console.error('Get campaign error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid campaign ID'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch campaign',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get campaigns by category (only active)
exports.getCampaignsByCategory = async (req, res) => {
  try {
    const { categorySlug } = req.params;
    
    const campaigns = await mongoose.model('Campaign').find({
      'category.slug': categorySlug,
      status: 'active'
    })
    .select('title slug _id subCategory basePrice featuredImage.url shortDescription raisedAmount targetAmount donorCount likes views')
    .sort({ order: 1, createdAt: -1 })
    .lean();

    // Format campaigns
    const formattedCampaigns = campaigns.map(campaign => ({
      ...campaign,
      progressPercentage: campaign.targetAmount 
        ? Math.min(100, Math.round((campaign.raisedAmount / campaign.targetAmount) * 100))
        : 0,
      formattedPrice: `₹${campaign.basePrice}${campaign.unit || '/Child'}`
    }));

    res.json({
      success: true,
      data: formattedCampaigns
    });
  } catch (error) {
    console.error('Get campaigns by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch campaigns',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get campaign by subCategory (only active) WITH FULL DATA
exports.getCampaignBySubCategory = async (req, res) => {
  try {
    const { subCategorySlug } = req.params;
    const Campaign = mongoose.model('Campaign');

    // Get campaign with all related data
    const campaign = await Campaign.findOne({
      'subCategory.slug': subCategorySlug,
      status: 'active'
    })
    .populate('createdBy', 'name email')
    .lean();

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'No active campaign found for this subcategory'
      });
    }

    // Check if current user has liked this campaign
    const userId = req.user ? req.user.id : null;
    const userLiked = userId && campaign.likedBy?.includes(userId.toString());

    // Add virtuals
    const progressPercentage = campaign.targetAmount 
      ? Math.min(100, Math.round((campaign.raisedAmount / campaign.targetAmount) * 100))
      : 0;
    
    const remainingAmount = Math.max(0, (campaign.targetAmount || 0) - campaign.raisedAmount);
    const formattedPrice = `₹${campaign.basePrice}${campaign.unit || '/Child'}`;

    // Format campaign with all necessary data
    const formattedCampaign = {
      ...campaign,
      progressPercentage,
      remainingAmount,
      formattedPrice,
      userLiked: userLiked || false,
      // Ensure arrays are present even if empty
      packages: campaign.packages || [],
      addOns: campaign.addOns || [],
      images: campaign.images || [],
      recentDonors: campaign.recentDonors || [],
      highlights: campaign.highlights || [],
      keywords: campaign.keywords || [],
      settings: campaign.settings || {
        allowCustomAmount: true,
        allowMultiplePackages: true,
        requireServiceDate: true,
        requireParcelName: true,
        showQRCode: true,
        defaultCountry: 'India',
        defaultCountryCode: '+91'
      }
    };

    res.json({
      success: true,
      data: formattedCampaign
    });
  } catch (error) {
    console.error('Get campaign by subCategory error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch campaign by sub-category',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Check subcategory availability (any status)
exports.checkSubcategoryAvailability = async (req, res) => {
  try {
    const { subCategorySlug } = req.params;
    const { excludeId } = req.query;

    const checkResult = await checkSubcategoryAvailabilityHelper(subCategorySlug, excludeId);

    res.json({
      success: true,
      data: {
        isAvailable: checkResult.available,
        existingCampaign: checkResult.existingCampaign || null
      }
    });
  } catch (error) {
    console.error('Check subcategory availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check subcategory availability',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Search campaigns (only active)
exports.searchCampaigns = async (req, res) => {
  try {
    const { q, category } = req.query;
    
    if (!q || q.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const query = {
      status: 'active',
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { shortDescription: { $regex: q, $options: 'i' } },
        { longDescription: { $regex: q, $options: 'i' } },
        { 'category.name': { $regex: q, $options: 'i' } },
        { 'subCategory.name': { $regex: q, $options: 'i' } },
        { keywords: { $regex: q, $options: 'i' } }
      ]
    };

    if (category) {
      query['category.slug'] = category;
    }

    const campaigns = await mongoose.model('Campaign').find(query)
      .select('title slug _id subCategory basePrice featuredImage.url category.name likes shortDescription raisedAmount targetAmount')
      .lean();

    const formattedCampaigns = campaigns.map(campaign => ({
      ...campaign,
      progressPercentage: campaign.targetAmount 
        ? Math.min(100, Math.round((campaign.raisedAmount / campaign.targetAmount) * 100))
        : 0
    }));

    res.json({
      success: true,
      data: formattedCampaigns
    });
  } catch (error) {
    console.error('Search campaigns error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search campaigns',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Like/Unlike a campaign
exports.likeCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user.id : null;
    
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid campaign ID'
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Please login to like campaigns'
      });
    }

    const campaign = await mongoose.model('Campaign').findById(id);
    
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Check if user already liked the campaign
    const alreadyLiked = campaign.likedBy?.includes(userId);
    
    if (alreadyLiked) {
      // Unlike: Remove user from likedBy array and decrement likes
      campaign.likedBy = campaign.likedBy.filter(likedUserId => 
        likedUserId.toString() !== userId
      );
      campaign.likes = Math.max(0, campaign.likes - 1);
    } else {
      // Like: Add user to likedBy array and increment likes
      if (!campaign.likedBy) campaign.likedBy = [];
      campaign.likedBy.push(userId);
      campaign.likes += 1;
    }

    await campaign.save();

    res.json({
      success: true,
      message: alreadyLiked ? 'Campaign unliked' : 'Campaign liked',
      data: {
        likes: campaign.likes,
        liked: !alreadyLiked
      }
    });
  } catch (error) {
    console.error('Like campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process like',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ============ ADMIN CONTROLLERS ============

// @desc    Get ALL campaigns (including inactive) - ADMIN ONLY
exports.getAllCampaignsAdmin = async (req, res) => {
  try {
    const { 
      status, 
      category, 
      subCategory, 
      search, 
      featured, 
      trending 
    } = req.query;

    // Build query - admin can see all statuses
    const query = {};

    // Apply filters
    if (status && status !== 'all') {
      query.status = status;
    }

    if (category && category !== 'all') {
      query['category.slug'] = category;
    }

    if (subCategory && subCategory !== 'all') {
      query['subCategory.slug'] = subCategory;
    }

    if (search && search.trim() !== '') {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
        { longDescription: { $regex: search, $options: 'i' } },
        { 'category.name': { $regex: search, $options: 'i' } },
        { 'subCategory.name': { $regex: search, $options: 'i' } },
        { keywords: { $regex: search, $options: 'i' } }
      ];
    }

    if (featured !== undefined) {
      query.featured = featured === 'true';
    }

    if (trending !== undefined) {
      query.trending = trending === 'true';
    }

    const campaigns = await mongoose.model('Campaign').find(query)
      .select('-recentDonors -__v -likedBy')
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const formattedCampaigns = campaigns.map(campaign => ({
      ...campaign,
      progressPercentage: campaign.targetAmount
        ? Math.min(
            100,
            Math.round((campaign.raisedAmount / campaign.targetAmount) * 100)
          )
        : 0,
      formattedPrice: `₹${campaign.basePrice}${campaign.unit || '/Child'}`
    }));

    res.json({
      success: true,
      count: formattedCampaigns.length,
      data: formattedCampaigns
    });
  } catch (error) {
    console.error('Get all campaigns (admin) error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch campaigns',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get ANY campaign by ID (including inactive) - ADMIN ONLY
exports.getCampaignByIdAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid campaign ID format'
      });
    }

    // Admin can access ANY campaign regardless of status
    const campaign = await mongoose.model('Campaign').findById(id)
      .populate('createdBy', 'name email')
      .lean();

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Format campaign data
    const formattedCampaign = {
      ...campaign,
      progressPercentage: campaign.targetAmount 
        ? Math.min(100, Math.round((campaign.raisedAmount / campaign.targetAmount) * 100))
        : 0,
      remainingAmount: Math.max(0, (campaign.targetAmount || 0) - campaign.raisedAmount),
      formattedPrice: `₹${campaign.basePrice}${campaign.unit || '/Child'}`
    };

    res.json({
      success: true,
      data: formattedCampaign
    });
  } catch (error) {
    console.error('Get campaign (admin) error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid campaign ID'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch campaign',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Create a new campaign - ADMIN ONLY
exports.createCampaign = async (req, res) => {
  try {
    // Parse JSON fields from form data
    const parsedData = parseJSONFields(req.body, [
      'category', 'subCategory', 'packages', 'addOns', 
      'settings', 'keywords', 'highlights'
    ]);

    const {
      title,
      category,
      subCategory,
      shortDescription,
      longDescription,
      basePrice,
      unit = '/Child',
      targetAmount,
      packages = [],
      addOns = [],
      settings = {},
      keywords = [],
      metaTitle,
      metaDescription,
      status = 'draft',
      featured = false,
      trending = false,
      order = 0,
      highlights = []
    } = parsedData;

    // Validate required fields
    if (!title || !category?.name || !subCategory?.name || !basePrice || !shortDescription) {
      return res.status(400).json({
        success: false,
        message: 'Title, category, subCategory, basePrice, and shortDescription are required'
      });
    }

    // Generate subcategory slug
    const subCategorySlug = generateSlug(subCategory.name || subCategory);
    
    // Check subcategory availability
    const checkResult = await checkSubcategoryAvailabilityHelper(subCategorySlug);
    
    if (!checkResult.available) {
      return res.status(400).json({
        success: false,
        message: `A campaign already exists for this subcategory: "${subCategory.name}". Each subcategory can have only one campaign.`,
        data: {
          existingCampaign: checkResult.existingCampaign
        }
      });
    }

    // Process uploaded files
    let processedFiles;
    try {
      processedFiles = await processUploadedFiles(req.files);
    } catch (error) {
      console.error('Error processing uploaded files:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to process uploaded images',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    // Create slug from title
    const slug = generateSlug(title);

    // Generate category data
    const categoryName = category.name || 'Food Support';
    const categorySlug = generateSlug(categoryName);
    
    // Generate subCategory data
    const subCategoryName = subCategory.name || '';
    const subCategoryBasePrice = parseFloat(basePrice) || 50;

    // Create campaign data
    const campaignData = {
      title,
      slug,
      category: {
        id: categorySlug,
        name: categoryName,
        slug: categorySlug,
        icon: category.icon || '🍱',
        color: category.color || '#FF6B6B',
        isActive: true
      },
      subCategory: {
        name: subCategoryName,
        slug: subCategorySlug,
        basePrice: subCategoryBasePrice
      },
      shortDescription,
      longDescription: longDescription || shortDescription,
      featuredImage: processedFiles.featuredImage || null,
      images: processedFiles.images,
      basePrice: subCategoryBasePrice,
      unit,
      targetAmount: targetAmount ? parseFloat(targetAmount) : null,
      packages: Array.isArray(packages) ? packages.filter(pkg => pkg.name && pkg.type) : [],
      addOns: Array.isArray(addOns) ? addOns.filter(addon => addon.name && addon.price > 0) : [],
      settings: {
        allowCustomAmount: settings.allowCustomAmount !== false,
        allowMultiplePackages: settings.allowMultiplePackages !== false,
        requireServiceDate: settings.requireServiceDate !== false,
        requireParcelName: settings.requireParcelName !== false,
        showQRCode: settings.showQRCode !== false,
        defaultCountry: settings.defaultCountry || 'India',
        defaultCountryCode: settings.defaultCountryCode || '+91'
      },
      keywords: Array.isArray(keywords) ? keywords.filter(k => k && k.trim() !== '') : [],
      metaTitle: metaTitle || title,
      metaDescription: metaDescription || shortDescription,
      status: status || 'draft',
      featured: featured === true || featured === 'true',
      trending: trending === true || trending === 'true',
      order: parseInt(order) || 0,
      createdBy: req.user.id,
      highlights: Array.isArray(highlights) ? highlights.filter(h => h && h.trim() !== '') : []
    };

    // Validate packages and addons
    if (campaignData.packages.length > 0) {
      campaignData.packages = campaignData.packages.map((pkg, index) => ({
        ...pkg,
        order: index,
        isActive: pkg.isActive !== false,
        price: parseFloat(pkg.price) || 0,
        features: Array.isArray(pkg.features) ? pkg.features : []
      }));
    }

    if (campaignData.addOns.length > 0) {
      campaignData.addOns = campaignData.addOns.map((addon, index) => ({
        ...addon,
        order: index,
        isActive: addon.isActive !== false,
        price: parseFloat(addon.price) || 0
      }));
    }

    // Create campaign
    const Campaign = mongoose.model('Campaign');
    const campaign = await Campaign.create(campaignData);

    res.status(201).json({
      success: true,
      message: 'Campaign created successfully',
      data: {
        _id: campaign._id,
        title: campaign.title,
        slug: campaign.slug,
        status: campaign.status,
        category: campaign.category,
        subCategory: campaign.subCategory,
        featuredImage: campaign.featuredImage,
        images: campaign.images
      }
    });
  } catch (error) {
    console.error('Create campaign error:', error);
    
    // Handle duplicate subcategory error
    if (error.code === 'DUPLICATE_SUBCATEGORY') {
      return res.status(400).json({
        success: false,
        message: error.message || 'A campaign already exists for this subcategory',
        data: {
          existingCampaign: error.existingCampaign
        }
      });
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      if (error.keyPattern && error.keyPattern['subCategory.slug']) {
        return res.status(400).json({
          success: false,
          message: 'A campaign already exists for this subcategory. Each subcategory can have only one campaign.'
        });
      }
      
      return res.status(400).json({
        success: false,
        message: 'A campaign with similar details already exists'
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create campaign',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update campaign - ADMIN ONLY
exports.updateCampaign = async (req, res) => {
  try {
    const campaignId = req.params.id;
    
    if (!isValidObjectId(campaignId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid campaign ID format'
      });
    }

    // Find existing campaign
    const Campaign = mongoose.model('Campaign');
    const existingCampaign = await Campaign.findById(campaignId);
    if (!existingCampaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Parse JSON fields from form data
    const parsedData = parseJSONFields(req.body, [
      'category', 'subCategory', 'packages', 'addOns', 
      'settings', 'keywords', 'highlights'
    ]);

    const updateData = { ...parsedData };

    // Check if subcategory is being changed
    if (updateData.subCategory?.name && 
        updateData.subCategory.name !== existingCampaign.subCategory.name) {
      
      const subCategorySlug = generateSlug(updateData.subCategory.name);
      
      // Check if another campaign already has this subcategory
      const checkResult = await checkSubcategoryAvailabilityHelper(subCategorySlug, campaignId);
      
      if (!checkResult.available) {
        return res.status(400).json({
          success: false,
          message: `Another campaign already exists for this subcategory: "${updateData.subCategory.name}". Each subcategory can have only one campaign.`,
          data: {
            existingCampaign: checkResult.existingCampaign
          }
        });
      }
      
      // Update subcategory slug
      updateData.subCategory.slug = subCategorySlug;
      updateData.basePrice = updateData.subCategory.basePrice || existingCampaign.basePrice;
    }

    // Process uploaded files
    if (req.files) {
      try {
        const processedFiles = await processUploadedFiles(req.files, existingCampaign);
        
        if (processedFiles.featuredImage) {
          updateData.featuredImage = processedFiles.featuredImage;
        }
        
        if (processedFiles.images.length > 0) {
          // Use the processed images
          updateData.images = processedFiles.images;
        }
      } catch (error) {
        console.error('Error processing uploaded files:', error);
        return res.status(500).json({
          success: false,
          message: 'Failed to process uploaded images',
          error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
      }
    }

    // Convert string booleans
    if (updateData.featured !== undefined) {
      updateData.featured = updateData.featured === 'true' || updateData.featured === true;
    }
    
    if (updateData.trending !== undefined) {
      updateData.trending = updateData.trending === 'true' || updateData.trending === true;
    }

    // Convert numeric fields
    if (updateData.basePrice !== undefined) {
      updateData.basePrice = parseFloat(updateData.basePrice);
    }
    
    if (updateData.targetAmount !== undefined) {
      updateData.targetAmount = updateData.targetAmount ? parseFloat(updateData.targetAmount) : null;
    }
    
    if (updateData.order !== undefined) {
      updateData.order = parseInt(updateData.order);
    }

    // Update slug if title changed
    if (updateData.title && updateData.title !== existingCampaign.title) {
      updateData.slug = generateSlug(updateData.title);
    }

    // Update category slug if name changed
    if (updateData.category?.name) {
      updateData.category.slug = generateSlug(updateData.category.name);
      
      if (!updateData.category.id) {
        updateData.category.id = updateData.category.slug;
      }
    }

    // Validate packages and addons
    if (updateData.packages) {
      updateData.packages = Array.isArray(updateData.packages) 
        ? updateData.packages
            .filter(pkg => pkg.name && pkg.type)
            .map((pkg, index) => ({
              ...pkg,
              order: index,
              isActive: pkg.isActive !== false,
              price: parseFloat(pkg.price) || 0,
              features: Array.isArray(pkg.features) ? pkg.features : []
            }))
        : existingCampaign.packages;
    }

    if (updateData.addOns) {
      updateData.addOns = Array.isArray(updateData.addOns)
        ? updateData.addOns
            .filter(addon => addon.name && addon.price > 0)
            .map((addon, index) => ({
              ...addon,
              order: index,
              isActive: addon.isActive !== false,
              price: parseFloat(addon.price) || 0
            }))
        : existingCampaign.addOns;
    }

    // Filter keywords and highlights
    if (updateData.keywords) {
      updateData.keywords = Array.isArray(updateData.keywords) 
        ? updateData.keywords.filter(k => k && k.trim() !== '')
        : existingCampaign.keywords;
    }
    
    if (updateData.highlights) {
      updateData.highlights = Array.isArray(updateData.highlights)
        ? updateData.highlights.filter(h => h && h.trim() !== '')
        : existingCampaign.highlights;
    }

    // Ensure settings object exists
    if (updateData.settings) {
      updateData.settings = {
        allowCustomAmount: updateData.settings.allowCustomAmount !== false,
        allowMultiplePackages: updateData.settings.allowMultiplePackages !== false,
        requireServiceDate: updateData.settings.requireServiceDate !== false,
        requireParcelName: updateData.settings.requireParcelName !== false,
        showQRCode: updateData.settings.showQRCode !== false,
        defaultCountry: updateData.settings.defaultCountry || 'India',
        defaultCountryCode: updateData.settings.defaultCountryCode || '+91'
      };
    }

    // Update campaign
    const campaign = await Campaign.findByIdAndUpdate(
      campaignId,
      {
        ...updateData,
        updatedBy: req.user.id
      },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Campaign updated successfully',
      data: {
        _id: campaign._id,
        title: campaign.title,
        slug: campaign.slug,
        status: campaign.status,
        category: campaign.category,
        subCategory: campaign.subCategory,
        featuredImage: campaign.featuredImage,
        images: campaign.images
      }
    });
  } catch (error) {
    console.error('Update campaign error:', error);
    
    // Handle duplicate subcategory error
    if (error.code === 'DUPLICATE_SUBCATEGORY' || 
        (error.code === 11000 && error.keyPattern && error.keyPattern['subCategory.slug'])) {
      return res.status(400).json({
        success: false,
        message: 'A campaign already exists for this subcategory. Each subcategory can have only one campaign.'
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update campaign',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete campaign - ADMIN ONLY
exports.deleteCampaign = async (req, res) => {
  try {
    const campaignId = req.params.id;
    
    if (!isValidObjectId(campaignId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid campaign ID'
      });
    }

    const campaign = await mongoose.model('Campaign').findById(campaignId);
    
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Delete images from Cloudinary
    if (campaign.featuredImage?.publicId) {
      await deleteImageFromCloudinary(campaign.featuredImage.publicId);
    }
    
    if (campaign.images && campaign.images.length > 0) {
      for (const image of campaign.images) {
        if (image.publicId) {
          await deleteImageFromCloudinary(image.publicId);
        }
      }
    }

    // Delete campaign
    await mongoose.model('Campaign').findByIdAndDelete(campaignId);

    res.json({
      success: true,
      message: 'Campaign deleted successfully'
    });
  } catch (error) {
    console.error('Delete campaign error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete campaign',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all subcategories
exports.getAllSubcategories = async (req, res) => {
  try {
    const campaigns = await mongoose.model('Campaign').find({})
      .select('subCategory.name subCategory.slug category.name')
      .lean();

    const subcategories = campaigns.map(campaign => ({
      name: campaign.subCategory.name,
      slug: campaign.subCategory.slug,
      category: campaign.category.name
    }));

    // Remove duplicates
    const uniqueSubcategories = Array.from(
      new Map(subcategories.map(sub => [sub.slug, sub])).values()
    );

    res.json({
      success: true,
      count: uniqueSubcategories.length,
      data: uniqueSubcategories
    });
  } catch (error) {
    console.error('Get all subcategories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subcategories',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};