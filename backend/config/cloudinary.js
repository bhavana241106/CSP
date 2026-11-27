const cloudinary = require('cloudinary').v2;
const fs = require('fs');

/**
 * Check if Cloudinary credentials are provided in the environment
 */
const isCloudinaryConfigured = () => {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
};

// Initialize Cloudinary if credentials exist
if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

/**
 * Upload a local file to Cloudinary
 * @param {string} localFilePath - Path to local file
 * @param {string} folder - Cloudinary folder name (e.g. 'smartwaste/complaints')
 * @returns {Promise<string|null>} - Cloudinary secure HTTPS URL or null
 */
const uploadToCloudinary = async (localFilePath, folder = 'smartwaste') => {
  if (!isCloudinaryConfigured()) {
    return null;
  }

  try {
    const result = await cloudinary.uploader.upload(localFilePath, {
      folder,
      resource_type: 'image'
    });

    // Remove temporary local file once safely stored in Cloudinary
    fs.unlink(localFilePath, (err) => {
      if (err) console.warn('[Cloudinary Temp Cleanup] Warning unlinking local file:', err.message);
    });

    return result.secure_url;
  } catch (error) {
    console.error('[Cloudinary Upload Error]', error.message);
    throw error;
  }
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadToCloudinary
};
