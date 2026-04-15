// backend/controllers/adminController.js
const User = require('../models/User');


// Add at the top of adminController.js
const {
  sendNGOApprovedEmail,
  sendNGORejectedEmail,
  sendVolunteerApprovedEmail,
} = require('../utils/emailService');
// -----------------------------------------------
// @route   GET /api/admin/users
// @desc    Get all users (except admin)
// @access  Admin only
// -----------------------------------------------
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } })
      .select('-password')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Users fetched successfully',
      count: users.length,
      users,
    });

  } catch (error) {
    console.error('GetAllUsers Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   GET /api/admin/pending-ngos
// @desc    Get all NGOs waiting for approval
// @access  Admin only
// -----------------------------------------------
const getPendingNGOs = async (req, res) => {
  try {
    const pendingNGOs = await User.find({
      role: 'ngo',
      isApproved: false,
    }).select('-password').sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Pending NGOs fetched successfully',
      count: pendingNGOs.length,
      pendingNGOs,
    });

  } catch (error) {
    console.error('GetPendingNGOs Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};




// -----------------------------------------------
// @route   GET /api/admin/pending-volunteers
// @desc    Get all volunteers waiting for approval
// @access  Admin only
// -----------------------------------------------
const getPendingVolunteers = async (req, res) => {
  try {
    const pendingVolunteers = await User.find({
      role: 'volunteer',
      isApproved: false,
    }).select('-password').sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Pending volunteers fetched successfully',
      count: pendingVolunteers.length,
      pendingVolunteers,
    });

  } catch (error) {
    console.error('GetPendingVolunteers Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   PUT /api/admin/approve/:userId
// @desc    Approve an NGO or Volunteer
// @access  Admin only
// -----------------------------------------------
const approveUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'ngo' && user.role !== 'volunteer') {
      return res.status(400).json({ message: 'Only NGO and Volunteer accounts need approval' });
    }

    if (user.isApproved) {
      return res.status(400).json({ message: 'User is already approved' });
    }

    user.isApproved = true;
    await user.save();

    // Send approval email based on role
if (user.role === 'ngo') {
  sendNGOApprovedEmail(user.email, user.name, user.organizationName).catch(err =>
    console.error('NGO approval email failed:', err.message)
  );
}

if (user.role === 'volunteer') {
  sendVolunteerApprovedEmail(user.email, user.name).catch(err =>
    console.error('Volunteer approval email failed:', err.message)
  );
}

    return res.status(200).json({
      message: `${user.role.toUpperCase()} approved successfully!`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
      },
    });

  } catch (error) {
    console.error('ApproveUser Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   PUT /api/admin/reject/:userId
// @desc    Reject and delete an NGO or Volunteer
// @access  Admin only
// -----------------------------------------------
const rejectUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'ngo' && user.role !== 'volunteer') {
      return res.status(400).json({ message: 'Only NGO and Volunteer accounts can be rejected' });
    }

    // Send rejection email before deleting
if (user.role === 'ngo') {
  sendNGORejectedEmail(user.email, user.name, user.organizationName).catch(err =>
    console.error('NGO rejection email failed:', err.message)
  );
}
    await User.findByIdAndDelete(userId);

    return res.status(200).json({
      message: `${user.role.toUpperCase()} rejected and removed successfully`,
    });

  } catch (error) {
    console.error('RejectUser Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   PUT /api/admin/deactivate/:userId
// @desc    Deactivate any user account
// @access  Admin only
// -----------------------------------------------
const deactivateUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isActive = false;
    await user.save();

    return res.status(200).json({
      message: 'User account deactivated successfully',
    });

  } catch (error) {
    console.error('DeactivateUser Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   GET /api/admin/stats
// @desc    Get platform statistics
// @access  Admin only
// -----------------------------------------------
const getStats = async (req, res) => {
  try {
    const Donation = require('../models/Donation');

    // User stats
    const totalDonors = await User.countDocuments({ role: 'donor' });
    const totalNGOs = await User.countDocuments({ role: 'ngo', isApproved: true });
    const totalVolunteers = await User.countDocuments({ role: 'volunteer', isApproved: true });
    const pendingNGOs = await User.countDocuments({ role: 'ngo', isApproved: false });
    const pendingVolunteers = await User.countDocuments({ role: 'volunteer', isApproved: false });

    // Donation stats
    const totalDonations = await Donation.countDocuments();
    const pendingDonations = await Donation.countDocuments({ status: 'Pending' });
    const scheduledDonations = await Donation.countDocuments({ status: 'Scheduled' });
    const collectedDonations = await Donation.countDocuments({ status: 'Collected' });
    const deliveredDonations = await Donation.countDocuments({ status: 'Delivered' });

    return res.status(200).json({
      message: 'Stats fetched successfully',
      stats: {
        totalDonors,
        totalNGOs,
        totalVolunteers,
        pendingNGOs,
        pendingVolunteers,
        totalUsers: totalDonors + totalNGOs + totalVolunteers,
        totalDonations,
        pendingDonations,
        scheduledDonations,
        collectedDonations,
        deliveredDonations,
      },
    });

  } catch (error) {
    console.error('GetStats Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// ── Single clean export — no duplicates ──
module.exports = {
  getAllUsers,
  getPendingNGOs,
  getPendingVolunteers,
  approveUser,
  rejectUser,
  deactivateUser,
  getStats,
};