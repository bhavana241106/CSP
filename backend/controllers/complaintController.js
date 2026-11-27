const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const { isCloudinaryConfigured, uploadToCloudinary } = require('../config/cloudinary');

/**
 * @route   POST /api/complaints
 * @desc    Submit a new waste complaint (Citizen only)
 * @access  Private (CITIZEN)
 */
const createComplaint = async (req, res, next) => {
  try {
    const { category, description, address, latitude, longitude } = req.body;

    // 1. Validate required waste category
    if (!category || !String(category).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a waste category (BIOMEDICAL, INDUSTRIAL, or GENERAL)'
      });
    }

    const normalizedCategory = String(category).trim().toUpperCase();
    const validCategories = ['BIOMEDICAL', 'INDUSTRIAL', 'GENERAL'];
    if (!validCategories.includes(normalizedCategory)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category. Allowed categories are BIOMEDICAL, INDUSTRIAL, or GENERAL'
      });
    }

    // 2. Validate required description
    if (!description || !String(description).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a description of the waste site'
      });
    }

    // 3. Validate required photographic evidence
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a waste photo evidence'
      });
    }

    // 4. Validate coordinates if provided (optional)
    let parsedLat = undefined;
    let parsedLng = undefined;

    const hasLat = latitude !== undefined && latitude !== null && String(latitude).trim() !== '';
    const hasLng = longitude !== undefined && longitude !== null && String(longitude).trim() !== '';

    if (hasLat || hasLng) {
      if (!hasLat || !hasLng) {
        return res.status(400).json({
          success: false,
          message: 'Both latitude and longitude must be provided for geolocation coordinates'
        });
      }

      parsedLat = Number(latitude);
      parsedLng = Number(longitude);

      if (
        isNaN(parsedLat) ||
        isNaN(parsedLng) ||
        parsedLat < -90 ||
        parsedLat > 90 ||
        parsedLng < -180 ||
        parsedLng > 180
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid coordinates. Latitude must be between -90 and 90, and longitude between -180 and 180'
        });
      }
    }

    // 5. Automatic priority determination based on hazard level
    const priority =
      normalizedCategory === 'BIOMEDICAL'
        ? 'HIGH'
        : normalizedCategory === 'INDUSTRIAL'
        ? 'HIGH'
        : 'MEDIUM';

    // 6. Construct safe complaint document (status forced to PENDING, citizen derived from JWT)
    let imagePath = `/uploads/${req.file.filename}`;

    if (isCloudinaryConfigured() && req.file.path) {
      try {
        const cloudUrl = await uploadToCloudinary(req.file.path, 'smartwaste/complaints');
        if (cloudUrl) {
          imagePath = cloudUrl;
        }
      } catch (cloudErr) {
        console.warn('[Cloudinary Warning] Using local upload fallback:', cloudErr.message);
      }
    }

    const newComplaint = await Complaint.create({
      citizen: req.user._id,
      category: normalizedCategory,
      description: String(description).trim(),
      image: imagePath,
      latitude: parsedLat,
      longitude: parsedLng,
      address: address && String(address).trim() ? String(address).trim() : undefined,
      status: 'PENDING',
      priority: priority
    });

    // Populate citizen safe details
    await newComplaint.populate('citizen', 'name email phone');

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      complaint: newComplaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/complaints/my
 * @desc    Retrieve all complaints submitted by the authenticated citizen
 * @access  Private (CITIZEN)
 */
const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ citizen: req.user._id })
      .sort({ createdAt: -1 })
      .populate('assignedWorker', 'name email phone role');

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/complaints/:id
 * @desc    Retrieve a complaint by its Complaint ID or MongoDB _id
 * @access  Private
 */
const getComplaintById = async (req, res, next) => {
  try {
    const searchId = req.params.id ? String(req.params.id).trim() : '';

    if (!searchId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a complaint ID'
      });
    }

    // Allow lookup by complaintId (e.g. SW-2026-8492) or MongoDB _id
    const query = {
      $or: [{ complaintId: searchId.toUpperCase() }]
    };

    if (mongoose.Types.ObjectId.isValid(searchId)) {
      query.$or.push({ _id: searchId });
    }

    const complaint = await Complaint.findOne(query)
      .populate('citizen', 'name email phone')
      .populate('assignedWorker', 'name email phone role');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `Complaint with ID "${searchId}" not found`
      });
    }

    // Privacy Guard: Citizens can access only their own complaints
    const citizenId = complaint.citizen?._id
      ? complaint.citizen._id.toString()
      : complaint.citizen?.toString();

    if (req.user.role === 'CITIZEN' && citizenId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not have permission to view this complaint'
      });
    }

    // Privacy Guard: Workers can access only tasks assigned to them
    const assignedWorkerId = complaint.assignedWorker?._id
      ? complaint.assignedWorker._id.toString()
      : complaint.assignedWorker?.toString();

    if (req.user.role === 'WORKER' && (!assignedWorkerId || assignedWorkerId !== req.user._id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not assigned to this complaint'
      });
    }

    return res.status(200).json({
      success: true,
      complaint
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getComplaintById
};
