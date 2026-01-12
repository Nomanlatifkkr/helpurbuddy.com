const User = require('../model/User');

// @desc    Get all donors (users who are donors - role can be 'user' or 'donor')
// @route   GET /api/donors
// @access  Private/Admin
exports.getAllDonors = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Build filter - get users with role 'user' OR 'donor'
    const filter = {
      $or: [
        { role: 'user' },
        { role: 'donor' }
      ]
    };
    
    // Search functionality
    if (req.query.search) {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { name: { $regex: req.query.search, $options: 'i' } },
          { email: { $regex: req.query.search, $options: 'i' } },
          { phone: { $regex: req.query.search, $options: 'i' } }
        ]
      });
    }

    // Status filter
    if (req.query.status) {
      filter.$and = filter.$and || [];
      if (req.query.status === 'Active') {
        filter.$and.push({ isActive: true });
      } else if (req.query.status === 'Blocked') {
        filter.$and.push({ isActive: false });
      }
    }

    // Get users with pagination (both users and donors)
    const users = await User.find(filter)
      .select('-password -otp -resetPasswordToken -resetPasswordExpire')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count
    const total = await User.countDocuments(filter);

    // Format users for frontend as "donors"
    const formattedDonors = users.map(user => ({
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      status: user.isActive ? 'Active' : 'Blocked',
      role: user.role,
      userType: user.role === 'donor' ? 'Donor' : 'User',
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }));

    res.status(200).json({
      success: true,
      donors: formattedDonors,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('❌ Get all donors error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get donors',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single user by ID (user or donor)
// @route   GET /api/donors/:id
// @access  Private/Admin
exports.getDonorById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is either user or donor
    if (user.role !== 'user' && user.role !== 'donor') {
      return res.status(400).json({
        success: false,
        message: 'User is not a donor or regular user'
      });
    }

    res.status(200).json({
      success: true,
      donor: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        status: user.isActive ? 'Active' : 'Blocked',
        role: user.role,
        userType: user.role === 'donor' ? 'Donor' : 'User',
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });

  } catch (error) {
    console.error('❌ Get donor by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get donor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Create new user (as donor)
// @route   POST /api/donors
// @access  Private/Admin
exports.createDonor = async (req, res) => {
  try {
    const { name, email, phone, password, role = 'user' } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email and password'
      });
    }

    // Validate role
    if (role !== 'user' && role !== 'donor') {
      return res.status(400).json({
        success: false,
        message: 'Role must be either "user" or "donor"'
      });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user (as donor)
    const user = await User.create({
      name,
      email,
      phone: phone || '',
      password,
      role, // Can be 'user' or 'donor'
      isVerified: true, // Admin creates verified users
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      donor: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: 'Active',
        role: user.role,
        userType: user.role === 'donor' ? 'Donor' : 'User',
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error('❌ Create donor error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update user (donor)
// @route   PUT /api/donors/:id
// @access  Private/Admin
exports.updateDonor = async (req, res) => {
  try {
    const { name, email, phone, role } = req.body;
    const userId = req.params.id;

    // Find user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is either user or donor
    if (user.role !== 'user' && user.role !== 'donor') {
      return res.status(400).json({
        success: false,
        message: 'User is not a donor or regular user'
      });
    }

    // Validate role if provided
    if (role && role !== 'user' && role !== 'donor') {
      return res.status(400).json({
        success: false,
        message: 'Role must be either "user" or "donor"'
      });
    }

    // Check email uniqueness if changing email
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email, _id: { $ne: userId } });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use'
        });
      }
      user.email = email;
    }

    // Update fields
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (role) user.role = role;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      donor: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        status: user.isActive ? 'Active' : 'Blocked',
        role: user.role,
        userType: user.role === 'donor' ? 'Donor' : 'User',
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error('❌ Update donor error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update user status (active/blocked)
// @route   PUT /api/donors/:id/status
// @access  Private/Admin
exports.updateDonorStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const userId = req.params.id;

    if (!status || !['Active', 'Blocked'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either Active or Blocked'
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is either user or donor
    if (user.role !== 'user' && user.role !== 'donor') {
      return res.status(400).json({
        success: false,
        message: 'User is not a donor or regular user'
      });
    }

    // Update status
    user.isActive = status === 'Active';
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${status === 'Active' ? 'activated' : 'blocked'} successfully`,
      donor: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        status: user.isActive ? 'Active' : 'Blocked',
        role: user.role,
        userType: user.role === 'donor' ? 'Donor' : 'User'
      }
    });

  } catch (error) {
    console.error('❌ Update donor status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete user (donor)
// @route   DELETE /api/donors/:id
// @access  Private/Admin
exports.deleteDonor = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is either user or donor
    if (user.role !== 'user' && user.role !== 'donor') {
      return res.status(400).json({
        success: false,
        message: 'User is not a donor or regular user'
      });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('❌ Delete donor error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get my profile (for users/donors)
// @route   GET /api/donors/profile/me
// @access  Private (for users and donors)
exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is either user or donor
    if (user.role !== 'user' && user.role !== 'donor') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only users and donors can access this.'
      });
    }

    res.status(200).json({
      success: true,
      donor: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        status: user.isActive ? 'Active' : 'Blocked',
        role: user.role,
        userType: user.role === 'donor' ? 'Donor' : 'User',
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });

  } catch (error) {
    console.error('❌ Get my profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update my profile (for users/donors)
// @route   PUT /api/donors/profile/update
// @access  Private (for users and donors)
exports.updateMyProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const userId = req.user.id;

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is either user or donor
    if (user.role !== 'user' && user.role !== 'donor') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only users and donors can update their profile.'
      });
    }

    // Update fields
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      donor: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        status: user.isActive ? 'Active' : 'Blocked',
        role: user.role,
        userType: user.role === 'donor' ? 'Donor' : 'User',
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error('❌ Update my profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Change user role between user and donor
// @route   PUT /api/donors/:id/role
// @access  Private/Admin
exports.changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const userId = req.params.id;

    if (!role || !['user', 'donor'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either "user" or "donor"'
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is either user or donor
    if (user.role !== 'user' && user.role !== 'donor') {
      return res.status(400).json({
        success: false,
        message: 'User is not a donor or regular user'
      });
    }

    // Update role
    user.role = role;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User role changed to ${role}`,
      donor: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        status: user.isActive ? 'Active' : 'Blocked',
        role: user.role,
        userType: user.role === 'donor' ? 'Donor' : 'User'
      }
    });

  } catch (error) {
    console.error('❌ Change user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change user role',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};