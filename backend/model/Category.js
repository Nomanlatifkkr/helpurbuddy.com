const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  // Main Category (Fixed from enum)
  name: {
    type: String,
    required: [true, 'Category name is required'],
    unique: true,
    trim: true,
    enum: [
      'Food Support',
      'Child Care',
      'Education',
      'Healthcare Support',
      'Animal Welfare',
      'Community Development',
      'Special Events',
      'Orphanage Support'
    ]
  },
  
  // SEO friendly slug
  slug: {
    type: String,
    required: [true, 'Slug is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  
  // Subcategories (Dynamic, managed by admin)
  subcategories: [{
    name: {
      type: String,
      required: [true, 'Subcategory name is required'],
      trim: true
    },
    slug: {
      type: String,
      required: [true, 'Subcategory slug is required'],
      lowercase: true,
      trim: true
    },
    description: String,
    isActive: {
      type: Boolean,
      default: true
    },
    order: {
      type: Number,
      default: 0
    },
    _id: false
  }],
  
  // Display properties
  title: String,
  subtitle: String,
  paragraph: String,
  image: String,
  icon: String,
  color: String,
  
  // Stats for frontend display
  stats: {
    totalCampaigns: {
      type: Number,
      default: 0
    },
    totalRaised: {
      type: Number,
      default: 0
    },
    totalDonors: {
      type: Number,
      default: 0
    }
  },
  
  // SEO Metadata
  metaTitle: String,
  metaDescription: String,
  metaKeywords: [String],
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
categorySchema.index({ slug: 1 });
categorySchema.index({ isActive: 1 });
categorySchema.index({ 'subcategories.slug': 1 });

// Update timestamp on save
categorySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Category', categorySchema);