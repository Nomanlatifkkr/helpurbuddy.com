const Application = require('../model/applicationModel');
const Job = require('../model/jobModel');
const asyncHandler = require('express-async-handler');
const path = require('path');

// @desc    Submit job application
// @route   POST /api/applications
// @access  Public
const submitApplication = asyncHandler(async (req, res) => {
  const {
    jobId,
    fullName,
    dob,
    email,
    phone,
    gender,
    location,
    qualification,
    tenthMarks,
    twelfthMarks,
    experience,
    currentlyWorking,
    currentCompany,
    currentRole,
    currentSalary,
    noticePeriod,
    desiredRole,
    source,
    motivation,
    skills
  } = req.body;

  // Check if job exists and is active
  const job = await Job.findOne({ _id: jobId, isActive: true });
  if (!job) {
    res.status(400);
    throw new Error('Job not found or not accepting applications');
  }

  // Check if user has already applied for this job
  const existingApplication = await Application.findOne({ 
    email, 
    job: jobId 
  });
  
  if (existingApplication) {
    res.status(400);
    throw new Error('You have already applied for this job');
  }

  // Calculate age from DOB
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  // Parse skills if it's a string
  let skillsArray = [];
  if (skills) {
    if (typeof skills === 'string') {
      try {
        skillsArray = JSON.parse(skills);
      } catch {
        skillsArray = skills.split(',').map(skill => skill.trim());
      }
    } else if (Array.isArray(skills)) {
      skillsArray = skills;
    }
  }

  // Handle file uploads
  let photoData = null;
  let resumeData = null;

  if (req.files?.photo) {
    const photo = req.files.photo[0];
    photoData = {
      path: `/uploads/applications/photos/${photo.filename}`,
      filename: photo.filename
    };
  }

  if (req.files?.resume) {
    const resume = req.files.resume[0];
    resumeData = {
      path: `/uploads/applications/resumes/${resume.filename}`,
      filename: resume.filename,
      originalName: resume.originalname
    };
  }

  if (!resumeData) {
    res.status(400);
    throw new Error('Resume is required');
  }

  // Create application
  const application = await Application.create({
    job: jobId,
    fullName,
    dob: new Date(dob),
    email,
    phone,
    age,
    gender,
    location,
    qualification,
    tenthMarks: tenthMarks ? parseFloat(tenthMarks) : null,
    twelfthMarks: twelfthMarks ? parseFloat(twelfthMarks) : null,
    experience,
    currentlyWorking,
    currentCompany,
    currentRole,
    currentSalary,
    noticePeriod,
    desiredRole,
    source,
    motivation,
    skills: skillsArray,
    photo: photoData,
    resume: resumeData
  });

  // Remove file paths from response for security
  const responseApplication = application.toObject();
  if (responseApplication.photo) {
    responseApplication.photo.path = undefined;
  }
  if (responseApplication.resume) {
    responseApplication.resume.path = undefined;
  }

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully',
    data: responseApplication
  });
});

// @desc    Get all applications (Admin)
// @route   GET /api/applications
// @access  Private/Admin
const getAllApplications = asyncHandler(async (req, res) => {
  const {
    status,
    jobId,
    search,
    startDate,
    endDate,
    page = 1,
    limit = 20
  } = req.query;

  const query = {};

  // Filtering
  if (status) query.status = status;
  if (jobId) query.job = jobId;

  // Date range filter
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  // Search
  if (search) {
    query.$or = [
      { fullName: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
      { applicationId: new RegExp(search, 'i') },
      { 'job.title': new RegExp(search, 'i') }
    ];
  }

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const applications = await Application.find(query)
    .populate('job', 'title department employmentType')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Application.countDocuments(query);

  res.json({
    success: true,
    count: applications.length,
    total,
    totalPages: Math.ceil(total / parseInt(limit)),
    currentPage: parseInt(page),
    data: applications
  });
});

// @desc    Get single application
// @route   GET /api/applications/:id
// @access  Private/Admin
const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate('job', 'title description location employmentType department');

  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }

  res.json({
    success: true,
    data: application
  });
});

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private/Admin
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, notes, rating } = req.body;

  const application = await Application.findById(req.params.id);

  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }

  // Update fields
  if (status) application.status = status;
  if (notes !== undefined) application.notes = notes;
  if (rating !== undefined) application.rating = rating;

  await application.save();

  res.json({
    success: true,
    data: application
  });
});

// @desc    Get application statistics
// @route   GET /api/applications/stats
// @access  Private/Admin
const getApplicationStats = asyncHandler(async (req, res) => {
  const stats = await Application.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const total = await Application.countDocuments();
  const recentApplications = await Application.countDocuments({
    createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
  });

  res.json({
    success: true,
    data: {
      byStatus: stats,
      total,
      recentApplications,
      recentGrowth: total > 0 ? (recentApplications / total * 100).toFixed(2) : 0
    }
  });
});

// @desc    Get resume file
// @route   GET /api/applications/:id/resume
// @access  Private/Admin
const getResumeFile = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);

  if (!application || !application.resume || !application.resume.path) {
    res.status(404);
    throw new Error('Resume not found');
  }

  const resumePath = path.join(__dirname, '..', application.resume.path);
  
  res.download(resumePath, application.resume.originalName || 'resume.pdf');
});

module.exports = {
  submitApplication,
  getAllApplications,
  getApplication,
  updateApplicationStatus,
  getApplicationStats,
  getResumeFile
};