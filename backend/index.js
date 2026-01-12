const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors');
const multer = require('multer');

// Load environment variables
dotenv.config();

// Import admin setup and database fix
const donationRoute = require('./Routes/donationRoutes');
const campaignDonationRoutes = require('./Routes/campaignDonationRoutes');
const ensureAdminExists = require('./scripts/seedAdmin');
const fixDatabaseIssues = require('./scripts/fixDatabase');

// Import Cloudinary utility
const cloudinaryUtils = require('./utils/cloudinary');

// Import Routes
const donorRoutes = require('./Routes/donorRoutes');
const contactRoutes = require('./Routes/contactRoutes');
const authRoutes = require('./Routes/authRoutes');
const categoryRoutes = require('./Routes/categoryRoutes');
const campaignRoutes = require('./Routes/campaignRoutes');
const volunteerRoutes = require('./Routes/volunteerRoutes');
const ticketRoutes = require('./Routes/ticketRoutes');
const galleryRoutes = require('./Routes/galleryRoutes');
const jobRoutes = require('./Routes/jobRoutes');
const applicationRoutes = require('./Routes/applicationRoutes');
const bugRoutes = require('./Routes/bugReportRoutes');
const settingsRoutes = require('./Routes/settingsRoutes');


const app = express();
const PORT = process.env.PORT || 5000;

/* ===============================
   MULTER CONFIGURATION (Local temporary storage)
================================ */
// Configure multer for temporary file storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, '/tmp/'); // Use system temp directory
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for multer
const fileFilter = (req, file, cb) => {
  const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
  const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/ogg'];
  const allowedDocumentTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  
  const allAllowedTypes = [...allowedImageTypes, ...allowedVideoTypes, ...allowedDocumentTypes];
  
  if (allAllowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, videos and documents are allowed.'), false);
  }
};

// Create multer upload instance
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max
  },
  fileFilter: fileFilter
});

// Make upload middleware and cloudinary utils available to routes
app.locals.upload = upload;
app.locals.cloudinaryUtils = cloudinaryUtils;

/* ===============================
   MIDDLEWARE
================================ */
const allowedOrigins = [
  process.env.VITE_REACT, 
  process.env.NEXTJS,
  'http://localhost:3000'
];

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

// File upload test endpoint using Cloudinary
app.post('/api/upload-test', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    let uploadResult;
    
    // Check file type and upload accordingly
    const fileMime = req.file.mimetype;
    
    if (fileMime.startsWith('image/')) {
      uploadResult = await cloudinaryUtils.uploadImage(req.file.path);
    } else if (fileMime.startsWith('video/')) {
      uploadResult = await cloudinaryUtils.uploadVideo(req.file.path);
    } else {
      // For documents, use image upload with auto resource type
      uploadResult = await cloudinaryUtils.uploadImage(req.file.path, 'elpurbuddy/documents');
    }

    if (!uploadResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to upload to Cloudinary',
        error: uploadResult.message
      });
    }

    res.json({
      success: true,
      message: 'File uploaded successfully to Cloudinary',
      data: {
        url: uploadResult.url,
        public_id: uploadResult.public_id,
        format: uploadResult.format,
        size: uploadResult.bytes,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading file',
      error: error.message
    });
  }
});

// Multiple file upload test endpoint
app.post('/api/upload-multiple-test', upload.array('files', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    const uploadPromises = req.files.map(async (file) => {
      let uploadResult;
      const fileMime = file.mimetype;
      
      if (fileMime.startsWith('image/')) {
        uploadResult = await cloudinaryUtils.uploadImage(file.path);
      } else if (fileMime.startsWith('video/')) {
        uploadResult = await cloudinaryUtils.uploadVideo(file.path);
      } else {
        uploadResult = await cloudinaryUtils.uploadImage(file.path, 'elpurbuddy/documents');
      }

      return {
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        uploadResult: uploadResult
      };
    });

    const results = await Promise.all(uploadPromises);

    res.json({
      success: true,
      message: 'Files uploaded successfully',
      files: results.map(result => ({
        name: result.originalName,
        type: result.mimetype,
        size: result.size,
        url: result.uploadResult.url || null,
        success: result.uploadResult.success || false,
        error: result.uploadResult.message || null
      }))
    });
  } catch (error) {
    console.error('Multiple upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading files',
      error: error.message
    });
  }
});

