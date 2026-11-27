const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect routes - Verifies JWT from Authorization: Bearer <token>
 */
const protect = async (req, res, next) => {
  let token;

  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized: No token provided'
    });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error('[Critical Error] JWT_SECRET environment variable is missing.');
    return res.status(500).json({
      success: false,
      message: 'Internal server configuration error: JWT secret is missing'
    });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);

    // Look up user from database to ensure account still exists and role is fresh
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: User account no longer exists'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: Token has expired'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Not authorized: Invalid token'
    });
  }
};

/**
 * Authorize role access - Restricts access to specific user roles
 * Usage: authorize('ADMIN'), authorize('ADMIN', 'WORKER')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const userRole = req.user?.role || 'Anonymous';
      return res.status(403).json({
        success: false,
        message: `Access denied: Role "${userRole}" lacks permission for this resource`
      });
    }
    next();
  };
};

module.exports = {
  protect,
  authorize
};
