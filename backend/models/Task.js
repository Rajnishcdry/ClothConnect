// backend/models/Task.js
const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    // NGO who created the task
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Volunteer who accepted the task (null until someone accepts)
    acceptedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // Task details
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    taskType: {
      type: String,
      required: true,
      enum: ['Collection', 'Distribution', 'Sorting', 'Other'],
    },
    location: {
      type: String,
      required: true,
    },
    taskDate: {
      type: Date,
      required: true,
    },

    // Task status flow: Open → Accepted → Completed
    status: {
      type: String,
      enum: ['Open', 'Accepted', 'Completed'],
      default: 'Open',
    },

    // When volunteer marks as completed
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);