const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },

  phone: String,

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ['donor', 'volunteer', 'admin'],
    default: 'donor'
  },

  isVerified: {
    type: Boolean,
    default: false
  },

  otp: String,
  otpExpires: Date,

  donationStats: {
    totalDonated: { type: Number, default: 0 },
    donationsCount: { type: Number, default: 0 },
    successfulDonations: { type: Number, default: 0 },
    impactScore: { type: Number, default: 0 },
    livesImpacted: { type: Number, default: 0 }
  },

  monthlyDonations: [
    {
      donationId: mongoose.Schema.Types.ObjectId,
      amount: Number,
      category: String,
      active: Boolean,
      startDate: Date
    }
  ],

  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    country: {
      type: String,
      default: 'India'
    }
  },

  taxDetails: {
    pan: String,
    address: String
  },

  lastLogin: Date,

  createdAt: {
    type: Date,
    default: Date.now
  }
});


// 🔐 HASH PASSWORD BEFORE SAVE (FIXED)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});


// 🔑 COMPARE PASSWORD
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};


// 🔢 GENERATE OTP
userSchema.methods.generateOTP = function () {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = otp;
  this.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
  return otp;
};


// ✅ VERIFY OTP
userSchema.methods.verifyOTP = function (enteredOTP) {
  return (
    this.otp === enteredOTP &&
    this.otpExpires &&
    this.otpExpires > Date.now()
  );
};


// 📊 UPDATE DONATION STATS
userSchema.methods.updateDonationStats = async function (
  donationAmount,
  livesImpacted = 0
) {
  this.donationStats.totalDonated += donationAmount;
  this.donationStats.donationsCount += 1;
  this.donationStats.successfulDonations += 1;
  this.donationStats.livesImpacted += livesImpacted;

  const points = Math.floor(donationAmount / 100);
  this.donationStats.impactScore = Math.min(
    100,
    this.donationStats.impactScore + points
  );

  await this.save();
};


module.exports = mongoose.model('User', userSchema);
