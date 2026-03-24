// backend/controllers/taskController.js
const User = require('../models/User');
const Task = require('../models/Task');
const { sendTaskAcceptedEmail } = require('../utils/emailService');

// -----------------------------------------------
// @route   POST /api/tasks
// @desc    NGO creates a new task
// @access  NGO only
// -----------------------------------------------
const createTask = async (req, res) => {
  try {
    const { title, description, taskType, location, taskDate } = req.body;

    if (!title || !description || !taskType || !location || !taskDate) {
      return res.status(400).json({ message: 'Please fill all required fields.' });
    }

    const task = new Task({
      createdBy: req.user.id,
      title,
      description,
      taskType,
      location,
      taskDate,
    });

    await task.save();

    return res.status(201).json({
      message: 'Task created successfully!',
      task,
    });

  } catch (error) {
    console.error('Create Task Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   GET /api/tasks/available
// @desc    Get all open tasks for volunteers to see
// @access  Volunteer only
// -----------------------------------------------
const getAvailableTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ status: 'Open' })
      .populate('createdBy', 'name organizationName phone')
      .sort({ taskDate: 1 });

    return res.status(200).json({ tasks });

  } catch (error) {
    console.error('Get Available Tasks Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   GET /api/tasks/my-tasks
// @desc    Get tasks accepted by logged in volunteer
// @access  Volunteer only
// -----------------------------------------------
const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ acceptedBy: req.user.id })
      .populate('createdBy', 'name organizationName phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({ tasks });

  } catch (error) {
    console.error('Get My Tasks Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   GET /api/tasks/ngo-tasks
// @desc    Get all tasks created by logged in NGO
// @access  NGO only
// -----------------------------------------------
const getNGOTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ createdBy: req.user.id })
      .populate('acceptedBy', 'name phone email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ tasks });

  } catch (error) {
    console.error('Get NGO Tasks Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   PUT /api/tasks/:id/accept
// @desc    Volunteer accepts a task
// @access  Volunteer only
// -----------------------------------------------
const acceptTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    if (task.status !== 'Open') {
      return res.status(400).json({ message: 'This task has already been accepted.' });
    }

    task.status = 'Accepted';
    task.acceptedBy = req.user.id;
    await task.save();

    // Send confirmation email to volunteer
    const ngo = await User.findById(task.createdBy);
    sendTaskAcceptedEmail(
      req.user.email,
      req.user.name,
      task.title,
      task.taskDate,
      task.location,
      ngo?.organizationName || ngo?.name || 'ClothConnect NGO'
    ).catch(err => console.error('Task accepted email failed:', err.message));

    return res.status(200).json({
      message: 'Task accepted successfully!',
      task,
    });

  } catch (error) {
    console.error('Accept Task Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   PUT /api/tasks/:id/complete
// @desc    Volunteer marks task as completed
// @access  Volunteer only
// -----------------------------------------------
const completeTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    // Only the volunteer who accepted can complete it
    if (task.acceptedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    if (task.status !== 'Accepted') {
      return res.status(400).json({ message: 'Task must be accepted before completing.' });
    }

    // ── Check if task date has passed ──
    // Volunteer cannot mark complete before the scheduled task date
    const taskDate = new Date(task.taskDate);
    const today = new Date();

    // Set both to start of day for fair comparison
    taskDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    if (today < taskDate) {
      return res.status(400).json({
        message: 'You cannot mark this task as completed before the task date (' +
          new Date(task.taskDate).toLocaleDateString() + ').',
      });
    }

    task.status = 'Completed';
    task.completedAt = new Date();
    await task.save();

    return res.status(200).json({
      message: 'Task marked as completed!',
      task,
    });

  } catch (error) {
    console.error('Complete Task Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// -----------------------------------------------
// @route   DELETE /api/tasks/:id
// @desc    NGO deletes a task (only if Open)
// @access  NGO only
// -----------------------------------------------
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    if (task.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    if (task.status !== 'Open') {
      return res.status(400).json({ message: 'Cannot delete a task that has been accepted.' });
    }

    await Task.findByIdAndDelete(req.params.id);

    return res.status(200).json({ message: 'Task deleted successfully.' });

  } catch (error) {
    console.error('Delete Task Error:', error.message);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

module.exports = {
  createTask,
  getAvailableTasks,
  getMyTasks,
  getNGOTasks,
  acceptTask,
  completeTask,
  deleteTask,
};