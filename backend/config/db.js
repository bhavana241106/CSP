const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose.
 * Gracefully handles missing configuration or connection errors.
 */
const connectDB = async (customURI) => {
  let mongoURI = customURI || process.env.MONGO_URI;

  // Isolate automated tests in dedicated test database when NODE_ENV=test
  if (process.env.NODE_ENV === 'test') {
    mongoURI =
      process.env.TEST_MONGO_URI ||
      (mongoURI && !mongoURI.includes('your_mongodb')
        ? mongoURI.replace(/\/[^/?]+(\?|$)/, '/smartwaste_test$1')
        : 'mongodb://127.0.0.1:27017/smartwaste_test');
  }

  if (!mongoURI || mongoURI === 'your_mongodb_connection_string') {
    console.warn('[MongoDB Warning] MONGO_URI is not set or using default placeholder. Database connection skipped.');
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000 // 5-second timeout for quick failure detection
    });

    console.log(`[MongoDB Connected] Host: ${conn.connection.host}, Database: ${conn.connection.name}`);
    return true;
  } catch (error) {
    console.error(`[MongoDB Connection Error] ${error.message}`);
    return false;
  }
};

module.exports = connectDB;
