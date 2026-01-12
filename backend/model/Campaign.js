const mongoose = require('mongoose');

/* ---------------- SUB SCHEMAS ---------------- */

const packageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  description: String,
  price: { type: Number, default: 0 },
  icon: String,
  features: [String],
  isActive: { type: Boolean, default: true },
  requiresUpload: { type: Boolean, default: false },
  uploadType: { type: String, enum: ['image', 'video', 'text'], default: 'image' },
  maxSize: { type: Number, default: 5 },
  allowedFormats: [String],
  order: { type: Number, default: 0 }
});

const addOnSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  icon: String,
  image: String,
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
});

const donorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  amount: { type: Number, required: true },
  donatedAt: { type: Date, default: Date.now },
  anonymous: { type: Boolean, default: false },
  email: String,
  phone: String
});

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: String,
  altText: String,
  caption: String,
  order: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false }
});

/* ---------------- MAIN SCHEMA ---------------- */

const campaignSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true },

    category: {
      id: String,
      name: { type: String, required: true },
      slug: String,
      icon: String,
      color: String,
      isActive: { type: Boolean, default: true }
    },

    subCategory: {
      name: { type: String, required: true },
      slug: { type: String, required: true, unique: true },
      basePrice: { type: Number, required: true }
    },

    shortDescription: { type: String, required: true },
    longDescription: String,

    featuredImage: {
      url: String,
      publicId: String,
      altText: String
    },

    images: [imageSchema],

    basePrice: { type: Number, required: true },
    unit: { type: String, default: '/Child' },
    currency: { type: String, default: 'INR' },

    packages: [packageSchema],
    addOns: [addOnSchema],

    targetAmount: Number,
    raisedAmount: { type: Number, default: 0 },
    donorCount: { type: Number, default: 0 },

    likes: { type: Number, default: 0 },
    likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    status: {
      type: String,
      enum: ['draft', 'active', 'paused', 'completed'],
      default: 'draft'
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },

    views: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    trending: { type: Boolean, default: false },
    order: { type: Number, default: 0 },

    keywords: [String],
    metaTitle: String,
    metaDescription: String,
    highlights: [String],

    settings: {
      allowCustomAmount: { type: Boolean, default: true },
      allowMultiplePackages: { type: Boolean, default: true },
      requireServiceDate: { type: Boolean, default: true },
      requireParcelName: { type: Boolean, default: true },
      showQRCode: { type: Boolean, default: true },
      defaultCountry: { type: String, default: 'India' },
      defaultCountryCode: { type: String, default: '+91' }
    },

    recentDonors: [donorSchema],
    lastDonationAt: Date
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

/* ---------------- VIRTUALS ---------------- */

campaignSchema.virtual('progressPercentage').get(function () {
  if (!this.targetAmount) return 0;
  return Math.min(100, Math.round((this.raisedAmount / this.targetAmount) * 100));
});

campaignSchema.virtual('remainingAmount').get(function () {
  return Math.max(0, (this.targetAmount || 0) - this.raisedAmount);
});

campaignSchema.virtual('formattedPrice').get(function () {
  return `₹${this.basePrice}${this.unit}`;
});

/* ---------------- PRE SAVE HOOK ---------------- */

campaignSchema.pre('save', function () {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
      .trim();
  }

  if (this.category?.name && !this.category.slug) {
    this.category.slug = this.category.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  }

  if (this.subCategory?.name && !this.subCategory.slug) {
    this.subCategory.slug = this.subCategory.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  }

  if (this.category && !this.category.id) {
    this.category.id = this.category.slug;
  }
});

/* ---------------- VALIDATION HOOK (FIXED) ---------------- */

campaignSchema.pre('validate', async function () {
  if (this.isNew || this.isModified('subCategory.slug')) {
    const Campaign = mongoose.model('Campaign');

    const exists = await Campaign.findOne({
      'subCategory.slug': this.subCategory.slug,
      _id: { $ne: this._id }
    });

    if (exists) {
      const error = new Error(
        'A campaign already exists for this subcategory. Each subcategory can have only one campaign.'
      );
      error.code = 'DUPLICATE_SUBCATEGORY';
      throw error; // ✅ FIX
    }
  }
});

/* ---------------- INDEXES ---------------- */

campaignSchema.index({ slug: 1 }, { unique: true });
campaignSchema.index({ 'subCategory.slug': 1 }, { unique: true });
campaignSchema.index({ status: 1 });
campaignSchema.index({ 'category.slug': 1 });
campaignSchema.index({ featured: 1 });
campaignSchema.index({ trending: 1 });
campaignSchema.index({ likes: -1 });
campaignSchema.index({ createdAt: -1 });
campaignSchema.index({ basePrice: 1 });

module.exports = mongoose.model('Campaign', campaignSchema);
