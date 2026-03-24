// backend/config/cloudinary.js
require('dotenv').config();
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Connect to Cloudinary using credentials from .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ─────────────────────────────────────────────
// Storage 1: DONATION IMAGES
// Used when donor posts a donation with photos
// ─────────────────────────────────────────────
const donationStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'clothconnect/donations',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 800, height: 600, crop: 'limit' }],
  },
});

const upload = multer({
  storage: donationStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max per image
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  },
});

// ─────────────────────────────────────────────
// Storage 2: VERIFICATION DOCUMENTS
// Used when NGO/Volunteer uploads documents during registration
// Separate folder, higher size limit, accepts PDF too
// ─────────────────────────────────────────────
const documentStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'clothconnect/documents',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
    // No transformation — keep original quality for documents
  },
});

const uploadDocuments = multer({
  storage: documentStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max per document
  fileFilter: (req, file, cb) => {
    // Allow images and PDFs
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only image or PDF files are allowed for documents!'), false);
    }
  },
});

module.exports = { cloudinary, upload, uploadDocuments };