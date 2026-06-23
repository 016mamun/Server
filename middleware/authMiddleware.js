const jwt  = require('jsonwebtoken');
const User = require('../models/userModel');

// ─────────────────────────────────────────────────────────────────────────────
//  protect
//  Verifies the Bearer JWT in the Authorization header and attaches the
//  authenticated user document to req.user.
//
//  Usage: add `protect` as middleware to any private route, e.g.
//    router.get('/profile', protect, getProfile);
// ─────────────────────────────────────────────────────────────────────────────
const protect = async (req, res, next) => {
  try {
    // 1. Extract token from "Authorization: Bearer <token>"
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        status:  'error',
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];

    // 2. Verify signature and expiry
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const message =
        err.name === 'TokenExpiredError'
          ? 'Token has expired. Please log in again.'
          : 'Invalid token. Please log in again.';

      return res.status(401).json({ status: 'error', message });
    }

    // 3. Confirm user still exists in the database
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        status:  'error',
        message: 'The user belonging to this token no longer exists.',
      });
    }

    // 4. Attach user to request and continue
    req.user = user;
    next();
  } catch (error) {
    console.error('protect middleware error:', error);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
//  restrictTo
//  Role-based guard — use after `protect`.
//  Example: router.delete('/users/:id', protect, restrictTo('admin'), deleteUser);
// ─────────────────────────────────────────────────────────────────────────────
const restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      status:  'error',
      message: 'You do not have permission to perform this action.',
    });
  }
  next();
};

module.exports = { protect, restrictTo };
