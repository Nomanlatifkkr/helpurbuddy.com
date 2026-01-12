const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true
    },

    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true
    },

    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true
    },

    message: {
      type: String,
      required: [true, 'Case description is required'],
      trim: true
    },

    // User consent for communications
    consent: {
      type: Boolean,
      default: false
    },

    // reCAPTCHA token (optional for now)
    recaptchaToken: {
      type: String,
      required: false,
      default: 'dummy-token'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('ContactMessage', contactMessageSchema);