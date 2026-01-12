const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    queue: {
      type: String,
      enum: ['Donor Support', 'Technical Support', 'General Inquiry', 'Billing Issue'],
      default: 'Donor Support'
    },

    summary: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    attachments: [
      {
        publicId: {
          type: String,
          required: true
        },
        url: {
          type: String,
          required: true
        },
        originalName: String,
        size: Number,
        mimetype: String,
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved', 'closed'],
      default: 'open'
    },

    adminComments: [
      {
        comment: String,
        commentedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        createdAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    referenceNumber: {
      type: String,
      unique: true,
      index: true
    }
  },
  { timestamps: true }
);

// Generate reference number
ticketSchema.pre('save', function () {
  if (!this.referenceNumber) {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0');
    this.referenceNumber = `TKT-${timestamp}${random}`;
  }
});

module.exports = mongoose.model('Ticket', ticketSchema);