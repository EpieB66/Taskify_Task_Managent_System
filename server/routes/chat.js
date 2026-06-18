const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Project = require('../models/Project');
const { protect, premiumOnly } = require('../middleware/auth');

// @route   GET /api/chat/group/:projectId
// @desc    Get all messages for a project group chat
// @access  Private (any project member)
router.get('/group/:projectId', protect, async (req, res) => {
  try {
    const { projectId } = req.params;

    // Verify the user is a member of this project
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const isMember = project.members.some(
      m => m.userId.toString() === req.user._id.toString()
    );
    if (!isMember) return res.status(403).json({ message: 'Not a member of this project' });

    const messages = await Message.find({ roomId: projectId })
      .populate('sender', 'firstName lastName profileImage')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.error('Get group messages error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/chat/group/:projectId
// @desc    Send a message to a project group chat
// @access  Private (any project member)
router.post('/group/:projectId', protect, async (req, res) => {
  try {
    const { projectId } = req.params;
    const { content } = req.body;

    if (!content?.trim()) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    // Verify membership
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const isMember = project.members.some(
      m => m.userId.toString() === req.user._id.toString()
    );
    if (!isMember) return res.status(403).json({ message: 'Not a member of this project' });

    const message = await Message.create({
      sender: req.user._id,
      receiver: null,
      roomId: projectId,
      content: content.trim(),
    });

    const populated = await Message.findById(message._id)
      .populate('sender', 'firstName lastName profileImage');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Send group message error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/chat/conversations
// @desc    Get user's conversations list
// @access  Private
router.get('/conversations', protect, async (req, res) => {
  try {
    const messages = await Message.aggregate([
      { $match: { $or: [{ sender: req.user._id }, { receiver: req.user._id }] } },
      { $sort: { createdAt: -1 } },
      { $group: { _id: '$roomId', lastMessage: { $first: '$$ROOT' } } },
    ]);

    const populated = await Message.populate(messages, [
      { path: 'lastMessage.sender',   select: 'firstName lastName profileImage' },
      { path: 'lastMessage.receiver', select: 'firstName lastName profileImage' },
    ]);

    res.json(populated);
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
// ── PUT /api/chat/messages/read/:roomId ───────────────────────────────────────
router.put('/messages/read/:roomId', protect, 
  // premiumOnly, 
  async (req, res) => {
  try {
    await Message.updateMany(
      { roomId: req.params.roomId, receiver: req.user._id, read: false },
      { read: true }
    );
    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/chat/messages/:roomId  (premium 1-on-1)
router.get('/messages/:roomId', protect,
  //  premiumOnly, 
   async (req, res) => {
  try {
    const messages = await Message.find({ roomId: req.params.roomId })
      .populate('sender',   'firstName lastName profileImage')
      .populate('receiver', 'firstName lastName profileImage')
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/chat/messages  (premium 1-on-1)
router.post('/messages', protect, premiumOnly, async (req, res) => {
  try {
    const { receiverId, content, roomId } = req.body;
    if (!receiverId || !content || !roomId)
      return res.status(400).json({ message: 'All fields are required' });

    const message = await Message.create({ sender: req.user._id, receiver: receiverId, content, roomId });
    const populated = await Message.findById(message._id)
      .populate('sender',   'firstName lastName profileImage')
      .populate('receiver', 'firstName lastName profileImage');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;