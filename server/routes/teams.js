const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

// @route   GET /api/teams/collaborators
// @desc    Get user's collaborators
// @access  Private
router.get('/collaborators', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('collaborators', 'firstName lastName email job profileImage');

    // Get active task count for each collaborator
    const collaboratorsWithTasks = await Promise.all(
      user.collaborators.map(async (collaborator) => {
        const activeTasks = await Task.countDocuments({
          assignedTo: collaborator._id,
          status: { $ne: 'DONE' }
        });

        return {
          ...collaborator.toObject(),
          activeTasksCount: activeTasks
        };
      })
    );

    res.json(collaboratorsWithTasks);
  } catch (error) {
    console.error('Get collaborators error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/teams/collaborators
// @desc    Add a collaborator
// @access  Private
router.post('/collaborators', protect, async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const user = await User.findById(req.user._id);
    const collaborator = await User.findById(userId);

    if (!collaborator) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already a collaborator
    if (user.collaborators.includes(userId)) {
      return res.status(400).json({ message: 'User is already a collaborator' });
    }

    // Add to both users' collaborators list
    user.collaborators.push(userId);
    collaborator.collaborators.push(req.user._id);

    await user.save();
    await collaborator.save();

    const updatedUser = await User.findById(req.user._id)
      .populate('collaborators', 'firstName lastName email job profileImage');

    res.json(updatedUser.collaborators);
  } catch (error) {
    console.error('Add collaborator error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/teams/collaborators/:id
// @desc    Remove a collaborator
// @access  Private
router.delete('/collaborators/:id', protect, async (req, res) => {
  try {
    const collaboratorId = req.params.id;

    const user = await User.findById(req.user._id);
    const collaborator = await User.findById(collaboratorId);

    if (!collaborator) {
      return res.status(404).json({ message: 'Collaborator not found' });
    }

    // Remove from both users' collaborators list
    user.collaborators = user.collaborators.filter(
      id => id.toString() !== collaboratorId
    );
    collaborator.collaborators = collaborator.collaborators.filter(
      id => id.toString() !== req.user._id.toString()
    );

    await user.save();
    await collaborator.save();

    res.json({ message: 'Collaborator removed successfully' });
  } catch (error) {
    console.error('Remove collaborator error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/teams/assign-task
// @desc    Assign a task to a collaborator
// @access  Private
router.post('/assign-task', protect, async (req, res) => {
  try {
    const { taskId, collaboratorId } = req.body;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the task creator can assign collaborators' });
    }

    // Check if collaborator is in user's collaborators list
    const user = await User.findById(req.user._id);
    if (!user.collaborators.includes(collaboratorId)) {
      return res.status(400).json({ message: 'User is not in your collaborators list' });
    }

    // Add collaborator to task if not already assigned
    if (!task.assignedTo.includes(collaboratorId)) {
      task.assignedTo.push(collaboratorId);
      await task.save();
    }

    const populatedTask = await Task.findById(task._id)
      .populate('creator', 'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email job profileImage');

    res.json(populatedTask);
  } catch (error) {
    console.error('Assign task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
