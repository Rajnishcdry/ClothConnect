const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    role: {
      type: String,
      enum: ['donor', 'ngo', 'volunteer', 'admin'],
      required: [true, 'Role is required'],
    },
    phone: {
      type: String,
      default: '',
    },
// Stores verification documents uploaded during registration
    documents: [
  {
    url: { type: String, required: true },       // Cloudinary URL
    publicId: { type: String, required: true },  // For deletion if needed
    name: { type: String, required: true },      // e.g. "PAN Card", "Citizenship"
  }
],
    address: {
      type: String,
      default: '',
    },
    profileImage: {
      type: String,
      default: '',
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    organizationName: {
      type: String,
      default: '',
    },
    serviceArea: {
      type: String,
      default: '',
    },
    skills: {
      type: String,
      default: '',
    },
    // Password reset fields
resetPasswordToken: {
  type: String,
  default: null,
},
resetPasswordExpire: {
  type: Date,
  default: null,
},
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);