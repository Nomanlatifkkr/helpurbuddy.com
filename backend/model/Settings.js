const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    /* =========================
       WEBSITE BANNER
    ========================== */
    banner: {
      image: {
        publicId: {
          type: String,
          default: null
        },
        url: {
          type: String,
          default: null
        }
      },

      video: {
        publicId: {
          type: String,
          default: null
        },
        url: {
          type: String,
          default: null
        },
        format: {
          type: String,
          default: null
        },
        duration: {
          type: Number,
          default: null
        }
      },

      externalVideoUrl: {
        type: String,
        default: ''
      },

      title: {
        type: String,
        default: 'Welcome to Our Website'
      },

      description: {
        type: String,
        default: 'Discover amazing features and services'
      },

      altText: {
        type: String,
        default: 'Website hero banner'
      },

      isActive: {
        type: Boolean,
        default: true
      },

      mediaType: {
        type: String,
        enum: ['image', 'uploaded-video', 'external-video'],
        default: 'image'
      }
    },

    /* =========================
       SOCIAL LINKS
    ========================== */
    socialLinks: {
      facebook: { type: String, default: '' },
      twitter: { type: String, default: '' },
      instagram: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      youtube: { type: String, default: '' }
    },

    /* =========================
       SEO SETTINGS
    ========================== */
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
      metaKeywords: { type: String, default: '' },
      googleAnalyticsId: { type: String, default: '' }
    },

    /* =========================
       UPDATED BY
    ========================== */
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

/* =====================================================
   STATIC METHOD: ALWAYS RETURN SINGLE SETTINGS DOCUMENT
===================================================== */
settingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

/* =====================================================
   POST SAVE HOOK: ENSURE ONLY ONE DOCUMENT EXISTS
===================================================== */
settingsSchema.post('save', async function () {
  const Settings = mongoose.model('Settings');
  const count = await Settings.countDocuments();

  if (count > 1) {
    const docs = await Settings.find().sort({ createdAt: -1 });
    for (let i = 1; i < docs.length; i++) {
      await Settings.findByIdAndDelete(docs[i]._id);
    }
  }
});

module.exports = mongoose.model('Settings', settingsSchema);