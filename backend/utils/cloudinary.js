const cloudinary = require('cloudinary').v2;
require('dotenv').config();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

// Upload image to Cloudinary
const uploadImage = async (filePath, folder = 'elpurbuddy/donations') => {
  try {
    console.log('Uploading image to Cloudinary:', filePath);
    
    // Upload image
    const result = await cloudinary.uploader.upload(filePath, {
      folder: folder,
      resource_type: 'image',
      transformation: [
        { quality: 'auto:good' },
        { fetch_format: 'auto' }
      ]
    });

    console.log('Image uploaded successfully:', result.secure_url);
    
    return {
      success: true,
      url: result.secure_url,
      public_id: result.public_id,
      format: result.format,
      bytes: result.bytes,
      width: result.width,
      height: result.height
    };
  } catch (error) {
    console.error('Cloudinary image upload error:', error);
    return {
      success: false,
      message: error.message
    };
  }
};

// Upload video to Cloudinary
const uploadVideo = async (filePath, folder = 'elpurbuddy/donations/videos') => {
  try {
    console.log('Uploading video to Cloudinary:', filePath);
    
    // Upload video with video resource type
    const result = await cloudinary.uploader.upload(filePath, {
      folder: folder,
      resource_type: 'video',
      chunk_size: 6000000, // 6MB chunks for large videos
      eager: [
        { width: 1280, height: 720, crop: 'scale' },
        { width: 854, height: 480, crop: 'scale' }
      ],
      eager_async: true,
      eager_notification_url: null // No webhook for local development
    });

    console.log('Video uploaded successfully:', result.secure_url);
    
    return {
      success: true,
      url: result.secure_url,
      public_id: result.public_id,
      format: result.format,
      bytes: result.bytes,
      duration: result.duration,
      width: result.width,
      height: result.height,
      video_metadata: result.video_metadata
    };
  } catch (error) {
    console.error('Cloudinary video upload error:', error);
    return {
      success: false,
      message: error.message
    };
  }
};

// Upload multiple images
const uploadMultipleImages = async (filePaths, folder = 'elpurbuddy/donations') => {
  try {
    const uploadPromises = filePaths.map((filePath, index) =>
      uploadImage(filePath, `${folder}/batch_${Date.now()}_${index}`)
    );

    const results = await Promise.all(uploadPromises);
    
    const successfulUploads = results.filter(result => result.success);
    const failedUploads = results.filter(result => !result.success);

    return {
      success: true,
      uploaded: successfulUploads,
      failed: failedUploads,
      total: results.length,
      successful: successfulUploads.length,
      failedCount: failedUploads.length
    };
  } catch (error) {
    console.error('Multiple image upload error:', error);
    return {
      success: false,
      message: error.message
    };
  }
};

// Delete media from Cloudinary
const deleteImage = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    
    return {
      success: result.result === 'ok',
      result: result
    };
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    return {
      success: false,
      message: error.message
    };
  }
};

// Delete video from Cloudinary
const deleteVideo = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'video'
    });
    
    return {
      success: result.result === 'ok',
      result: result
    };
  } catch (error) {
    console.error('Cloudinary video delete error:', error);
    return {
      success: false,
      message: error.message
    };
  }
};

// Generate image URL with transformations
const generateImageUrl = (publicId, transformations = {}) => {
  const defaultTransformations = {
    width: 800,
    height: 600,
    crop: 'fill',
    quality: 'auto',
    fetch_format: 'auto'
  };

  const finalTransformations = { ...defaultTransformations, ...transformations };
  
  return cloudinary.url(publicId, finalTransformations);
};

// Generate video URL with transformations
const generateVideoUrl = (publicId, transformations = {}) => {
  const defaultTransformations = {
    width: 1280,
    height: 720,
    crop: 'scale',
    quality: 'auto'
  };

  const finalTransformations = { ...defaultTransformations, ...transformations };
  
  return cloudinary.url(publicId, {
    ...finalTransformations,
    resource_type: 'video'
  });
};

module.exports = {
  cloudinary,
  uploadImage,
  uploadVideo,
  uploadMultipleImages,
  deleteImage,
  deleteVideo,
  generateImageUrl,
  generateVideoUrl
};