const mongoose = require('mongoose');

const bugSchema = new mongoose.Schema(
  {
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    title: {
      type: String,
      required: [true, 'Bug title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },

    description: {
      type: String,
      required: [true, 'Bug description is required'],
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
        uploadedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        }
      }
    ],

    status: {
      type: String,
      enum: ['pending', 'in_progress', 'resolved', 'closed'],
      default: 'pending'
    },

    adminComments: [
      {
        comment: {
          type: String,
          required: true
        },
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
  {
    timestamps: true
  }
);

bugSchema.pre('save', function () {
  if (!this.referenceNumber) {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    this.referenceNumber = `BUG-${timestamp}${random}`;
  }
});

module.exports = mongoose.model('Bug', bugSchema);