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

// ── DONOR ROUTES ──
// POST /api/donations — create new donation with optional images
router.post(
  '/',
  protect,
  authorizeRoles('donor'),
  upload.array('images', 5),
  createDonation
);

// GET /api/donations/my-donations — get logged in donor's donations
router.get('/my-donations', protect, authorizeRoles('donor'), getMyDonations);

// PUT /api/donations/:id — update donation (Pending only)
router.put(
  '/:id',
  protect,
  authorizeRoles('donor'),
  upload.array('images', 5),
  updateDonation
);

// DELETE /api/donations/:id — delete donation (Pending only)
router.delete('/:id', protect, authorizeRoles('donor'), deleteDonation);

// ── NGO ROUTES ──
// GET /api/donations/available/all — get all available donations
router.get('/available/all', protect, authorizeRoles('ngo'), getAvailableDonations);

// PUT /api/donations/:id/schedule — schedule a pickup
router.put('/:id/schedule', protect, authorizeRoles('ngo'), schedulePickup);

// PUT /api/donations/:id/status — mark as Collected or Delivered
router.put('/:id/status', protect, authorizeRoles('ngo'), updateDonationStatus);

// ── SHARED ROUTES ──
// GET /api/donations/:id — view single donation
router.get('/:id', protect, getDonationById);

module.exports = router;