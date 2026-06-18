const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const { sendGroupAssignmentEmail } = require('../utils/emailService');

// @route   POST /api/projects
// @desc    Create a new project
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Project title is required' });
    }

    const project = new Project({
      title,
      description: description || '',
      projectLead: req.user._id,
      members: [{ userId: req.user._id, status: 'project lead' }]
    });

    await project.save();

    // Add project to the lead's projects array
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { projects: project._id }
    });

    const populatedProject = await Project.findById(project._id)
      .populate('projectLead', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email job profileImage');

    res.status(201).json(populatedProject);
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/projects
// @desc    Get all projects the user belongs to (as lead OR member)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    // Find all projects where the user is either lead or a member
    const projects = await Project.find({
      $or: [
        { projectLead: req.user._id },
        { 'members.userId': req.user._id }
      ]
    })
      .populate('projectLead', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email job profileImage');

    // Also sync user.projects to stay consistent
    const projectIds = projects.map(p => p._id);
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { projects: { $each: projectIds } }
    });

    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/projects/:id
// @desc    Get project details
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('projectLead', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email job profileImage')
      .populate({
        path: 'tasks',
        populate: { path: 'assignedTo', select: 'firstName lastName email' }
      });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/projects/:id/members
// @desc    Add member to project
// @access  Private (project lead only)
router.post('/:id/members', protect, async (req, res) => {
  try {
    const { userId, status } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.projectLead.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only project lead can add members' });
    }

    const memberExists = project.members.some(m => m.userId.toString() === userId);
    if (memberExists) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    project.members.push({ userId, status: status || 'member' });
    await project.save();

    // ✅ Add project to the new member's projects array
    await User.findByIdAndUpdate(userId, {
      $addToSet: { projects: project._id }
    });

    // Get user details for notification
    const memberUser = await User.findById(userId);
    const leadUser = await User.findById(project.projectLead);

    // Create notification for the new member
    await Notification.create({
      recipient: userId,
      sender: req.user._id,
      type: 'group_added',
      message: `${leadUser.firstName} ${leadUser.lastName} added you to the project: "${project.title}"`,
    });

    // Emit socket event for real-time notification
    if (req.app.get('io')) {
      req.app.get('io').to(`user_${userId}`).emit('notification', {
        type: 'group_added',
        message: `${leadUser.firstName} ${leadUser.lastName} added you to: "${project.title}"`,
        projectId: project._id,
      });
    }

    // Send email notification if user has email notifications enabled
    if (memberUser && memberUser.settings?.emailNotifications) {
      await sendGroupAssignmentEmail(memberUser, project, leadUser);
    }

    const updatedProject = await Project.findById(project._id)
      .populate('projectLead', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email job profileImage');

    res.json(updatedProject);
  } catch (error) {
    console.error('Add member error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/projects/:id/members/:memberId
// @desc    Update member status
// @access  Private (project lead only)
router.put('/:id/members/:memberId', protect, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !['project lead', 'member'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.projectLead.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only project lead can update members' });
    }

    const member = project.members.find(m => m.userId.toString() === req.params.memberId);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    member.status = status;
    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate('projectLead', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email job profileImage');

    res.json(updatedProject);
  } catch (error) {
    console.error('Update member error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/projects/:id/members/:memberId
// @desc    Remove member from project
// @access  Private (project lead only)
router.delete('/:id/members/:memberId', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.projectLead.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only project lead can remove members' });
    }

    project.members = project.members.filter(
      m => m.userId.toString() !== req.params.memberId
    );

    await project.save();

    // ✅ Remove project from the removed member's projects array
    await User.findByIdAndUpdate(req.params.memberId, {
      $pull: { projects: project._id }
    });

    const updatedProject = await Project.findById(project._id)
      .populate('projectLead', 'firstName lastName email')
      .populate('members.userId', 'firstName lastName email job profileImage');

    res.json(updatedProject);
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

// @route   DELETE /api/projects/:id
// @desc    Delete a project (project lead only)
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.projectLead.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Only the project lead can delete this group' });

    // Remove project from every member's projects array
    const memberIds = project.members.map(m => m.userId);
    await User.updateMany(
      { _id: { $in: memberIds } },
      { $pull: { projects: project._id } }
    );

    // Delete all messages belonging to this group chat
    await Message.deleteMany({ roomId: String(project._id) });

    await project.deleteOne();

    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});