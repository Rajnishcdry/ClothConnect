// backend/models/Transaction.js
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    // Who donated
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Which campaign
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },

    // Amount in NPR
    amount: {
      type: Number,
      required: true,
    },

    // Khalti payment token
    khaltiToken: {
      type: String,
      required: true,
    },

    // Khalti transaction ID after verification
    khaltiTransactionId: {
      type: String,
      default: '',
    },

    // Payment status
    status: {
      type: String,
      enum: ['Pending', 'Completed', 'Failed'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);