// backend/routes/donationRoutes.js
const express = require('express');
const router = express.Router();
const {
  createDonation,
  getMyDonations,
  getDonationById,
  updateDonation,
  deleteDonation,
  getAvailableDonations,
  schedulePickup,
  updateDonationStatus, 
} = require('../controllers/donationController');

const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

// ── Custom multer error handler middleware ──
// This catches any error thrown by multer/cloudinary upload
const handleUploadError = (err, req, res, next) => {
  if (err) {
    console.error('Upload error caught:', err);
    return res.status(400).json({ 
      message: err.message || 'File upload failed. Please try again.' 
    });
  }
  next();
};

// ── DONOR ROUTES ──
router.post(
  '/',
  protect,
  authorizeRoles('donor'),
  (req, res, next) => {
    // Wrap upload in a function to catch multer errors properly
    upload.array('images', 5)(req, res, (err) => {
      if (err) {
        console.error('Multer error:', err);
        return res.status(400).json({ 
          message: err.message || 'Image upload failed.' 
        });
      }
      next();
    });
  },
  createDonation
);

router.get('/my-donations', protect, authorizeRoles('donor'), getMyDonations);

router.put(
  '/:id',
  protect,
  authorizeRoles('donor'),
  (req, res, next) => {
    upload.array('images', 5)(req, res, (err) => {
      if (err) {
        console.error('Multer error:', err);
        return res.status(400).json({ 
          message: err.message || 'Image upload failed.' 
        });
      }
      next();
    });
  },
  updateDonation
);

router.delete('/:id', protect, authorizeRoles('donor'), deleteDonation);

// ── NGO ROUTES ──
router.get('/available/all', protect, authorizeRoles('ngo'), getAvailableDonations);
router.put('/:id/schedule', protect, authorizeRoles('ngo'), schedulePickup);
router.put('/:id/status', protect, authorizeRoles('ngo'), updateDonationStatus);

// ── SHARED ROUTES ──
router.get('/:id', protect, getDonationById);

module.exports = router;