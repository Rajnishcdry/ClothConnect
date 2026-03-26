// backend/routes/campaignRoutes.js
const express = require('express');
const router = express.Router();
const {
  createCampaign,
  getAllCampaigns,
  getNGOCampaigns,
  donateToCampaign,
  getCampaignTransactions,
  initiatePayment,
  verifyPayment,
} = require('../controllers/campaignController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Public routes (any logged in user)
router.get('/', protect, getAllCampaigns);

// ── IMPORTANT: specific routes must come BEFORE /:id routes ──
router.get('/ngo', protect, authorizeRoles('ngo'), getNGOCampaigns);
router.get('/payment-verify', protect, verifyPayment);

// NGO routes
router.post('/', protect, authorizeRoles('ngo'), createCampaign);
router.get('/:id/transactions', protect, authorizeRoles('ngo'), getCampaignTransactions);
router.post('/:id/initiate', protect, initiatePayment);
router.post('/:id/donate', protect, donateToCampaign);

module.exports = router;