const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const User    = require('../models/userModel');

// ─── Helper: sign a JWT for a given user id ───────────────────────────────────
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// ─── Helper: build the safe user payload returned to the client ───────────────
const userPayload = (user) => ({
  _id:            user._id,
  name:           user.name,
  email:          user.email,
  phone:          user.phone,
  profilePicture: user.profilePicture,
  addresses:      user.addresses,
  role:           user.role,
  createdAt:      user.createdAt,
});

// ─────────────────────────────────────────────────────────────────────────────
//  @desc    Register a new user
//  @route   POST /api/auth/register
//  @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // 1. Basic field validation
    if (!name || !email || !password) {
      return res.status(400).json({
        status:  'error',
        message: 'Name, email, and password are required',
      });
    }

    // 2. Check for duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        status:  'error',
        message: 'An account with this email already exists',
      });
    }

    // 3. Hash password (salt rounds = 12 is a good production balance)
    const salt           = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Persist user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone:    phone || '',
    });

    // 5. Respond with token + safe user data
    return res.status(201).json({
      status:  'success',
      message: 'User registered successfully',
      data: {
        user:  userPayload(user),
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    // Mongoose duplicate key error (race condition fallback)
    if (error.code === 11000) {
      return res.status(409).json({
        status:  'error',
        message: 'An account with this email already exists',
      });
    }
    console.error('registerUser error:', error);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
//  @desc    Authenticate user and return token
//  @route   POST /api/auth/login
//  @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Basic field validation
    if (!email || !password) {
      return res.status(400).json({
        status:  'error',
        message: 'Email and password are required',
      });
    }

    // 2. Find user — explicitly select password (marked select:false in schema)
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      // Return a generic message to avoid user-enumeration attacks
      return res.status(401).json({
        status:  'error',
        message: 'Invalid email or password',
      });
    }

    // 3. Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        status:  'error',
        message: 'Invalid email or password',
      });
    }

    // 4. Respond with token + safe user data
    return res.status(200).json({
      status:  'success',
      message: 'Login successful',
      data: {
        user:  userPayload(user),
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error('loginUser error:', error);
    return res.status(500).json({ status: 'error', message: 'Server error' });
  }
};

module.exports = { registerUser, loginUser };
