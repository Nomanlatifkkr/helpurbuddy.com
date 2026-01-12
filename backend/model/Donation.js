const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 10
    },

    category: {
      type: String,
      enum: ['education', 'healthcare', 'stray_dog', 'other'],
      required: true
    },

    name: {
      type: String,
      required: true
    },

    email: {
      type: String,
      required: true
    },

    mobile: {
      type: String,
      required: true
    },

    isAnonymous: {
      type: Boolean,
      default: false
    },

    status: {
      type: String,
      enum: ['pending', 'paid', 'accepted', 'completed', 'failed', 'cancelled'],
      default: 'pending'
    },

    trackingId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },

    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,

    impactDetails: {
      description: String,
      livesImpacted: Number
    },

    beneficiary: {
      name: String,
      location: String,
      age: Number,
      details: String,
      assignedDate: Date
    },

    images: [
      {
        url: String,
        caption: String,
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    receiptUrl: String,
    taxCertificateNo: String,
    notes: String,

    isTaxReceiptGenerated: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// =======================================
// PRE-SAVE HOOK
// =======================================
donationSchema.pre('save', async function () {
  // Generate trackingId only when payment is successful
  if (!this.trackingId && this.status === 'paid') {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    let unique = false;
    let trackingId;

    while (!unique) {
      const random = Math.floor(1000 + Math.random() * 9000);
      trackingId = `DON${year}${month}${day}${random}`;

      const exists = await this.constructor.findOne({ trackingId });
      if (!exists) unique = true;
    }

    this.trackingId = trackingId;
  }

  // Impact calculation
  if (
    (this.isModified('amount') || this.isModified('category')) &&
    this.status === 'paid'
  ) {
    const livesImpacted = Math.ceil(this.amount / 100);

    let description = 'Your donation is making a difference!';

    if (this.category === 'education') {
      description = `Your donation will provide education to ${livesImpacted} child(ren).`;
    } else if (this.category === 'healthcare') {
      description = `Your donation will provide healthcare to ${livesImpacted} person(s).`;
    } else if (this.category === 'stray_dog') {
      description = `Your donation will feed and care for ${livesImpacted} stray animal(s).`;
    }

    this.impactDetails = { description, livesImpacted };
  }
});

// =======================================
// INDEXES (NO DUPLICATES)
// =======================================
donationSchema.index({ user: 1, createdAt: -1 });
donationSchema.index({ status: 1 });
donationSchema.index({ createdAt: -1 });
donationSchema.index({ trackingId: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Donation', donationSchema);