// Serve static files (if you still need local storage for some files)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

/* ===============================
   DATABASE CONNECTION
================================ */
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/Donation';
    console.log(`🔗 Connecting to MongoDB: ${mongoURI}`);
    
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Run database fixes
    await fixDatabaseIssues();
    
    // Create admin user if not exists
    await ensureAdminExists();
    
  } catch (err) {
    console.error(`❌ MongoDB Connection Error: ${err.message}`);
    if (err.name === 'MongoNetworkError') {
      console.error('💡 Tip: Make sure MongoDB is running locally or check your MongoDB Atlas connection string.');
      console.error('💡 For local MongoDB: Run "mongod" in terminal or start MongoDB service.');
    }
    process.exit(1);
  }
};

// Connect to MongoDB
connectDB();

// Handle MongoDB connection events
mongoose.connection.on('connected', () => {
  console.log('✅ MongoDB connection established');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️ MongoDB connection disconnected');
  setTimeout(() => connectDB(), 5000);
});

// Handle application termination
process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    console.log('👋 MongoDB connection closed through app termination');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error closing MongoDB connection:', err);
    process.exit(1);
  }
});

/* ===============================
   ROUTES
================================ */
app.use('/api/settings', settingsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/campaign-donations', campaignDonationRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/application', applicationRoutes);
app.use('/api/bug', bugRoutes);
app.use('/api/ticket', ticketRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/donations', donationRoute);
app.use('/api/categories', categoryRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/donors', donorRoutes);


/* ===============================
   UTILITY MIDDLEWARE FUNCTIONS
================================ */

// Middleware to handle single file upload with Cloudinary
const handleFileUpload = (fieldName, folder = 'elpurbuddy/donations') => {
  return [
    upload.single(fieldName),
    async (req, res, next) => {
      try {
        if (!req.file) {
          return next();
        }

        let uploadResult;
        const fileMime = req.file.mimetype;
        
        if (fileMime.startsWith('image/')) {
          uploadResult = await cloudinaryUtils.uploadImage(req.file.path, folder);
        } else if (fileMime.startsWith('video/')) {
          uploadResult = await cloudinaryUtils.uploadVideo(req.file.path, folder + '/videos');
        } else {
          uploadResult = await cloudinaryUtils.uploadImage(req.file.path, folder + '/documents');
        }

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
          height: uploadResult.height
        };

        next();
      } catch (error) {
        console.error('File upload middleware error:', error);
        return res.status(500).json({
          success: false,
          message: 'Error processing file upload',
          error: error.message
        });
      }
    }
  ];
};

// Middleware to handle multiple file uploads with Cloudinary
const handleMultipleFileUpload = (fieldName, maxCount = 10, folder = 'elpurbuddy/donations') => {
  return [
    upload.array(fieldName, maxCount),
    async (req, res, next) => {
      try {
        if (!req.files || req.files.length === 0) {
          return next();
        }

        const uploadResults = [];
        
        for (const file of req.files) {
          let uploadResult;
          const fileMime = file.mimetype;
          
          if (fileMime.startsWith('image/')) {
            uploadResult = await cloudinaryUtils.uploadImage(file.path, folder);
          } else if (fileMime.startsWith('video/')) {
            uploadResult = await cloudinaryUtils.uploadVideo(file.path, folder + '/videos');
          } else {
            uploadResult = await cloudinaryUtils.uploadImage(file.path, folder + '/documents');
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
            error: uploadResult.message
          });
        }

        // Attach Cloudinary results to request object
        req.cloudinaryResults = uploadResults;
        next();
      } catch (error) {
        console.error('Multiple file upload middleware error:', error);
        return res.status(500).json({
          success: false,
          message: 'Error processing multiple file uploads',
          error: error.message
        });
      }
    }
  ];
};

