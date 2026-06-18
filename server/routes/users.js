// FIX #3: This file was a blank Express generator stub — every /api/users/* call returned 404.
// Now implements all routes that api.js and AuthContext call.

const express = require('express');
const router  = express.Router();
const { body, query, validationResult } = require('express-validator');
const User    = require('../models/User');
const { protect } = require('../middleware/auth');

// All user routes require authentication
router.use(protect);

// ─── GET /api/users/search?query=... ─────────────────────────────────────────
// Used by Team page to find users to add to a project
router.get('/search', [
  query('query').trim().isLength({ min: 2 }).withMessage('Search query must be at least 2 characters')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  try {
    const q = req.query.query;
    const users = await User.find({
      _id: { $ne: req.user._id },          // exclude current user
      $or: [
        { firstName: { $regex: q, $options: 'i' } },
        { lastName:  { $regex: q, $options: 'i' } },
        { email:     { $regex: q, $options: 'i' } }
      ]
    })
    .select('firstName lastName email job profileImage subscription')
    .limit(20);

    res.json(users);
  } catch (err) {
    console.error('User search error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── PUT /api/users/profile ───────────────────────────────────────────────────
router.put('/profile', [
  body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
  body('job').optional().trim().notEmpty().withMessage('Job cannot be empty')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  try {
    const { firstName, lastName, email, job, profileImage } = req.body;

    // Check email uniqueness if being changed
    if (email && email !== req.user.email) {
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { firstName, lastName, email, job, profileImage } },
      { new: true, runValidators: true }
    ).select('-password');

    res.json(updated);
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── PUT /api/users/settings ──────────────────────────────────────────────────
router.put('/settings', async (req, res) => {
  try {
    const allowed = ['emailNotifications', 'deadlineNotifications',
                     'chatNotifications', 'darkMode', 'language'];
    const updates = {};
    allowed.forEach(key => {
      if (req.body[key] !== undefined) updates[`settings.${key}`] = req.body[key];
    });

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true }
    ).select('-password');

    res.json(updated.settings);
  } catch (err) {
    console.error('Update settings error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── PUT /api/users/subscription ─────────────────────────────────────────────
router.put('/subscription', [
  body('subscription').isIn(['basic', 'premium']).withMessage('Invalid subscription type')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  try {
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { subscription: req.body.subscription } },
      { new: true }
    ).select('-password');

    res.json(updated);
  } catch (err) {
    console.error('Update subscription error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── PUT /api/users/password ──────────────────────────────────────────────────
// Change password while logged in (from Profile > Security tab)
router.put('/password', [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  body('confirmPassword').custom((v, { req }) => {
    if (v !== req.body.newPassword) throw new Error('Passwords do not match');
    return true;
  })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  try {
    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(req.body.currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = req.body.newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;