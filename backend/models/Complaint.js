const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      uppercase: true
    },
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Complaint must belong to a registered citizen']
    },
    category: {
      type: String,
      required: [true, 'Please specify a waste category'],
      enum: {
        values: ['BIOMEDICAL', 'INDUSTRIAL', 'GENERAL'],
        message: 'Category must be BIOMEDICAL, INDUSTRIAL, or GENERAL'
      },
      uppercase: true,
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide a description of the waste site'],
      trim: true
    },
    image: {
      type: String,
      required: [true, 'Please provide an image of the waste site']
    },
    latitude: {
      type: Number,
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90']
    },
    longitude: {
      type: Number,
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180']
    },
    address: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: {
        values: ['PENDING', 'VERIFIED', 'REJECTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'],
        message: 'Status must be PENDING, VERIFIED, REJECTED, ASSIGNED, IN_PROGRESS, or RESOLVED'
      },
      default: 'PENDING'
    },
    priority: {
      type: String,
      enum: {
        values: ['LOW', 'MEDIUM', 'HIGH'],
        message: 'Priority must be LOW, MEDIUM, or HIGH'
      },
      default: 'MEDIUM'
    },
    assignedWorker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rejectionReason: {
      type: String,
      trim: true
    },
    completionImage: {
      type: String
    },
    resolutionNote: {
      type: String,
      trim: true
    },
    resolvedAt: {
      type: Date
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.__v;
        ret.id = ret._id;
        return ret;
      }
    }
  }
);

// Pre-validate hook to generate unique complaintId if not provided
complaintSchema.pre('validate', async function (next) {
  if (!this.complaintId) {
    const year = new Date().getFullYear();
    let uniqueId = '';
    let exists = true;
    let attempts = 0;
    while (exists && attempts < 10) {
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      uniqueId = `SW-${year}-${randomDigits}`;
      const found = await this.constructor.findOne({ complaintId: uniqueId });
      if (!found) {
        exists = false;
      }
      attempts++;
    }
    this.complaintId = uniqueId;
  }
  next();
});

const Complaint = mongoose.model('Complaint', complaintSchema);

module.exports = Complaint;
