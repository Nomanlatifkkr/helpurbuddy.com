const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: true,
    },

    dob: {
      type: Date,
      required: true,
    },

    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
    },

    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String },
      pincode: { type: String }
    },

    isBloodDonor: {
      type: Boolean,
      default: false,
    },

    volunteerType: {
      type: String,
      enum: ['Medical', 'Field Work', 'Fund Raising', 'Administration'],
      required: true,
    },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    approvedAt: Date,
    rejectionReason: String,
  },
  { timestamps: true }
);

// Virtual field for age
volunteerSchema.virtual('age').get(function() {
  if (!this.dob) return null;
  const today = new Date();
  const birthDate = new Date(this.dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const month = today.getMonth() - birthDate.getMonth();
  if (month < 0 || (month === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

// Indexes for better performance
volunteerSchema.index({ status: 1 });
volunteerSchema.index({ user: 1 });
volunteerSchema.index({ 'address.city': 1 });
volunteerSchema.index({ volunteerType: 1 });

module.exports = mongoose.model('Volunteer', volunteerSchema);