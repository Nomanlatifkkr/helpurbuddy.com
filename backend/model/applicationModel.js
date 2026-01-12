const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    dob: {
      type: Date,
      required: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
    },
    age: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer-not-to-say'],
    },
    location: {
      type: String,
      required: true,
    },
    qualification: {
      type: String,
      required: true,
    },
    tenthMarks: Number,
    twelfthMarks: Number,
    experience: {
      type: String,
      enum: ['fresher', '1-3', '3-5', '5-10', '10+'],
      required: true,
    },
    currentlyWorking: {
      type: String,
      enum: ['yes', 'no', 'student', 'freelancer'],
      required: true,
    },
    currentCompany: String,
    currentRole: String,
    currentSalary: String,
    noticePeriod: {
      type: String,
      enum: ['immediate', '15-days', '30-days', '60-days', '90-days', 'other'],
    },
    desiredRole: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      required: true,
    },
    motivation: {
      type: String,
      required: true,
    },
    skills: [String],
    photo: {
      path: String,
      filename: String,
    },
    resume: {
      path: String,
      filename: String,
      originalName: String,
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted'],
      default: 'pending',
    },
    applicationId: {
      type: String,
      unique: true,
    },
    notes: String,
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
  },
  { timestamps: true }
);

// Generate unique application ID before saving
applicationSchema.pre('save', async function (next) {
  if (!this.applicationId) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    this.applicationId = `APP-${year}${month}${day}-${randomNum}`;
  }
  next();
});

// Index for faster queries
applicationSchema.index({ email: 1, job: 1 }, { unique: false });
applicationSchema.index({ status: 1 });
applicationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);