// Make utility middleware functions available globally
app.locals.handleFileUpload = handleFileUpload;
app.locals.handleMultipleFileUpload = handleMultipleFileUpload;

/* ===============================
   ADMIN API INFO ENDPOINT
================================ */
app.get('/api/admin/info', (req, res) => {
  res.json({
    success: true,
    message: 'Admin API is running 🚀',
    version: '1.0.0',
    timestamp: new Date(),
    cloudinary: {
      configured: !!process.env.CLOUDINARY_CLOUD_NAME,
      folder: 'elpurbuddy/donations'
    },
    endpoints: {
      volunteers: 'GET /api/volunteers',
      tickets: 'GET /api/ticket',
      bugs: 'GET /api/bug',
      applications: 'GET /api/application',
      uploadTest: 'POST /api/upload-test',
      multipleUploadTest: 'POST /api/upload-multiple-test'
    }
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Donation API is running 🚀',
    version: '1.0.0',
    timestamp: new Date(),
    endpoints: {
      auth: '/api/auth',
      volunteers: '/api/volunteers',
      categories: '/api/categories',
      campaigns: '/api/campaigns',
      gallery: '/api/gallery',
      jobs: '/api/jobs',
      tickets: '/api/ticket',
      bugs: '/api/bug',
      applications: '/api/application',
      donations: '/api/donations',
      donors: '/api/donors',
      contact: '/api/contact'
    },
    storage: {
      type: 'Cloudinary',
      status: process.env.CLOUDINARY_CLOUD_NAME ? 'configured' : 'not configured',
      maxFileSize: '50MB'
    },
    health: {
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      uptime: process.uptime()
    }
  });
});

// API status endpoint
app.get('/api/status', (req, res) => {
  res.json({
    success: true,
    status: 'operational',
    uptime: process.uptime(),
    timestamp: new Date(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    cloudinary: !!process.env.CLOUDINARY_CLOUD_NAME ? 'configured' : 'not configured'
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  const healthcheck = {
    uptime: process.uptime(),
    message: 'OK',
    timestamp: Date.now(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    cloudinary: !!process.env.CLOUDINARY_CLOUD_NAME ? 'configured' : 'not configured'
  };
  res.status(200).json(healthcheck);
});

/* ===============================
   404 HANDLER
================================ */
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    message: 'Endpoint not found',
    path: req.path
  });
});

/* ===============================
   ERROR HANDLING MIDDLEWARE
================================ */
app.use((err, req, res, next) => {
  console.error('🚨 Server Error:', err.stack || err);
  
  // Handle multer errors
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size is too large. Maximum size is 50MB.',
        error: err.message
      });
    }
    return res.status(400).json({
      success: false,
      message: 'File upload error',
      error: err.message
    });
  }

  // Handle file type errors
  if (err.message && err.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: 'Invalid file type. Only images, videos and documents are allowed.',
      error: err.message
    });
  }

  res.status(500).json({ 
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

/* ===============================
   START SERVER
================================ */
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}`);
  console.log(`🔗 Admin Info: http://localhost:${PORT}/api/admin/info`);
  console.log(`🔗 API Status: http://localhost:${PORT}/api/status`);
  console.log(`🔗 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`📊 Database: ${process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/Donation'}`);
  console.log(`☁️  Cloudinary: ${process.env.CLOUDINARY_CLOUD_NAME ? 'Configured' : 'Not configured'}`);
  console.log('🎯 Available routes:');
  console.log('   /api/volunteers - Volunteer management');
  console.log('   /api/auth - Authentication');
  console.log('   /api/donors - Donor management');
  console.log('   /api/upload-test - File upload test');
  console.log('   /api/upload-multiple-test - Multiple file upload test');
});

