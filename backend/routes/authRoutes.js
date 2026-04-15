const express = require('express');
const router = express.Router();
const { register, login, forgotPassword, resetPassword } = require('../controllers/authController');
const { uploadDocuments } = require('../config/cloudinary');

router.post('/register', uploadDocuments.array('documents', 3), register);
router.post('/login', login);

// ── Forgot / Reset Password Routes ──
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

module.exports = router;