const Gallery = require('../model/Gallery');
const { deleteGalleryImage } = require('../Middleware/cloudinaryGalleryMiddleware');

// @desc    Get all gallery items (public access)
// @route   GET /api/gallery
// @access  Public
exports.getAllGallery = async (req, res) => {
  try {
    console.log('📸 Get gallery request received');
    
    const { category, search } = req.query;

    // Build filter
    const filter = {};
    
    if (category) {
      filter.category = category;
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    // Get all gallery items sorted by latest
    const gallery = await Gallery.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    console.log(`✅ Found ${gallery.length} gallery items`);

    res.status(200).json({
      success: true,
      count: gallery.length,
      gallery
    });

  } catch (error) {
    console.error('❌ Get gallery error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to get gallery items',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get gallery categories (public access)
// @route   GET /api/gallery/categories
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    const categories = await Gallery.distinct('category');
    
    res.status(200).json({
      success: true,
      categories
    });

  } catch (error) {
    console.error('❌ Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get categories'
    });
  }
};

// @desc    Get single gallery item (public access)
// @route   GET /api/gallery/:id
// @access  Public
exports.getGalleryItem = async (req, res) => {
  try {
    const galleryItem = await Gallery.findById(req.params.id);

    if (!galleryItem) {
      return res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
    }

    res.status(200).json({
      success: true,
      gallery: galleryItem
    });

  } catch (error) {
    console.error('❌ Get gallery item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get gallery item'
    });
  }
};

// @desc    Create gallery item (admin only)
// @route   POST /api/gallery
// @access  Private/Admin
exports.createGalleryItem = async (req, res) => {
  try {
    console.log('📸 Create gallery item request received');
    console.log('📸 Body:', req.body);
    console.log('📸 File:', req.file ? 'Uploaded' : 'No file');
    
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admin can create gallery items'
      });
    }

    const { title, description, category } = req.body;
    
    // Validation
    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, description and category are required'
      });
    }

    // Check if image is uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Image is required'
      });
    }

    // Create gallery item using Cloudinary file info
    const galleryItem = await Gallery.create({
      title,
      description,
      category,
      imageUrl: req.file.path, // Cloudinary secure_url
      publicId: req.file.filename // Cloudinary public_id
    });

    console.log('✅ Gallery item created successfully');

    res.status(201).json({
      success: true,
      message: 'Gallery item created successfully',
      gallery: galleryItem
    });

  } catch (error) {
    console.error('❌ Create gallery item error:', error.message);
    
    // Clean up uploaded image if error occurred
    if (req.file && req.file.filename) {
      await deleteGalleryImage(req.file.filename);
    }
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create gallery item',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update gallery item (admin only)
// @route   PUT /api/gallery/:id
// @access  Private/Admin
exports.updateGalleryItem = async (req, res) => {
  try {
    console.log('📸 Update gallery item request received');
    console.log('📸 Body:', req.body);
    console.log('📸 File:', req.file ? 'Uploaded' : 'No file');
    
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admin can update gallery items'
      });
    }

    const { title, description, category } = req.body;
    
    const galleryItem = await Gallery.findById(req.params.id);
    
    if (!galleryItem) {
      return res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
    }

    // Update fields
    if (title) galleryItem.title = title;
    if (description) galleryItem.description = description;
    if (category) galleryItem.category = category;

    // Handle image update if new image is uploaded
    if (req.file) {
      // Delete old image from Cloudinary
      if (galleryItem.publicId) {
        await deleteGalleryImage(galleryItem.publicId);
      }

      // Update with new image info from Cloudinary
      galleryItem.imageUrl = req.file.path;
      galleryItem.publicId = req.file.filename;
    }

    await galleryItem.save();

    console.log('✅ Gallery item updated successfully');

    res.status(200).json({
      success: true,
      message: 'Gallery item updated successfully',
      gallery: galleryItem
    });

  } catch (error) {
    console.error('❌ Update gallery item error:', error.message);
    
    // Clean up uploaded image if error occurred
    if (req.file && req.file.filename) {
      await deleteGalleryImage(req.file.filename);
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update gallery item',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete gallery item (admin only)
// @route   DELETE /api/gallery/:id
// @access  Private/Admin
exports.deleteGalleryItem = async (req, res) => {
  try {
    console.log('📸 Delete gallery item request received');
    
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admin can delete gallery items'
      });
    }

    const galleryItem = await Gallery.findById(req.params.id);
    
    if (!galleryItem) {
      return res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
    }

    // Delete image from Cloudinary
    if (galleryItem.publicId) {
      await deleteGalleryImage(galleryItem.publicId);
    }

    await galleryItem.deleteOne();

    console.log('✅ Gallery item deleted successfully');

    res.status(200).json({
      success: true,
      message: 'Gallery item deleted successfully'
    });

  } catch (error) {
    console.error('❌ Delete gallery item error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to delete gallery item',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};