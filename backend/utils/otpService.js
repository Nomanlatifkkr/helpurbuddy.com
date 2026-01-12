const OTP = require('../model/OTP');
const { sendOTPEmail } = require('./emailService');

// Generate 6-digit OTP
exports.generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Create and send OTP
exports.createAndSendOTP = async (email, type = 'register') => {
  try {
    // Delete any existing OTPs for this email and type
    await OTP.deleteMany({ email, type });

    // Generate new OTP
    const otp = this.generateOTP();

    // Create OTP record
    const otpRecord = await OTP.create({
      email,
      otp,
      type,
    });

    // Send OTP via email
    await sendOTPEmail(email, otp, type);

    return {
      success: true,
      message: `OTP sent to ${email}`,
      otpId: otpRecord._id,
    };
  } catch (error) {
    console.error('Create OTP error:', error);
    throw new Error('Failed to create OTP');
  }
};

// Verify OTP
exports.verifyOTP = async (email, otp, type = 'register') => {
  try {
    // Find the latest OTP for this email and type
    const otpRecord = await OTP.findOne({
      email,
      type,
      verified: false,
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return {
        success: false,
        message: 'OTP not found or expired',
      };
    }

    // Check if OTP has expired
    if (otpRecord.expiresAt < new Date()) {
      return {
        success: false,
        message: 'OTP has expired',
      };
    }

    // Check max attempts
    if (otpRecord.attempts >= 5) {
      await OTP.deleteMany({ email, type });
      return {
        success: false,
        message: 'Too many failed attempts. Please request a new OTP',
      };
    }

    // Verify OTP
    if (otpRecord.otp !== otp) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      const attemptsLeft = 5 - otpRecord.attempts;
      return {
        success: false,
        message: `Invalid OTP. ${attemptsLeft} attempts left`,
        attemptsLeft,
      };
    }

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    return {
      success: true,
      message: 'OTP verified successfully',
      otpRecord,
    };
  } catch (error) {
    console.error('Verify OTP error:', error);
    throw new Error('Failed to verify OTP');
  }
};

// Resend OTP
exports.resendOTP = async (email, type = 'register') => {
  try {
    // Delete any existing OTPs
    await OTP.deleteMany({ email, type });

    // Create and send new OTP
    return await this.createAndSendOTP(email, type);
  } catch (error) {
    console.error('Resend OTP error:', error);
    throw new Error('Failed to resend OTP');
  }
};