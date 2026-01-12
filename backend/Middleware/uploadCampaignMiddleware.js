const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Ensure upload directories exist
const createUploadDirs = () => {
  const baseDir = path.join(__dirname, '../uploads');
  const dirs = [
    path.join(baseDir, 'campaigns/images'),
    path.join(baseDir, 'campaigns/banners'),
    path.join(baseDir, 'campaigns/gallery'),
    path.join(baseDir, 'donations/media'), // ADDED: for donation media
    path.join(baseDir, 'donations/user-uploads'), // ADDED: for user uploads
  ];
  
  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

createUploadDirs();

// Configure storage for campaign images
const campaignStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    let dest = 'campaigns/images';
    if (file.fieldname === 'banner') {
      dest = 'campaigns/banners';
    } else if (file.fieldname === 'gallery' || file.fieldname.startsWith('gallery[')) {
      dest = 'campaigns/gallery';
    }
    cb(null, path.join(__dirname, '../uploads', dest));
  },
  filename: function (req, file, cb) {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    const filename = `${file.fieldname}-${uniqueId}${ext}`;
    cb(null, filename);
  }
});

// Configure storage for donation media
const donationMediaStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    let dest = 'donations/media';
    if (req.body.uploadedByUser === 'true') {
      dest = 'donations/user-uploads';
    }
    cb(null, path.join(__dirname, '../uploads', dest));
  },
  filename: function (req, file, cb) {
    const uniqueId = uuidv4();
    const ext = path.extname(file.originalname);
    const filename = `donation-${Date.now()}-${uniqueId}${ext}`;
    cb(null, filename);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedImageTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'image/gif'];
  const allowedVideoTypes = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/webm'];
  
  if (file.fieldname === 'media' || file.fieldname === 'image') {
    if (req.body.mediaType === 'video') {
      if (allowedVideoTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Only video files are allowed (mp4, mpeg, mov, webm)'), false);
      }
    } else {
      if (allowedImageTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Only image files are allowed (jpeg, png, jpg, webp, gif)'), false);
      }
    }
  } else {
    if (allowedImageTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed (jpeg, png, jpg, webp, gif)'), false);
    }
  }
};

// Create multer instances
const uploadCampaignImages = multer({
  storage: campaignStorage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  }
}).fields([
  { name: 'image', maxCount: 1 },
  { name: 'banner', maxCount: 1 },
  { name: 'gallery', maxCount: 10 }
]);

const handleCampaignFileUpload = (fieldName) => {
  return multer({
    storage: donationMediaStorage,
    fileFilter: fileFilter,
    limits: {
      fileSize: 50 * 1024 * 1024, // 50MB for videos
    }
  }).single(fieldName);
};

// Middleware to handle upload errors
const handleCampaignUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 10MB for images, 50MB for videos'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected file field'
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message
    });
  } else if (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  next();
};

// Helper function to get public URL
const getPublicUrl = (filePath) => {
  if (!filePath) return '';
  
  // Extract the relative path after uploads/
  if (filePath.includes('uploads/')) {
    return `/${filePath.split('uploads/')[1]}`;
  }
  
  return `/uploads/${filePath}`;
};

// Helper function to delete file
const deleteFile = (filePath) => {
  try {
    if (!filePath) return;
    
    // Construct full path
    let fullPath;
    if (filePath.startsWith('/')) {
      // Remove leading slash and prepend uploads directory
      fullPath = path.join(__dirname, '../uploads', filePath.substring(1));
    } else if (filePath.includes('uploads/')) {
      fullPath = path.join(__dirname, '..', filePath);
    } else {
      fullPath = path.join(__dirname, '../uploads', filePath);
    }
    
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      console.log(`Deleted file: ${fullPath}`);
    }
  } catch (error) {
    console.error('Error deleting file:', error);
  }
};

module.exports = {
  uploadCampaignImages,
  handleCampaignFileUpload,
  handleCampaignUploadError,
  getPublicUrl,
  deleteFile
};