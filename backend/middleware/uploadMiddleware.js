const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists (supports Render Persistent Disk via UPLOAD_DIR)
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage with safe unique filenames
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate safe unique filename: complaint-<timestamp>-<random><extension>
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `complaint-${uniqueSuffix}${ext}`);
  }
});

// File filter: accept only jpeg, png, webp
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];

  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimeTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    const error = new Error('Unsupported image format. Allowed formats are JPEG, PNG, and WebP.');
    error.code = 'UNSUPPORTED_FILE_TYPE';
    cb(error, false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 MB limit
  },
  fileFilter: fileFilter
});

/**
 * Wrapper middleware for single image upload to catch Multer errors and return clean JSON 400
 */
const uploadComplaintImage = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'Image size exceeds the 5 MB limit'
        });
      }
      if (err.code === 'UNSUPPORTED_FILE_TYPE') {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || 'Image upload failed'
      });
    }
    next();
  });
};

/**
 * Wrapper middleware for completion evidence upload by workers
 * Supports field names 'image', 'completionImage', or 'photo'
 */
const uploadCompletionImage = (req, res, next) => {
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'completionImage', maxCount: 1 },
    { name: 'photo', maxCount: 1 }
  ])(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'Image size exceeds the 5 MB limit'
        });
      }
      if (err.code === 'UNSUPPORTED_FILE_TYPE') {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || 'Image upload failed'
      });
    }

    if (req.files) {
      if (req.files.completionImage && req.files.completionImage[0]) {
        req.file = req.files.completionImage[0];
      } else if (req.files.image && req.files.image[0]) {
        req.file = req.files.image[0];
      } else if (req.files.photo && req.files.photo[0]) {
        req.file = req.files.photo[0];
      }
    }

    next();
  });
};

module.exports = {
  uploadComplaintImage,
  uploadCompletionImage
};

