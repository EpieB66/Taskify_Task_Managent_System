const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const History = require('../models/History');
const Assignment = require('../models/Assignment');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   GET /api/analytics/dashboard
// @desc    Get dashboard analytics
// @access  Private
router.get('/dashboard', protect, async (req, res) => {
  try {
    // Total projects (excluding DONE tasks - they appear only in History)
    const totalProjects = await Task.countDocuments({
      $or: [
        { creator: req.user._id },
        { assignedTo: req.user._id }
      ],
      status: { $ne: 'DONE' }
    });

    // Completed projects - count from history (total ever completed)
    const completedProjects = await History.countDocuments({
      user: req.user._id
    });

    // Running projects
    const runningProjects = await Task.countDocuments({
      $or: [
        { creator: req.user._id },
        { assignedTo: req.user._id }
      ],
      status: 'IN PROGRESS'
    });

    // Todo projects
    const todoProjects = await Task.countDocuments({
      $or: [
        { creator: req.user._id },
        { assignedTo: req.user._id }
      ],
      status: 'TO DO'
    });

    // Get collaborators count
    const user = await User.findById(req.user._id);
    const collaboratorsCount = user.collaborators.length;

    // Get tasks assigned count (tasks assigned to the user)
    const tasksAssigned = await Assignment.countDocuments({
      assignedTo: req.user._id
    });

    // Get tasks created count (tasks created by the user)
    const tasksCreated = await Task.countDocuments({
      creator: req.user._id
    });

    // Get next task (earliest due date that's not done)
    const nextTask = await Task.findOne({
      $or: [
        { creator: req.user._id },
        { assignedTo: req.user._id }
      ],
      status: { $ne: 'DONE' },
      dueDate: { $gte: new Date() }
    })
      .sort({ dueDate: 1 })
      .populate('assignedTo', 'firstName lastName');

    res.json({
      totalProjects,
      completedProjects,
      runningProjects,
      todoProjects,
      collaboratorsCount,
      tasksAssigned,
      tasksCreated,
      nextTask
    });
  } catch (error) {
    console.error('Get dashboard analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/analytics/weekly
// @desc    Get weekly progress analytics
// @access  Private
router.get('/weekly', protect, async (req, res) => {
  try {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyData = [];

    for (let i = 0; i < 7; i++) {
      const currentDay = new Date(startOfWeek);
      currentDay.setDate(startOfWeek.getDate() + i);
      
      const nextDay = new Date(currentDay);
      nextDay.setDate(currentDay.getDate() + 1);

      // Count tasks completed on this day
      const completedCount = await History.countDocuments({
        user: req.user._id,
        completedAt: {
          $gte: currentDay,
          $lt: nextDay
        }
      });

      // Count total tasks for this day (that had due date on this day, excluding DONE tasks)
      const totalTasks = await Task.countDocuments({
        $or: [
          { creator: req.user._id },
          { assignedTo: req.user._id }
        ],
        status: { $ne: 'DONE' },
        dueDate: {
          $gte: currentDay,
          $lt: nextDay
        }
      });

      // Count tasks created on this day
      const createdCount = await Task.countDocuments({
        creator: req.user._id,
        createdAt: {
          $gte: currentDay,
          $lt: nextDay
        }
      });

      // Count tasks assigned on this day
      const assignedCount = await Assignment.countDocuments({
        assignedTo: req.user._id,
        assignedAt: {
          $gte: currentDay,
          $lt: nextDay
        }
      });

      const percentage = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

      weeklyData.push({
        day: days[i],
        completed: completedCount,
        total: totalTasks,
        created: createdCount,
        assigned: assignedCount,
        percentage
      });
    }

    res.json(weeklyData);
  } catch (error) {
    console.error('Get weekly analytics error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/analytics/history
// @desc    Get task history
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    const history = await History.find({ user: req.user._id })
      .populate('task.assignedTo', 'firstName lastName')
      .sort({ completedAt: -1 });

    res.json(history);
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/analytics/history/:id
// @desc    Delete a history item
// @access  Private
router.delete('/history/:id', protect, async (req, res) => {
  try {
    const historyItem = await History.findById(req.params.id);

    if (!historyItem) {
      return res.status(404).json({ message: 'History item not found' });
    }

    if (historyItem.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await historyItem.deleteOne();
    res.json({ message: 'History item deleted' });
  } catch (error) {
    console.error('Delete history error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/analytics/history
// @desc    Clear all history
// @access  Private
router.delete('/history', protect, async (req, res) => {
  try {
    await History.deleteMany({ user: req.user._id });
    res.json({ message: 'History cleared successfully' });
  } catch (error) {
    console.error('Clear history error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/analytics/history/:id/redo
// @desc    Redo a task from history
// @access  Private
router.put('/history/:id/redo', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const historyItem = await History.findById(req.params.id);

    if (!historyItem) {
      return res.status(404).json({ message: 'History item not found' });
    }

    if (!['TO DO', 'IN PROGRESS'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status for redo' });
    }

    // Update the original task if it still exists
    const task = await Task.findById(historyItem.originalTaskId);

    if (task) {
      task.status = status;
      await task.save();
    }

    // Remove from history
    await historyItem.deleteOne();

    res.json({ message: 'Task restored successfully', task });
  } catch (error) {
    console.error('Redo task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
