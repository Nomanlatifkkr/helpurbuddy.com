const Volunteer = require('../model/Volunteer');
const User = require('../model/User');
const { sendOTPEmail, sendVolunteerStatusEmail } = require('../utils/emailService');

/* ======================================
   APPLY AS VOLUNTEER
====================================== */
exports.applyVolunteer = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      gender,
      dob,
      bloodGroup,
      street,
      city,
      state,
      pincode,
      isBloodDonor,
      volunteerType,
    } = req.body;

    let user;

    /* -------------------------------
       CASE 1: LOGGED-IN USER
    -------------------------------- */
    if (req.user) {
      user = await User.findById(req.user.id);

      // Check if already has volunteer application
      const existingVolunteer = await Volunteer.findOne({ user: user._id });
      if (existingVolunteer) {
        return res.status(400).json({
          success: false,
          message: 'You already have a volunteer application',
          data: {
            status: existingVolunteer.status,
            applicationId: existingVolunteer._id
          }
        });
      }

      // Update user phone if provided
      if (phone) {
        user.phone = phone;
        await user.save();
      }
    }

    /* -------------------------------
       CASE 2: NEW USER
    -------------------------------- */
    if (!req.user) {
      // Validation
      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Name, email and password are required for new users'
        });
      }

      // Validate email format
      const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid email address'
        });
      }

      // Check if user exists
      let existingUser = await User.findOne({ email });

      if (existingUser && existingUser.isVerified) {
        return res.status(400).json({
          success: false,
          message: 'User already exists. Please login to apply as volunteer'
        });
      }

      if (existingUser && !existingUser.isVerified) {
        // Update existing unverified user
        existingUser.name = name;
        existingUser.phone = phone || existingUser.phone;
        existingUser.password = password;
        user = existingUser;
      } else {
        // Create new user
        user = await User.create({
          name,
          email,
          phone: phone || '',
          password,
          isVerified: false,
          role: 'user'
        });
      }

      // Generate and send OTP
      const otp = user.generateOTP();
      await user.save();
      await sendOTPEmail(email, otp, 'register');

      return res.status(200).json({
        success: true,
        message: 'OTP sent to your email. Please verify to complete volunteer application',
        requiresVerification: true,
        tempData: {
          gender,
          dob,
          bloodGroup,
          street,
          city,
          state,
          pincode,
          isBloodDonor,
          volunteerType,
          email
        }
      });
    }

    /* -------------------------------
       VALIDATE VOLUNTEER DATA
    -------------------------------- */
    const errors = [];
    
    if (!gender) errors.push('Gender is required');
    if (!dob) errors.push('Date of birth is required');
    if (!street) errors.push('Street address is required');
    if (!city) errors.push('City is required');
    if (!volunteerType) errors.push('Volunteer type is required');
    
    // Validate age (must be at least 18)
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    if (age < 18) {
      errors.push('You must be at least 18 years old to volunteer');
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    /* -------------------------------
       CREATE VOLUNTEER APPLICATION
    -------------------------------- */
    const volunteer = await Volunteer.create({
      user: user._id,
      gender,
      dob,
      bloodGroup: bloodGroup || undefined,
      address: {
        street,
        city,
        state: state || undefined,
        pincode: pincode || undefined
      },
      isBloodDonor: isBloodDonor === 'Yes' || isBloodDonor === true,
      volunteerType,
      status: 'pending'
    });

    // Populate user details
    await volunteer.populate('user', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Volunteer application submitted successfully!',
      data: {
        volunteer: {
          id: volunteer._id,
          user: {
            id: volunteer.user._id,
            name: volunteer.user.name,
            email: volunteer.user.email,
            phone: volunteer.user.phone
          },
          gender: volunteer.gender,
          dob: volunteer.dob,
          age: volunteer.age,
          bloodGroup: volunteer.bloodGroup,
          address: volunteer.address,
          isBloodDonor: volunteer.isBloodDonor,
          volunteerType: volunteer.volunteerType,
          status: volunteer.status,
          appliedAt: volunteer.createdAt
        }
      }
    });

  } catch (error) {
    console.error('Volunteer apply error:', error);
    
    // Handle duplicate volunteer application
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Volunteer application already exists for this user'
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to submit volunteer application',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/* ======================================
   COMPLETE VOLUNTEER APPLICATION AFTER OTP VERIFICATION
====================================== */
exports.completeVolunteerApplication = async (req, res) => {
  try {
    const { email, tempData } = req.body;

    if (!email || !tempData) {
      return res.status(400).json({
        success: false,
        message: 'Email and application data are required'
      });
    }

    // Find verified user
    const user = await User.findOne({ email, isVerified: true });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found or not verified. Please verify your email first.'
      });
    }

    // Check if volunteer application already exists
    const existingVolunteer = await Volunteer.findOne({ user: user._id });
    if (existingVolunteer) {
      return res.status(400).json({
        success: false,
        message: 'Volunteer application already exists',
        data: {
          status: existingVolunteer.status,
          applicationId: existingVolunteer._id
        }
      });
    }

    // Validate age
    const birthDate = new Date(tempData.dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    if (age < 18) {
      return res.status(400).json({
        success: false,
        message: 'You must be at least 18 years old to volunteer'
      });
    }

    // Create volunteer application
    const volunteer = await Volunteer.create({
      user: user._id,
      gender: tempData.gender,
      dob: tempData.dob,
      bloodGroup: tempData.bloodGroup || undefined,
      address: {
        street: tempData.street,
        city: tempData.city,
        state: tempData.state || undefined,
        pincode: tempData.pincode || undefined
      },
      isBloodDonor: tempData.isBloodDonor === 'Yes' || tempData.isBloodDonor === true,
      volunteerType: tempData.volunteerType,
      status: 'pending'
    });

    await volunteer.populate('user', 'name email phone');

    // Generate token for the user
    const token = require('../utils/generateToken')(user._id);

    res.status(201).json({
      success: true,
      message: 'Volunteer application submitted successfully!',
      token,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role
        },
        volunteer: {
          id: volunteer._id,
          gender: volunteer.gender,
          dob: volunteer.dob,
          age: volunteer.age,
          bloodGroup: volunteer.bloodGroup,
          address: volunteer.address,
          isBloodDonor: volunteer.isBloodDonor,
          volunteerType: volunteer.volunteerType,
          status: volunteer.status,
          appliedAt: volunteer.createdAt
        }
      }
    });

  } catch (error) {
    console.error('Complete volunteer application error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete volunteer application',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/* ======================================
   GET ALL VOLUNTEERS (ADMIN)
====================================== */
exports.getAllVolunteers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {};
    
    if (req.query.status) {
      filter.status = req.query.status;
    }
    
    if (req.query.volunteerType) {
      filter.volunteerType = req.query.volunteerType;
    }
    
    if (req.query.city) {
      filter['address.city'] = new RegExp(req.query.city, 'i');
    }
    
    if (req.query.isBloodDonor) {
      filter.isBloodDonor = req.query.isBloodDonor === 'true';
    }

    // Get volunteers with pagination
    const volunteers = await Volunteer.find(filter)
      .populate('user', 'name email phone role isVerified')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count
    const total = await Volunteer.countDocuments(filter);

    // Get statistics
    const stats = {
      total: await Volunteer.countDocuments(),
      pending: await Volunteer.countDocuments({ status: 'pending' }),
      approved: await Volunteer.countDocuments({ status: 'approved' }),
      rejected: await Volunteer.countDocuments({ status: 'rejected' }),
      cancelled: await Volunteer.countDocuments({ status: 'cancelled' })
    };

    res.status(200).json({
      success: true,
      count: volunteers.length,
      data: volunteers,
      stats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get all volunteers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch volunteers',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/* ======================================
   APPROVE VOLUNTEER (ADMIN)
====================================== */
exports.approveVolunteer = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;

    const volunteer = await Volunteer.findById(id).populate('user', 'name email');

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer application not found'
      });
    }

    if (volunteer.status === 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Volunteer is already approved'
      });
    }

    // Update volunteer status
    volunteer.status = 'approved';
    volunteer.approvedBy = adminId;
    volunteer.approvedAt = Date.now();
    await volunteer.save();

    // Update user role to 'volunteer'
    const user = await User.findById(volunteer.user._id);
    if (user) {
      user.role = 'volunteer';
      await user.save();
    }

    // Send approval email
    try {
      await sendVolunteerStatusEmail(
        user.email,
        user.name,
        'approved',
        volunteer.volunteerType
      );
    } catch (emailError) {
      console.error('Failed to send approval email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Volunteer approved successfully!',
      data: {
        volunteer: {
          id: volunteer._id,
          status: volunteer.status,
          approvedAt: volunteer.approvedAt,
          approvedBy: {
            id: req.user.id,
            name: req.user.name
          }
        },
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });

  } catch (error) {
    console.error('Approve volunteer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve volunteer',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/* ======================================
   REJECT VOLUNTEER (ADMIN)
====================================== */
exports.rejectVolunteer = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required'
      });
    }

    const volunteer = await Volunteer.findById(id).populate('user', 'name email');

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer application not found'
      });
    }

    if (volunteer.status === 'rejected') {
      return res.status(400).json({
        success: false,
        message: 'Volunteer is already rejected'
      });
    }

    // Update volunteer status
    volunteer.status = 'rejected';
    volunteer.rejectionReason = reason;
    await volunteer.save();

    // Send rejection email
    try {
      await sendVolunteerStatusEmail(
        volunteer.user.email,
        volunteer.user.name,
        'rejected',
        volunteer.volunteerType,
        reason
      );
    } catch (emailError) {
      console.error('Failed to send rejection email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Volunteer application rejected',
      data: {
        volunteer: {
          id: volunteer._id,
          status: volunteer.status,
          rejectionReason: volunteer.rejectionReason,
          updatedAt: volunteer.updatedAt
        }
      }
    });

  } catch (error) {
    console.error('Reject volunteer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject volunteer',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/* ======================================
   CANCEL VOLUNTEER (ADMIN)
====================================== */
exports.cancelVolunteer = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const volunteer = await Volunteer.findById(id).populate('user', 'name email');

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer application not found'
      });
    }

    if (volunteer.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Volunteer is already cancelled'
      });
    }

    // Update volunteer status
    volunteer.status = 'cancelled';
    if (reason) volunteer.rejectionReason = reason;
    await volunteer.save();

    // Update user role back to 'user' if they were approved
    if (volunteer.status === 'approved') {
      const user = await User.findById(volunteer.user._id);
      if (user && user.role === 'volunteer') {
        user.role = 'user';
        await user.save();
      }
    }

    // Send cancellation email
    try {
      await sendVolunteerStatusEmail(
        volunteer.user.email,
        volunteer.user.name,
        'cancelled',
        volunteer.volunteerType,
        reason
      );
    } catch (emailError) {
      console.error('Failed to send cancellation email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Volunteer application cancelled',
      data: {
        volunteer: {
          id: volunteer._id,
          status: volunteer.status,
          cancellationReason: volunteer.rejectionReason,
          updatedAt: volunteer.updatedAt
        }
      }
    });

  } catch (error) {
    console.error('Cancel volunteer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel volunteer',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/* ======================================
   GET MY VOLUNTEER APPLICATION
====================================== */
exports.getMyVolunteerApplication = async (req, res) => {
  try {
    const volunteer = await Volunteer.findOne({ user: req.user.id })
      .populate('user', 'name email phone')
      .populate('approvedBy', 'name email');

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'No volunteer application found'
      });
    }

    res.status(200).json({
      success: true,
      data: volunteer
    });

  } catch (error) {
    console.error('Get my volunteer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch volunteer application',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/* ======================================
   UPDATE MY VOLUNTEER APPLICATION
====================================== */
exports.updateMyVolunteerApplication = async (req, res) => {
  try {
    const {
      gender,
      dob,
      bloodGroup,
      street,
      city,
      state,
      pincode,
      isBloodDonor,
      volunteerType,
      phone
    } = req.body;

    // Find volunteer application
    const volunteer = await Volunteer.findOne({ user: req.user.id });
    
    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'No volunteer application found'
      });
    }

    // Can only update if status is pending
    if (volunteer.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot update application with status: ${volunteer.status}`
      });
    }

    // Update volunteer fields
    if (gender) volunteer.gender = gender;
    if (dob) {
      // Validate age
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      
      if (age < 18) {
        return res.status(400).json({
          success: false,
          message: 'You must be at least 18 years old to volunteer'
        });
      }
      volunteer.dob = dob;
    }
    if (bloodGroup) volunteer.bloodGroup = bloodGroup;
    if (street || city || state || pincode) {
      volunteer.address = {
        street: street || volunteer.address.street,
        city: city || volunteer.address.city,
        state: state || volunteer.address.state,
        pincode: pincode || volunteer.address.pincode
      };
    }
    if (typeof isBloodDonor !== 'undefined') {
      volunteer.isBloodDonor = isBloodDonor === 'Yes' || isBloodDonor === true;
    }
    if (volunteerType) volunteer.volunteerType = volunteerType;

    // Update user phone if provided
    if (phone) {
      const user = await User.findById(req.user.id);
      if (user) {
        user.phone = phone;
        await user.save();
      }
    }

    await volunteer.save();
    await volunteer.populate('user', 'name email phone');

    res.status(200).json({
      success: true,
      message: 'Volunteer application updated successfully',
      data: volunteer
    });

  } catch (error) {
    console.error('Update volunteer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update volunteer application',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/* ======================================
   GET VOLUNTEER BY ID (ADMIN)
====================================== */
exports.getVolunteerById = async (req, res) => {
  try {
    const volunteer = await Volunteer.findById(req.params.id)
      .populate('user', 'name email phone role isVerified createdAt')
      .populate('approvedBy', 'name email');

    if (!volunteer) {
      return res.status(404).json({
        success: false,
        message: 'Volunteer not found'
      });
    }

    res.status(200).json({
      success: true,
      data: volunteer
    });

  } catch (error) {
    console.error('Get volunteer by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch volunteer',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/* ======================================
   GET VOLUNTEER STATISTICS
====================================== */
exports.getVolunteerStats = async (req, res) => {
  try {
    const stats = {
      total: await Volunteer.countDocuments(),
      pending: await Volunteer.countDocuments({ status: 'pending' }),
      approved: await Volunteer.countDocuments({ status: 'approved' }),
      rejected: await Volunteer.countDocuments({ status: 'rejected' }),
      cancelled: await Volunteer.countDocuments({ status: 'cancelled' }),
      
      byType: {
        medical: await Volunteer.countDocuments({ volunteerType: 'Medical' }),
        fieldWork: await Volunteer.countDocuments({ volunteerType: 'Field Work' }),
        fundRaising: await Volunteer.countDocuments({ volunteerType: 'Fund Raising' }),
        administration: await Volunteer.countDocuments({ volunteerType: 'Administration' })
      },
      
      bloodDonors: await Volunteer.countDocuments({ isBloodDonor: true }),
      
      byGender: {
        male: await Volunteer.countDocuments({ gender: 'Male' }),
        female: await Volunteer.countDocuments({ gender: 'Female' }),
        other: await Volunteer.countDocuments({ gender: 'Other' })
      }
    };

    res.status(200).json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get volunteer stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch volunteer statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};