const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { sendPasswordResetEmail } = require('../utils/emailService');


// Add this at the top of authController.js
const {
  sendNGORegistrationEmail,
  sendVolunteerRegistrationEmail,
} = require('../utils/emailService');

// -----------------------------------------------
// Helper function to generate JWT token
// -----------------------------------------------
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
};



// -----------------------------------------------
// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
// -----------------------------------------------
// In your register function, find where you create the user
// and add document processing like this

const register = async (req, res) => {
  try {
    const { 
      name, email, password, role, phone, 
      address, organizationName, serviceArea, skills 
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Process uploaded documents from Cloudinary
    // req.files will contain uploaded documents
    const documents = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file, index) => {
        documents.push({
          url: file.path,           // Cloudinary URL
          publicId: file.filename,  // For deletion
          name: `Document ${index + 1}`, // e.g. Document 1, Document 2
        });
      });
    }

    // Donors are auto-approved, NGOs and Volunteers need admin approval
    const isApproved = role === 'donor';

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      phone,
      address,
      organizationName: organizationName || '',
      serviceArea: serviceArea || '',
      skills: skills || '',
      documents, // Save documents array
      isApproved,
    });

    await user.save();

    // Send registration confirmation emails
if (role === 'ngo') {
  // Send email to NGO — don't await so it doesn't slow down the response
  sendNGORegistrationEmail(email, name, organizationName).catch(err => 
    console.error('NGO registration email failed:', err.message)
  );
}

if (role === 'volunteer') {
  sendVolunteerRegistrationEmail(email, name).catch(err =>
    console.error('Volunteer registration email failed:', err.message)
  );
}

    // Generate JWT token (for donors only — auto approved)
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '24h',
    });

    return res.status(201).json({
      message: role === 'donor'
        ? 'Registration successful!'
        : 'Registration successful! Your account is pending admin approval.',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
        phone: user.phone,
        address: user.address,
        organizationName: user.organizationName,
      },
    });

  } catch (error) {
    console.error('Register Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
// -----------------------------------------------
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if email and password are provided
    if (!email || !password) {
      return res.status(400).json({
        message: 'Please enter email and password',
      });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: 'Invalid email or password',
      });
    }

    // Compare entered password with hashed password in database
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: 'Invalid email or password',
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(403).json({
        message: 'Your account has been deactivated. Contact admin.',
      });
    }

    // Check if NGO or Volunteer is approved by admin
    if ((user.role === 'ngo' || user.role === 'volunteer') && !user.isApproved) {
      return res.status(403).json({
        message: 'Your account is pending admin approval. Please wait.',
      });
    }

    // Login successful
    return res.status(200).json({
      message: 'Login successful! Welcome back.',
      token: generateToken(user._id, user.role),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
      },
    });

  } catch (error) {
    console.error('Login Error:', error.message);
    return res.status(500).json({
      message: 'Server error. Please try again.',
    });
  }
};

// -----------------------------------------------
// @route   GET /api/auth/me
// @desc    Get logged in user details
// @access  Private
// -----------------------------------------------
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    return res.status(200).json({ user });
  } catch (error) {
    console.error('GetMe Error:', error.message);
    return res.status(500).json({
      message: 'Server error. Please try again.',
    });
  }
};

// -----------------------------------------------
// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
// -----------------------------------------------
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Please provide your email address.' });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if email exists or not for security
      return res.status(200).json({
        message: 'If this email is registered, you will receive a reset link shortly.'
      });
    }

    // Generate a secure random token
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Save token and expiry to user (15 minutes)
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
    await user.save();

    // Create reset link
    const resetLink = `http://localhost:3000/reset-password/${resetToken}`;

    // Send email
    await sendPasswordResetEmail(user.email, user.name, resetLink);

    return res.status(200).json({
      message: 'If this email is registered, you will receive a reset link shortly.'
    });

  } catch (error) {
    console.error('Forgot Password Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   POST /api/auth/reset-password/:token
// @desc    Reset password using token
// @access  Public
// -----------------------------------------------
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    // Find user with valid token that has not expired
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        message: 'Invalid or expired reset link. Please request a new one.'
      });
    }

    // Hash new password and save
    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;
    await user.save();

    return res.status(200).json({
      message: 'Password reset successful! You can now login with your new password.'
    });

  } catch (error) {
    console.error('Reset Password Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

module.exports = { register, login: loginUser, forgotPassword, resetPassword };
