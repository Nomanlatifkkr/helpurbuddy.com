const multer = require('multer');
const path = require('path');
const cloudinaryUtils = require('../utils/cloudinary');

// Configure multer for temporary file storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, '/tmp/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for campaign donation media
const fileFilter = (req, file, cb) => {
  const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/ogg'];
  const allowedDocumentTypes = ['application/pdf'];
  
  if (
    allowedImageTypes.includes(file.mimetype) ||
    allowedVideoTypes.includes(file.mimetype) ||
    allowedDocumentTypes.includes(file.mimetype)
  ) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Invalid file type. Only images (JPEG, PNG, GIF, WebP), videos (MP4, WebM, OGG), and PDFs are allowed.'
      ),
      false
    );
  }
};

// Create multer instance
const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max
  fileFilter
});

// -----------------------------
// FIXED: Middleware for single file upload (for admin/user media)
// -----------------------------
const handleCampaignFileUpload = () => {
  return [
    upload.single('media'), // Changed from fields to single, expecting 'media' field
    async (req, res, next) => {
      try {
        console.log('Campaign file upload middleware called');
        console.log('Request file:', req.file);
        console.log('Request body:', req.body);
        console.log('Request params:', req.params);

        if (!req.file) {
          console.log('No file uploaded, proceeding to controller');
          return next(); // No file, continue to controller
        }

        console.log('Processing file:', {
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          fieldname: req.file.fieldname
        });

        let uploadResult;
        const fileMime = req.file.mimetype;
        
        // Get media type from request body or determine from file
        const mediaType = req.body.mediaType || 
          (fileMime.startsWith('image/') ? 'image' : 
           fileMime.startsWith('video/') ? 'video' : 'certificate');
        
        const donationId = req.params.id;
        const folder = `campaign-donations/${donationId}/${mediaType}s`;
        
        console.log('Uploading to folder:', folder, 'with mediaType:', mediaType);
        
        if (fileMime.startsWith('image/')) {
          uploadResult = await cloudinaryUtils.uploadImage(req.file.path, folder);
        } else if (fileMime.startsWith('video/')) {
          uploadResult = await cloudinaryUtils.uploadVideo(req.file.path, folder);
        } else if (fileMime === 'application/pdf') {
          uploadResult = await cloudinaryUtils.uploadImage(req.file.path, folder + '/certificates');
        } else {
          return res.status(400).json({
            success: false,
            message: 'Unsupported file type'
          });
        }

        console.log('Cloudinary upload result:', {
          success: uploadResult.success,
          url: uploadResult.url,
          public_id: uploadResult.public_id
        });

        if (!uploadResult.success) {
          return res.status(500).json({
            success: false,
            message: 'Failed to upload file to Cloudinary',
            error: uploadResult.message
          });
        }

        // Attach Cloudinary result to request object
        req.cloudinaryResult = {
          url: uploadResult.url,
          public_id: uploadResult.public_id,
          format: uploadResult.format,
          bytes: uploadResult.bytes,
          width: uploadResult.width,
          height: uploadResult.height,
          thumbnail_url: uploadResult.thumbnail_url,
          mimetype: req.file.mimetype,
          originalname: req.file.originalname,
          size: req.file.size,
          mediaType: mediaType // Add mediaType to result
        };

        console.log('Middleware completed successfully');
        next();
      } catch (error) {
        console.error('Campaign file upload middleware error:', error);
        return res.status(500).json({
          success: false,
          message: 'Error processing file upload',
          error: error.message
        });
      }
    }
  ];
};

// -----------------------------
// Optional: Middleware for multiple file uploads (if needed elsewhere)
// -----------------------------
const handleCampaignMultipleFileUpload = (maxCount = 10) => {
  return [
    upload.array('media', maxCount),
    async (req, res, next) => {
      try {
        if (!req.files || req.files.length === 0) {
          return next();
        }

        const uploadResults = [];
        
        for (const file of req.files) {
          let uploadResult;
          const fileMime = file.mimetype;
          
          // Determine folder based on file type
          const mediaType = req.body.mediaType || (fileMime.startsWith('image/') ? 'image' : 'video');
          const donationId = req.params.id;
          const folder = `campaign-donations/${donationId}/${mediaType}s`;
          
          if (fileMime.startsWith('image/')) {
            uploadResult = await cloudinaryUtils.uploadImage(file.path, folder);
          } else if (fileMime.startsWith('video/')) {
            uploadResult = await cloudinaryUtils.uploadVideo(file.path, folder);
          } else if (fileMime === 'application/pdf') {
            uploadResult = await cloudinaryUtils.uploadImage(file.path, folder + '/certificates');
          } else {
            continue; // Skip unsupported files
          }

          uploadResults.push({
            originalName: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
            success: uploadResult.success,
            url: uploadResult.url,
            public_id: uploadResult.public_id,
            format: uploadResult.format,
            bytes: uploadResult.bytes,
            width: uploadResult.width,
            height: uploadResult.height,
            thumbnail_url: uploadResult.thumbnail_url
          });
        }

        // Attach Cloudinary results to request object
        req.cloudinaryResults = uploadResults;
        next();
      } catch (error) {
        console.error('Campaign multiple file upload middleware error:', error);
        return res.status(500).json({
          success: false,
          message: 'Error processing multiple file uploads',
          error: error.message
        });
      }
    }
  ];
};

module.exports = {
  handleCampaignFileUpload,
  handleCampaignMultipleFileUpload,
  upload
};