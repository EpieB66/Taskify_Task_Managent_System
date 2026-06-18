const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Task = require('../models/Task');
const Project = require('../models/Project');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const History = require('../models/History');
const { protect } = require('../middleware/auth');

// All admin routes require authentication
router.use(protect);

// ─── USERS ─────────────────────────────────────────────────────────────────────

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get single user
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update user
router.put('/users/:id', async (req, res) => {
  try {
    const { firstName, lastName, email, job, profileImage, subscription, settings } = req.body;
    const updateData = {};
    
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (email) updateData.email = email;
    if (job) updateData.job = job;
    if (profileImage !== undefined) updateData.profileImage = profileImage;
    if (subscription) updateData.subscription = subscription;
    if (settings) updateData.settings = settings;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── TASKS ─────────────────────────────────────────────────────────────────────

// Get all tasks
router.get('/tasks', async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate('creator', 'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email')
      .populate('projectId', 'title')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error('Get tasks error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get single task
router.get('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('creator', 'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email')
      .populate('projectId', 'title');
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (err) {
    console.error('Get task error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update task
router.put('/tasks/:id', async (req, res) => {
  try {
    const { summary, description, status, priority, startDate, dueDate, assignedTo } = req.body;
    const updateData = {};
    
    if (summary) updateData.summary = summary;
    if (description) updateData.description = description;
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (startDate) updateData.startDate = startDate;
    if (dueDate) updateData.dueDate = dueDate;
    if (assignedTo) updateData.assignedTo = assignedTo;

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('creator', 'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email')
      .populate('projectId', 'title');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete task
router.delete('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error('Delete task error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── PROJECTS ───────────────────────────────────────────────────────────────────

// Get all projects
router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('projectLead', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email')
      .populate('tasks')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    console.error('Get projects error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get single project
router.get('/projects/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('projectLead', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email')
      .populate('tasks');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (err) {
    console.error('Get project error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update project
router.put('/projects/:id', async (req, res) => {
  try {
    const { title, description, members } = req.body;
    const updateData = {};
    
    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (members) updateData.members = members;

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('projectLead', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email')
      .populate('tasks');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (err) {
    console.error('Update project error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete project
router.delete('/projects/:id', async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    console.error('Delete project error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── MESSAGES ───────────────────────────────────────────────────────────────────

// Get all messages
router.get('/messages', async (req, res) => {
  try {
    const messages = await Message.find()
      .populate('sender', 'firstName lastName email')
      .populate('receiver', 'firstName lastName email')
      .sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    console.error('Get messages error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete message
router.delete('/messages/:id', async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    res.json({ message: 'Message deleted successfully' });
  } catch (err) {
    console.error('Delete message error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── NOTIFICATIONS ───────────────────────────────────────────────────────────────

// Get all notifications
router.get('/notifications', async (req, res) => {
  try {
    const notifications = await Notification.find()
      .populate('recipient', 'firstName lastName email')
      .populate('sender', 'firstName lastName email')
      .populate('task', 'summary')
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    console.error('Get notifications error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete notification
router.delete('/notifications/:id', async (req, res) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.json({ message: 'Notification deleted successfully' });
  } catch (err) {
    console.error('Delete notification error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── HISTORY ────────────────────────────────────────────────────────────────────

// Get all history
router.get('/history', async (req, res) => {
  try {
    const history = await History.find()
      .populate('user', 'firstName lastName email')
      .populate('originalTaskId', 'summary')
      .sort({ completedAt: -1 });
    res.json(history);
  } catch (err) {
    console.error('Get history error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete history entry
router.delete('/history/:id', async (req, res) => {
  try {
    const history = await History.findByIdAndDelete(req.params.id);
    if (!history) {
      return res.status(404).json({ message: 'History entry not found' });
    }
    res.json({ message: 'History entry deleted successfully' });
  } catch (err) {
    console.error('Delete history error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── DASHBOARD STATS ────────────────────────────────────────────────────────────

// Get admin dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const taskCount = await Task.countDocuments();
    const projectCount = await Project.countDocuments();
    const messageCount = await Message.countDocuments();
    const notificationCount = await Notification.countDocuments();
    const historyCount = await History.countDocuments();

    const tasksByStatus = await Task.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const tasksByPriority = await Task.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const usersBySubscription = await User.aggregate([
      { $group: { _id: '$subscription', count: { $sum: 1 } } }
    ]);

    res.json({
      userCount,
      taskCount,
      projectCount,
      messageCount,
      notificationCount,
      historyCount,
      tasksByStatus,
      tasksByPriority,
      usersBySubscription
    });
  } catch (err) {
    console.error('Get stats error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
