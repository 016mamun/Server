const mongoose = require('mongoose');

// ─── Address sub-document schema ─────────────────────────────────────────────
const addressSchema = new mongoose.Schema(
  {
    label:      { type: String, default: 'Home' },   // e.g. "Home", "Work"
    street:     { type: String, required: true },
    city:       { type: String, required: true },
    state:      { type: String },
    postalCode: { type: String },
    country:    { type: String, default: 'BD' },
    isDefault:  { type: Boolean, default: false },
  },
  { _id: true }
);

// ─── User schema ──────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
    },

    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,
      lowercase: true,
      trim:      true,
      match:     [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },

    password: {
      type:     String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select:   false, // Never returned in queries by default
    },

    profilePicture: {
      type:    String,
      default: '',
    },

    phone: {
      type:  String,
      trim:  true,
    },

    addresses: {
      type:    [addressSchema],
      default: [],
    },

    role: {
      type:    String,
      enum:    ['user', 'admin'],
      default: 'user',
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

module.exports = mongoose.model('User', userSchema);
