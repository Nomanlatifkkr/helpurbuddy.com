const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

/* =====================================================
   CLOUDINARY STORAGE
===================================================== */
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const isVideo = file.mimetype.startsWith('video/');

    return {
      folder: 'settings',
      resource_type: isVideo ? 'video' : 'image',
      allowed_formats: isVideo
        ? ['mp4', 'webm', 'ogg']
        : ['jpg', 'jpeg', 'png', 'webp', 'gif'],

      transformation: isVideo
        ? undefined
        : [{ width: 1600, height: 1600, crop: 'limit' }],

      public_id: `settings-${file.fieldname}-${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 8)}`
    };
  }
});

/* =====================================================
   FILE FILTER
===================================================== */
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    // Images
    'image/jpeg',
    'image/png',
    'image/jpg',
    'image/webp',
    'image/gif',
    // Videos
    'video/mp4',
    'video/webm',
    'video/ogg'
  ];

  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new Error('Only image and video files are allowed'), false);
  }

  cb(null, true);
};

/* =====================================================
   BASE MULTER
===================================================== */
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB
  }
});

/* =====================================================
   ERROR HANDLER
===================================================== */
const errHandler = (res, next) => err => {
  if (err) {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File too large. Max size is 100MB'
        });
      }
    }

    return res.status(400).json({
      success: false,
      message: err.message || 'Settings upload error'
    });
  }

  next();
};

/* =====================================================
   ROUTE-SPECIFIC UPLOADERS
===================================================== */

// Banner image / video
const uploadBannerMedia = (req, res, next) => {
  upload.fields([
    { name: 'bannerImage', maxCount: 1 },
    { name: 'bannerVideo', maxCount: 1 }
  ])(req, res, errHandler(res, next));
};

// Update all settings
const uploadAllSettingsFiles = (req, res, next) => {
  upload.fields([
    { name: 'bannerImage', maxCount: 1 },
    { name: 'bannerVideo', maxCount: 1 }
  ])(req, res, errHandler(res, next));
};

/* =====================================================
   DELETE FILE FROM CLOUDINARY
===================================================== */
const deleteSettingsFile = async (publicId, resourceType = 'image') => {
  if (!publicId) return false;

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true
    });

    return result.result === 'ok';
  } catch (error) {
    console.error('Cloudinary delete error:', error.message);
    return false;
  }
};

module.exports = {
  uploadBannerMedia,
  uploadAllSettingsFiles,
  deleteSettingsFile
};