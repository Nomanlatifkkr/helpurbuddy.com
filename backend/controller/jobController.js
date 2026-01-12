const Job = require('../model/jobModel');
const asyncHandler = require('express-async-handler');

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private/Admin
const createJob = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    requirements,
    responsibilities,
    location,
    employmentType,
    experienceLevel,
    salaryRange,  // This might be a string
    department,
    openings,
    deadline,
    skillsRequired,
    benefits
  } = req.body;

  // Parse salaryRange if it's a string
  let salaryRangeObj;
  if (salaryRange) {
    if (typeof salaryRange === 'string') {
      try {
        salaryRangeObj = JSON.parse(salaryRange);
      } catch (err) {
        res.status(400);
        throw new Error('Invalid salaryRange format');
      }
    } else {
      salaryRangeObj = salaryRange;
    }
  }

  // Parse arrays if they're strings
  const requirementsArray = Array.isArray(requirements) ? requirements : 
    (requirements ? requirements.split(',').map(item => item.trim()) : []);
  
  const responsibilitiesArray = Array.isArray(responsibilities) ? responsibilities : 
    (responsibilities ? responsibilities.split(',').map(item => item.trim()) : []);
  
  const skillsArray = Array.isArray(skillsRequired) ? skillsRequired : 
    (skillsRequired ? skillsRequired.split(',').map(item => item.trim()) : []);
  
  const benefitsArray = Array.isArray(benefits) ? benefits : 
    (benefits ? benefits.split(',').map(item => item.trim()) : []);

  const job = await Job.create({
    title,
    description,
    requirements: requirementsArray,
    responsibilities: responsibilitiesArray,
    location,
    employmentType,
    experienceLevel,
    salaryRange: salaryRangeObj,
    department,
    openings,
    deadline: deadline ? new Date(deadline) : undefined,
    skillsRequired: skillsArray,
    benefits: benefitsArray,
    postedBy: req.user._id
  });

  res.status(201).json({
    success: true,
    data: job
  });
});

// @desc    Get all active jobs
// @route   GET /api/jobs
// @access  Public
const getAllJobs = asyncHandler(async (req, res) => {
  const { 
    department, 
    employmentType, 
    experienceLevel,
    location,
    search,
    page = 1,
    limit = 10
  } = req.query;

  const query = { isActive: true };

  // Filtering
  if (department) query.department = department;
  if (employmentType) query.employmentType = employmentType;
  if (experienceLevel) query.experienceLevel = experienceLevel;
  if (location) query.location = new RegExp(location, 'i');

  // Search
  if (search) {
    query.$or = [
      { title: new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
      { department: new RegExp(search, 'i') }
    ];
  }

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const jobs = await Job.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .populate('postedBy', 'name email');

  const total = await Job.countDocuments(query);

  res.json({
    success: true,
    count: jobs.length,
    total,
    totalPages: Math.ceil(total / parseInt(limit)),
    currentPage: parseInt(page),
    data: jobs
  });
});

// @desc    Get all jobs (Admin - includes inactive)
// @route   GET /api/jobs/all
// @access  Private/Admin
const getAllJobsAdmin = asyncHandler(async (req, res) => {
  const jobs = await Job.find()
    .sort({ createdAt: -1 })
    .populate('postedBy', 'name email');

  res.json({
    success: true,
    count: jobs.length,
    data: jobs
  });
});

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Public
const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('postedBy', 'name email');

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  res.json({
    success: true,
    data: job
  });
});

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private/Admin
const updateJob = asyncHandler(async (req, res) => {
  let job = await Job.findById(req.params.id);

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  // Parse arrays if they're strings
  const updateData = { ...req.body };
  
  if (req.body.requirements && typeof req.body.requirements === 'string') {
    updateData.requirements = req.body.requirements.split(',').map(item => item.trim());
  }
  
  if (req.body.responsibilities && typeof req.body.responsibilities === 'string') {
    updateData.responsibilities = req.body.responsibilities.split(',').map(item => item.trim());
  }
  
  if (req.body.skillsRequired && typeof req.body.skillsRequired === 'string') {
    updateData.skillsRequired = req.body.skillsRequired.split(',').map(item => item.trim());
  }
  
  if (req.body.benefits && typeof req.body.benefits === 'string') {
    updateData.benefits = req.body.benefits.split(',').map(item => item.trim());
  }

  job = await Job.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true, runValidators: true }
  ).populate('postedBy', 'name email');

  res.json({
    success: true,
    data: job
  });
});

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private/Admin
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  await job.deleteOne();

  res.json({
    success: true,
    message: 'Job deleted successfully'
  });
});

// @desc    Toggle job active status
// @route   PATCH /api/jobs/:id/toggle-active
// @access  Private/Admin
const toggleJobActive = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  job.isActive = !job.isActive;
  await job.save();

  res.json({
    success: true,
    data: job
  });
});

module.exports = {
  createJob,
  getAllJobs,
  getAllJobsAdmin,
  getJob,
  updateJob,
  deleteJob,
  toggleJobActive
};