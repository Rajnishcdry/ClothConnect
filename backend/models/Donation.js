// backend/models/Donation.js
const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedNGO: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // Clothing details
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Men's Clothing",
        "Women's Clothing",
        "Children's Clothing",
        'Winter Wear',
        'Shoes & Footwear',
        'Accessories',
        'Other',
      ],
    },
    condition: {
      type: String,
      required: true,
      enum: ['New', 'Good', 'Fair'],
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    // Location details
    pickupAddress: {
      type: String,
      required: true,
    },
    landmark: {
      type: String,
      default: '',      // changed from required to optional
    },
    city: {
      type: String,
      required: true,
    },

    // ── MAP COORDINATES ──
    // These are saved when donor picks location on the map
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },

    // Images — stores Cloudinary URL and publicId
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],

    // Status flow: Pending → Scheduled → Collected → Delivered
    status: {
      type: String,
      enum: ['Pending', 'Scheduled', 'Collected', 'Delivered'],
      default: 'Pending',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    scheduledPickupDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Donation', donationSchema);