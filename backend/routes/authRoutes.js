// backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');
const { uploadDocuments } = require('../config/cloudinary');


router.post(
  '/register',
  uploadDocuments.array('documents', 3),
  register
);

// ─────────────────────────────────────────────
// POST /api/auth/login
// No file uploads needed for login
// ─────────────────────────────────────────────
router.post('/login', login);

module.exports = router;