// backend/models/Campaign.js
const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema(
  {
    // NGO who created the campaign
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Campaign details
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },

    // Target amount in NPR
    targetAmount: {
      type: Number,
      required: true,
      min: 100,
    },

    // Total amount collected so far
    collectedAmount: {
      type: Number,
      default: 0,
    },

    // Number of supporters
    supporterCount: {
      type: Number,
      default: 0,
    },

    // Campaign status
    status: {
      type: String,
      enum: ['Active', 'Fulfilled', 'Expired'],
      default: 'Active',
    },

    // End date for campaign
    endDate: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Campaign', campaignSchema);