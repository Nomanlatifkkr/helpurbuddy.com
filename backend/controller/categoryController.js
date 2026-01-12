const Category = require('../model/Category');
const Campaign = require('../model/Campaign');
const { getPublicUrl } = require('../Middleware/uploadCampaignMiddleware');
const slugify = require('../utils/slugify');

// @desc    Get all categories with stats
// @route   GET /api/categories
// @access  Public
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ order: 1, name: 1 })
      .lean();

    // Process image URLs
    const processedCategories = categories.map(cat => ({
      ...cat,
      image: cat.image ? getPublicUrl(cat.image) : null
    }));

    res.json({
      success: true,
      count: processedCategories.length,
      categories: processedCategories
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single category by slug with campaigns
// @route   GET /api/categories/:slug
// @access  Public
const getCategoryBySlug = async (req, res) => {
  try {
    const category = await Category.findOne({ 
      slug: req.params.slug,
      isActive: true 
    }).lean();

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Get campaigns for this category
    const campaigns = await Campaign.find({
      category: category.name,
      status: 'active'
    })
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(20)
    .lean();

    // Process image URLs
    category.image = category.image ? getPublicUrl(category.image) : null;
    
    const processedCampaigns = campaigns.map(campaign => ({
      ...campaign,
      image: getPublicUrl(campaign.image),
      banner: campaign.banner ? getPublicUrl(campaign.banner) : null,
      gallery: campaign.gallery ? campaign.gallery.map(img => ({
        ...img,
        url: getPublicUrl(img.url)
      })) : []
    }));

    res.json({
      success: true,
      category: {
        ...category,
        campaigns: processedCampaigns,
        campaignCount: processedCampaigns.length
      }
    });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get category with subcategories (for admin)
// @route   GET /api/categories/:slug/subcategories
// @access  Private/Admin
const getCategoryWithSubcategories = async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      category
    });
  } catch (error) {
    console.error('Get category subcategories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Initialize categories (run once to create all main categories)
// @route   POST /api/categories/initialize
// @access  Private/Admin
const initializeCategories = async (req, res) => {
  try {
    const mainCategories = [
      {
        name: 'Food Support',
        slug: 'food-support',
        title: 'Food Support',
        subtitle: 'Ending Hunger, One Meal at a Time',
        paragraph: 'Help us provide nutritious meals to those in need.',
        color: '#FF6B6B'
      },
      {
        name: 'Child Care',
        slug: 'child-care',
        title: 'Child Care',
        subtitle: 'Nurturing Future Generations',
        paragraph: 'Support children\'s health, education, and wellbeing.',
        color: '#4ECDC4'
      },
      {
        name: 'Education',
        slug: 'education',
        title: 'Education',
        subtitle: 'Empowering Through Knowledge',
        paragraph: 'Break the cycle of poverty through education.',
        color: '#45B7D1'
      },
      {
        name: 'Healthcare Support',
        slug: 'healthcare-support',
        title: 'Healthcare Support',
        subtitle: 'Healing and Preventing',
        paragraph: 'Provide medical assistance to those who cannot afford treatment.',
        color: '#96CEB4'
      },
      {
        name: 'Animal Welfare',
        slug: 'animal-welfare',
        title: 'Animal Welfare',
        subtitle: 'Compassion for All Living Beings',
        paragraph: 'Support our efforts to care for stray and abandoned animals.',
        color: '#FFEAA7'
      },
      {
        name: 'Community Development',
        slug: 'community-development',
        title: 'Community Development',
        subtitle: 'Building Sustainable Communities',
        paragraph: 'Support initiatives that create lasting change.',
        color: '#DDA0DD'
      },
      {
        name: 'Special Events',
        slug: 'special-events',
        title: 'Special Events',
        subtitle: 'Celebrating Life\'s Moments',
        paragraph: 'Help us bring joy to special occasions.',
        color: '#98D8C8'
      },
      {
        name: 'Orphanage Support',
        slug: 'orphanage-support',
        title: 'Orphanage Support',
        subtitle: 'A Home for Every Child',
        paragraph: 'Provide a loving home and holistic care for orphaned children.',
        color: '#F7DC6F'
      }
    ];

    const createdCategories = [];

    for (const catData of mainCategories) {
      // Check if category exists
      let category = await Category.findOne({ name: catData.name });
      
      if (!category) {
        category = await Category.create(catData);
        createdCategories.push(category);
      }
    }

    res.json({
      success: true,
      message: `Categories initialized. Created: ${createdCategories.length}`,
      created: createdCategories
    });
  } catch (error) {
    console.error('Initialize categories error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add subcategory to category
// @route   POST /api/categories/:categoryId/subcategories
// @access  Private/Admin
const addSubcategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Subcategory name is required'
      });
    }

    const category = await Category.findById(req.params.categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if subcategory already exists
    const existingSubcategory = category.subcategories.find(
      sub => sub.slug === slugify(name, { lower: true })
    );

    if (existingSubcategory) {
      return res.status(400).json({
        success: false,
        message: 'Subcategory already exists'
      });
    }

    const subcategoryData = {
      name: name.trim(),
      slug: slugify(name, { lower: true, strict: true }),
      description: description?.trim(),
      order: category.subcategories.length
    };

    category.subcategories.push(subcategoryData);
    await category.save();

    res.json({
      success: true,
      message: 'Subcategory added successfully',
      subcategory: subcategoryData,
      category
    });
  } catch (error) {
    console.error('Add subcategory error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update subcategory
// @route   PUT /api/categories/:categoryId/subcategories/:subcategoryId
// @access  Private/Admin
const updateSubcategory = async (req, res) => {
  try {
    const { name, description, isActive, order } = req.body;
    const category = await Category.findById(req.params.categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const subcategoryIndex = category.subcategories.findIndex(
      sub => sub._id.toString() === req.params.subcategoryId
    );

    if (subcategoryIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Subcategory not found'
      });
    }

    // Update subcategory
    if (name) {
      category.subcategories[subcategoryIndex].name = name.trim();
      category.subcategories[subcategoryIndex].slug = slugify(name, { lower: true, strict: true });
    }
    
    if (description !== undefined) {
      category.subcategories[subcategoryIndex].description = description?.trim();
    }
    
    if (isActive !== undefined) {
      category.subcategories[subcategoryIndex].isActive = isActive;
    }
    
    if (order !== undefined) {
      category.subcategories[subcategoryIndex].order = order;
    }

    await category.save();

    res.json({
      success: true,
      message: 'Subcategory updated successfully',
      subcategory: category.subcategories[subcategoryIndex]
    });
  } catch (error) {
    console.error('Update subcategory error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete subcategory
// @route   DELETE /api/categories/:categoryId/subcategories/:subcategoryId
// @access  Private/Admin
const deleteSubcategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const subcategoryIndex = category.subcategories.findIndex(
      sub => sub._id.toString() === req.params.subcategoryId
    );

    if (subcategoryIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Subcategory not found'
      });
    }

    // Check if any campaigns are using this subcategory
    const campaignCount = await Campaign.countDocuments({
      'subcategory.slug': category.subcategories[subcategoryIndex].slug
    });

    if (campaignCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete subcategory. ${campaignCount} campaign(s) are using it.`
      });
    }

    // Remove subcategory
    category.subcategories.splice(subcategoryIndex, 1);
    await category.save();

    res.json({
      success: true,
      message: 'Subcategory deleted successfully'
    });
  } catch (error) {
    console.error('Delete subcategory error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update category details
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res) => {
  try {
    const { title, subtitle, paragraph, color, isActive, metaTitle, metaDescription, metaKeywords } = req.body;

    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Update fields
    if (title) category.title = title;
    if (subtitle) category.subtitle = subtitle;
    if (paragraph) category.paragraph = paragraph;
    if (color) category.color = color;
    if (isActive !== undefined) category.isActive = isActive;
    if (metaTitle) category.metaTitle = metaTitle;
    if (metaDescription) category.metaDescription = metaDescription;
    if (metaKeywords) category.metaKeywords = Array.isArray(metaKeywords) 
      ? metaKeywords 
      : metaKeywords.split(',').map(k => k.trim());

    await category.save();

    res.json({
      success: true,
      message: 'Category updated successfully',
      category
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllCategories,
  getCategoryBySlug,
  getCategoryWithSubcategories,
  initializeCategories,
  addSubcategory,
  updateSubcategory,
  deleteSubcategory,
  updateCategory
};