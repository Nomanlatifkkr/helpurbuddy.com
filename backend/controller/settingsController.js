const Settings = require('../model/Settings');
const cloudinary = require('../config/cloudinary');

/* =====================================================
   CLOUDINARY DELETE HELPER
===================================================== */
const deleteCloudinaryFile = async (publicId, resourceType = 'image') => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true
    });
  } catch (error) {
    console.error('Cloudinary delete error:', error.message);
  }
};

/* =====================================================
   GET SETTINGS SECTION
===================================================== */
exports.getSettingsSection = async (req, res) => {
  try {
    const { section } = req.params;
    const settings = await Settings.getSettings();

    // Check if section exists
    if (!settings[section]) {
      return res.status(404).json({
        success: false,
        message: `Section '${section}' not found`
      });
    }

    res.json({
      success: true,
      data: settings[section]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch settings section'
    });
  }
};

/* =====================================================
   GET ALL SETTINGS (ADMIN)
===================================================== */
exports.getSettings = async (req, res) => {
  try {
    const settings = await Settings.getSettings();

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch settings'
    });
  }
};

/* =====================================================
   UPDATE BANNER
===================================================== */
exports.updateBanner = async (req, res) => {
  try {
    const {
      title,
      description,
      altText,
      isActive,
      externalVideoUrl,
      mediaType
    } = req.body;

    const settings = await Settings.getSettings();

    // Update text fields
    if (title !== undefined) settings.banner.title = title;
    if (description !== undefined) settings.banner.description = description;
    if (altText !== undefined) settings.banner.altText = altText;
    if (isActive !== undefined) settings.banner.isActive = isActive;

    /* ===== IMAGE UPLOAD ===== */
    if (req.files?.bannerImage?.[0]) {
      const image = req.files.bannerImage[0];

      // Delete old image if exists
      if (settings.banner.image?.publicId) {
        await deleteCloudinaryFile(settings.banner.image.publicId);
      }

      // Set new image
      settings.banner.image = {
        publicId: image.filename,
        url: image.path
      };

      settings.banner.mediaType = 'image';
      settings.banner.externalVideoUrl = '';
    }

    /* ===== VIDEO UPLOAD ===== */
    if (req.files?.bannerVideo?.[0]) {
      const video = req.files.bannerVideo[0];

      // Delete old video if exists
      if (settings.banner.video?.publicId) {
        await deleteCloudinaryFile(settings.banner.video.publicId, 'video');
      }

      // Set new video
      settings.banner.video = {
        publicId: video.filename,
        url: video.path,
        format: video.format || 'mp4',
        duration: video.duration || null
      };

      settings.banner.externalVideoUrl = '';
      settings.banner.mediaType = 'uploaded-video';
    }

    /* ===== EXTERNAL VIDEO ===== */
    if (mediaType === 'external-video' && externalVideoUrl !== undefined) {
      // Delete uploaded video if exists
      if (settings.banner.video?.publicId) {
        await deleteCloudinaryFile(settings.banner.video.publicId, 'video');
        settings.banner.video = null;
      }

      settings.banner.externalVideoUrl = externalVideoUrl || '';
      settings.banner.mediaType = 'external-video';
    }

    /* ===== CLEANUP BASED ON MEDIA TYPE ===== */
    if (mediaType === 'image') {
      // If switching to image, delete video
      if (settings.banner.video?.publicId) {
        await deleteCloudinaryFile(settings.banner.video.publicId, 'video');
        settings.banner.video = null;
      }
      settings.banner.externalVideoUrl = '';
    }

    settings.updatedBy = req.user.id;
    await settings.save();

    res.json({
      success: true,
      message: 'Banner updated successfully',
      data: settings.banner
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update banner'
    });
  }
};

/* =====================================================
   UPDATE SOCIAL LINKS
===================================================== */
exports.updateSocialLinks = async (req, res) => {
  try {
    const settings = await Settings.getSettings();

    // Update only provided social links
    Object.keys(settings.socialLinks).forEach(key => {
      if (req.body[key] !== undefined) {
        settings.socialLinks[key] = req.body[key];
      }
    });

    settings.updatedBy = req.user.id;
    await settings.save();

    res.json({
      success: true,
      message: 'Social links updated successfully',
      data: settings.socialLinks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update social links'
    });
  }
};

