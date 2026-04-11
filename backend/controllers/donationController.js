// backend/controllers/donationController.js
const Donation = require('../models/Donation');
const User = require('../models/User');
const { cloudinary } = require('../config/cloudinary');

// Add at the top of donationController.js
const {
  sendDonationPostedEmail,
  sendPickupScheduledEmail,
  sendDonationDeliveredEmail,
} = require('../utils/emailService');

// -----------------------------------------------
// @route   POST /api/donations
// @desc    Create a new donation (with optional images)
// @access  Donor only
// -----------------------------------------------
const createDonation = async (req, res) => {
  try {
    // TEMPORARY DEBUG - remove after fixing
    console.log('=== CREATE DONATION CALLED ===');
    console.log('Body:', req.body);
    console.log('Files:', req.files);
    console.log('User:', req.user?.id);

   const { title, description, category, condition, quantity, pickupAddress, landmark, city, latitude, longitude } = req.body;
if (!title || !description || !category || !condition || !quantity || !pickupAddress || !city) {
      return res.status(400).json({
        message: 'Please provide all required fields',
      });
    }

    

    // Process uploaded images from Cloudinary
    const images = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        images.push({
          url: file.path,
          publicId: file.filename,
        });
      });
    }

    const donation = new Donation({
  donor: req.user.id,
  title,
  description,
  category,
  condition,
  quantity,
  pickupAddress,
  landmark,
  city,
  latitude: latitude ? parseFloat(latitude) : null,   // ADD THIS
  longitude: longitude ? parseFloat(longitude) : null, // ADD THIS
  images,
});

    await donation.save();

