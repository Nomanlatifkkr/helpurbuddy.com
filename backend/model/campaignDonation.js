const mongoose = require('mongoose');

/* =========================
   TRACKING HISTORY SCHEMA
========================= */
const trackingHistorySchema = new mongoose.Schema({
  step: { type: Number, required: true },
  status: {
    type: String,
    enum: [
      'Donation Placed',
      'Payment Completed',
      'Campaign Processing',
      'Media Uploaded',
      'Transferred to Beneficiary',
      'Donation Completed'
    ],
    required: true
  },
  description: { type: String, required: true },
  date: { type: Date, default: Date.now },
  updatedBy: { type: String, default: 'system' }
});

/* =========================
   MEDIA SCHEMA
========================= */
const mediaSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['image', 'video', 'certificate', 'user_photo'],
    required: true
  },
  url: { type: String, required: true },
  publicId: String,
  uploadedAt: { type: Date, default: Date.now },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  caption: String,
  size: Number,
  format: String,
  thumbnailUrl: String,
  uploadedByUser: { type: Boolean, default: false }
});

/* =========================
   PACKAGE SCHEMA
========================= */
const selectedPackageSchema = new mongoose.Schema({
  packageId: { type: mongoose.Schema.Types.ObjectId },
  packageName: { type: String, required: true },
  packagePrice: { type: Number, default: 0 },
  mediaType: {
    type: String,
    enum: ['image', 'video', 'both', 'certificate', 'custom', 'user_photo'],
    required: true
  },
  description: String,
  quantity: { type: Number, default: 1 },
  userMediaUploaded: { type: Boolean, default: false }
});

/* =========================
   ADDON SCHEMA
========================= */
const selectedAddonSchema = new mongoose.Schema({
  addonId: { type: mongoose.Schema.Types.ObjectId },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: String
});

/* =========================
   MAIN CAMPAIGN DONATION
========================= */
const campaignDonationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  userPhone: String,

  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
  campaignTitle: { type: String, required: true },
  campaignSlug: { type: String, required: true },

  baseAmount: { type: Number, required: true, min: 1 },
  count: { type: Number, default: 1 },
  totalAmount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },

  selectedPackages: [selectedPackageSchema],
  selectedAddons: [selectedAddonSchema],
  packageTotal: { type: Number, default: 0 },
  addonTotal: { type: Number, default: 0 },

  mediaRequirements: {
    requiresImage: { type: Boolean, default: false },
    requiresVideo: { type: Boolean, default: false },
    requiresCertificate: { type: Boolean, default: false },
    requiresUserPhoto: { type: Boolean, default: false },
    userUploadRequired: { type: Boolean, default: false }
  },

  uploadedMedia: [mediaSchema],

  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },

  trackingId: { type: String, unique: true, sparse: true },
  currentStatus: {
    type: String,
    enum: [
      'Donation Placed',
      'Payment Completed',
      'Campaign Processing',
      'Media Uploaded',
      'Transferred to Beneficiary',
      'Donation Completed'
    ],
    default: 'Donation Placed'
  },

  trackingHistory: [trackingHistorySchema],

  emailSent: { type: Boolean, default: false },
  isCompleted: { type: Boolean, default: false },

  // Additional fields
  parcelName: String,
  serviceDate: Date,
  instagramHandle: String,
  customMessage: String,
  isAnonymous: { type: Boolean, default: false },
  deviceInfo: String,
  ipAddress: String,

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

/* =========================
   PRE SAVE (NO next)
========================= */
campaignDonationSchema.pre('save', function () {
  this.updatedAt = Date.now();

  // Generate tracking ID after payment
  if (!this.trackingId && this.paymentStatus === 'paid') {
    const d = new Date();
    const rand = Math.floor(1000 + Math.random() * 9000);
    this.trackingId = `CD${d.getFullYear().toString().slice(-2)}${rand}`;
  }

  // Reset media requirements
  this.mediaRequirements = {
    requiresImage: false,
    requiresVideo: false,
    requiresCertificate: false,
    requiresUserPhoto: false,
    userUploadRequired: false
  };

  // Calculate requirements
  this.selectedPackages.forEach(pkg => {
    if (['image', 'both'].includes(pkg.mediaType)) this.mediaRequirements.requiresImage = true;
    if (['video', 'both'].includes(pkg.mediaType)) this.mediaRequirements.requiresVideo = true;
    if (pkg.mediaType === 'certificate') this.mediaRequirements.requiresCertificate = true;
    if (pkg.mediaType === 'user_photo') this.mediaRequirements.requiresUserPhoto = true;
  });

  // Check if any package requires user upload
  if (this.selectedPackages.some(pkg => pkg.requiresUpload)) {
    this.mediaRequirements.userUploadRequired = true;
  }

  // Totals
  this.packageTotal = this.selectedPackages.reduce(
    (sum, p) => sum + (p.packagePrice || 0) * (p.quantity || 1),
    0
  );

  this.addonTotal = this.selectedAddons.reduce(
    (sum, a) => sum + (a.price || 0),
    0
  );

  this.totalAmount = (this.baseAmount * this.count) + this.packageTotal + this.addonTotal;
});

/* =========================
   INDEXES
========================= */
campaignDonationSchema.index({ userId: 1, createdAt: -1 });
campaignDonationSchema.index({ campaignId: 1, createdAt: -1 });
campaignDonationSchema.index({ trackingId: 1 }, { unique: true, sparse: true });
campaignDonationSchema.index({ paymentStatus: 1 });
campaignDonationSchema.index({ currentStatus: 1 });
campaignDonationSchema.index({ isAnonymous: 1 });

module.exports = mongoose.model('CampaignDonation', campaignDonationSchema);