/* =====================================================
   UPDATE SEO SETTINGS
===================================================== */
exports.updateSEOSettings = async (req, res) => {
  try {
    const settings = await Settings.getSettings();

    // Update only provided SEO fields
    Object.keys(settings.seo).forEach(key => {
      if (req.body[key] !== undefined) {
        settings.seo[key] = req.body[key];
      }
    });

    settings.updatedBy = req.user.id;
    await settings.save();

    res.json({
      success: true,
      message: 'SEO settings updated successfully',
      data: settings.seo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update SEO settings'
    });
  }
};

/* =====================================================
   UPDATE ALL SETTINGS
===================================================== */
exports.updateAllSettings = async (req, res) => {
  try {
    const settings = await Settings.getSettings();
    const updates = req.body;
    const files = req.files || {};

    // Update banner
    if (updates.banner) {
      const { title, description, altText, isActive, externalVideoUrl, mediaType } = updates.banner;
      
      if (title !== undefined) settings.banner.title = title;
      if (description !== undefined) settings.banner.description = description;
      if (altText !== undefined) settings.banner.altText = altText;
      if (isActive !== undefined) settings.banner.isActive = isActive;
      if (mediaType !== undefined) settings.banner.mediaType = mediaType;
      
      if (mediaType === 'external-video' && externalVideoUrl !== undefined) {
        settings.banner.externalVideoUrl = externalVideoUrl;
      }
    }

    // Update social links
    if (updates.socialLinks) {
      Object.keys(updates.socialLinks).forEach(key => {
        if (settings.socialLinks[key] !== undefined) {
          settings.socialLinks[key] = updates.socialLinks[key];
        }
      });
    }

    // Update SEO
    if (updates.seo) {
      Object.keys(updates.seo).forEach(key => {
        if (settings.seo[key] !== undefined) {
          settings.seo[key] = updates.seo[key];
        }
      });
    }

    // Handle file uploads
    // Banner Image
    if (files.bannerImage?.[0]) {
      const image = files.bannerImage[0];
      if (settings.banner.image?.publicId) {
        await deleteCloudinaryFile(settings.banner.image.publicId);
      }
      settings.banner.image = {
        publicId: image.filename,
        url: image.path
      };
      settings.banner.mediaType = 'image';
    }

    // Banner Video
    if (files.bannerVideo?.[0]) {
      const video = files.bannerVideo[0];
      if (settings.banner.video?.publicId) {
        await deleteCloudinaryFile(settings.banner.video.publicId, 'video');
      }
      settings.banner.video = {
        publicId: video.filename,
        url: video.path,
        format: video.format || 'mp4',
        duration: video.duration || null
      };
      settings.banner.mediaType = 'uploaded-video';
    }

    settings.updatedBy = req.user.id;
    await settings.save();

    res.json({
      success: true,
      message: 'All settings updated successfully',
      data: settings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update all settings'
    });
  }
};

/* =====================================================
   PUBLIC SETTINGS
===================================================== */
exports.getPublicSettings = async (req, res) => {
  try {
    const settings = await Settings.getSettings();

    res.json({
      success: true,
      data: {
        banner: settings.banner,
        socialLinks: settings.socialLinks,
        seo: {
          metaTitle: settings.seo.metaTitle,
          metaDescription: settings.seo.metaDescription,
          metaKeywords: settings.seo.metaKeywords
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch public settings'
    });
  }
};

/* =====================================================
   RESET SETTINGS
===================================================== */
exports.resetSettings = async (req, res) => {
  try {
    const settings = await Settings.getSettings();

    // Delete all files from Cloudinary
    if (settings.banner.image?.publicId) {
      await deleteCloudinaryFile(settings.banner.image.publicId);
    }

    if (settings.banner.video?.publicId) {
      await deleteCloudinaryFile(settings.banner.video.publicId, 'video');
    }

    // Delete all documents and create new default
    await Settings.deleteMany({});
    const newSettings = await Settings.create({});

    res.json({
      success: true,
      message: 'Settings reset successfully',
      data: newSettings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to reset settings'
    });
  }
};