// Send confirmation email to donor
sendDonationPostedEmail(
  req.user.email,
  req.user.name,
  title
).catch(err => console.error('Donation posted email failed:', err.message));

    return res.status(201).json({
      message: 'Donation posted successfully',
      donation,
    });

  } catch (error) {
    console.error('Create Donation Error FULL:', error);
    console.error('Create Donation Error MESSAGE:', error.message);
    console.error('Create Donation Error STACK:', error.stack);
    return res.status(500).json({ message: error.message || 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   GET /api/donations/my-donations
// @desc    Get all donations by logged-in donor
// @access  Donor only
// -----------------------------------------------
const getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user.id })
      .sort({ createdAt: -1 })
      .populate('assignedNGO', 'name organizationName phone');

    return res.status(200).json({
      donations,
    });

  } catch (error) {
    console.error('Get My Donations Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   GET /api/donations/:id
// @desc    Get single donation by ID
// @access  Private (any authenticated user)
// -----------------------------------------------
const getDonationById = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('donor', 'name email phone address')
      .populate('assignedNGO', 'name organizationName phone'); // ← make sure this line exists

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    return res.status(200).json({ donation });

  } catch (error) {
    console.error('Get Donation Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   PUT /api/donations/:id
// @desc    Update donation (only if status is Pending)
// @access  Donor only
// -----------------------------------------------
const updateDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    // Check ownership
    if (donation.donor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this donation' });
    }

    // Can only update if status is Pending
    if (donation.status !== 'Pending') {
      return res.status(400).json({
        message: 'Cannot update donation. It has already been scheduled or collected.',
      });
    }

    const { title, description, category, condition, quantity, pickupAddress, landmark, city } = req.body;

    // Update only the fields that were provided
    donation.title = title || donation.title;
    donation.description = description || donation.description;
    donation.category = category || donation.category;
    donation.condition = condition || donation.condition;
    donation.quantity = quantity || donation.quantity;
    donation.pickupAddress = pickupAddress || donation.pickupAddress;
    donation.landmark = landmark || donation.landmark;
    donation.city = city || donation.city;

    // If new images were uploaded, add them to existing images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => ({
        url: file.path,
        publicId: file.filename,
      }));

      // Make sure total images don't exceed 5
      const combined = [...donation.images, ...newImages];
      donation.images = combined.slice(0, 5);
    }

    await donation.save();

    return res.status(200).json({
      message: 'Donation updated successfully',
      donation,
    });

  } catch (error) {
    console.error('Update Donation Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   DELETE /api/donations/:id
// @desc    Delete donation (only if status is Pending)
// @access  Donor only
// -----------------------------------------------
const deleteDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    // Check ownership
    if (donation.donor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this donation' });
    }

    // Can only delete if status is Pending
    if (donation.status !== 'Pending') {
      return res.status(400).json({
        message: 'Cannot delete donation. It has already been scheduled or collected.',
      });
    }

    // Delete all images from Cloudinary before removing the donation
    // This prevents unused files building up in your Cloudinary account
    if (donation.images && donation.images.length > 0) {
      for (const image of donation.images) {
        try {
          await cloudinary.uploader.destroy(image.publicId);
        } catch (imgError) {
          // Log but don't stop the deletion if image removal fails
          console.error('Failed to delete image from Cloudinary:', imgError.message);
        }
      }
    }

    await Donation.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      message: 'Donation deleted successfully',
    });

  } catch (error) {
    console.error('Delete Donation Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   GET /api/donations/available/all
// @desc    Get all available donations for NGOs
// @access  NGO only
// -----------------------------------------------
const getAvailableDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ isActive: true })
      .sort({ createdAt: -1 })
      .populate('donor', 'name email phone address');

    return res.status(200).json({
      donations,
    });

  } catch (error) {
    console.error('Get Available Donations Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// GET /api/admin/all-users
// Returns all users grouped (for admin to view)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } })
      .select('-password')
      .sort({ createdAt: -1 });

    return res.status(200).json({ users });
  } catch (error) {
    console.error('Get All Users Error:', error.message);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// -----------------------------------------------
// @route   PUT /api/donations/:id/schedule
// @desc    Schedule pickup for a donation
// @access  NGO only
// -----------------------------------------------
const schedulePickup = async (req, res) => {
  try {
    const { scheduledPickupDate } = req.body;

    const donation = await Donation.findById(req.params.id);

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (donation.status !== 'Pending') {
      return res.status(400).json({
        message: 'Can only schedule pickups for pending donations',
      });
    }

    // Update donation status and assign this NGO
    donation.status = 'Scheduled';
    donation.assignedNGO = req.user.id;
    donation.scheduledPickupDate = scheduledPickupDate;

    await donation.save();

// Send pickup scheduled email to donor
const donor = await User.findById(donation.donor);
const ngo = await User.findById(req.user.id);

if (donor) {
  sendPickupScheduledEmail(
    donor.email,
    donor.name,
    donation.title,
    scheduledPickupDate,
    ngo?.organizationName || ngo?.name || 'ClothConnect NGO'
  ).catch(err => console.error('Pickup scheduled email failed:', err.message));
}

    return res.status(200).json({
      message: 'Pickup scheduled successfully',
      donation,
    });

  } catch (error) {
    console.error('Schedule Pickup Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   PUT /api/donations/:id/status
// @desc    Update donation status (Collected or Delivered)
// @access  NGO only
// -----------------------------------------------
const updateDonationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // Only allow Collected or Delivered through this route
    if (!['Collected', 'Delivered'].includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status. Only Collected or Delivered allowed.' 
      });
    }

    // Populate assignedNGO so we always get the full object
    const donation = await Donation.findById(req.params.id)
      .populate('assignedNGO', '_id name');

    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    // ── FIX 1: Only assigned NGO can update status ──
    if (!donation.assignedNGO || donation.assignedNGO._id.toString() !== req.user.id) {
      return res.status(403).json({ 
        message: 'Not authorized. Only the assigned NGO can update this status.' 
      });
    }

    // ── FIX 2: Cannot mark Collected before scheduled pickup date ──
    if (status === 'Collected' && donation.scheduledPickupDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const pickupDate = new Date(donation.scheduledPickupDate);
      pickupDate.setHours(0, 0, 0, 0);

      if (today < pickupDate) {
        return res.status(400).json({ 
          message: `Cannot mark as Collected before the scheduled pickup date: ${pickupDate.toLocaleDateString('en-GB')}` 
        });
      }
    }

    // ── FIX 3: Enforce correct status flow ──
    if (status === 'Collected' && donation.status !== 'Scheduled') {
      return res.status(400).json({ 
        message: 'Can only mark as Collected after Scheduled.' 
      });
    }

    if (status === 'Delivered' && donation.status !== 'Collected') {
      return res.status(400).json({ 
        message: 'Can only mark as Delivered after Collected.' 
      });
    }

    donation.status = status;
    await donation.save();

    // Send delivered email to donor when status becomes Delivered
    if (status === 'Delivered') {
      const donor = await User.findById(donation.donor);
      if (donor) {
        sendDonationDeliveredEmail(
          donor.email,
          donor.name,
          donation.title
        ).catch(err => console.error('Donation delivered email failed:', err.message));
      }
    }

    return res.status(200).json({
      message: `Donation marked as ${status} successfully`,
      donation,
    });

  } catch (error) {
    console.error('Update Status Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

module.exports = {
  createDonation,
  getMyDonations,
  getDonationById,
  updateDonation,
  deleteDonation,
  getAvailableDonations,
  schedulePickup,
  updateDonationStatus, // ADD THIS
};