const jwt = require('jsonwebtoken');
const User = require('../models/User');

// -----------------------------------------------
// Middleware to protect routes
// Checks if the user has a valid JWT token
// -----------------------------------------------
const protect = async (req, res, next) => {
  try {
    let token;

    // Check if token exists in the request header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      // Get token from header (format: "Bearer tokenvalue")
      token = req.headers.authorization.split(' ')[1];
    }

    // If no token found, deny access
    if (!token) {
      return res.status(401).json({ message: 'Not authorized. Please login first.' });
    }

    // Verify the token is valid and not expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database using the id from token
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ message: 'User not found. Please login again.' });
    }

    next(); // Move to the next function

  } catch (error) {
    console.error('Auth Middleware Error:', error.message);
    res.status(401).json({ message: 'Token is invalid or expired. Please login again.' });
  }
};

// -----------------------------------------------
// Middleware to restrict access by role
// Example: authorizeRoles('admin') only lets admin in
// -----------------------------------------------
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. This action requires: ${roles.join(', ')} role.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorizeRoles };