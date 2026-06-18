const express   = require('express');
const router    = express.Router();
const jwt       = require('jsonwebtoken');
const crypto    = require('crypto');
const { body, validationResult } = require('express-validator');
const User      = require('../models/User');
const { protect } = require('../middleware/auth');

// ─── Helper ───────────────────────────────────────────────────────────────────
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'taskify_secret_key', {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });

const safeUser = (user, token) => ({
  _id:          user._id,
  firstName:    user.firstName,
  lastName:     user.lastName,
  email:        user.email,
  job:          user.job,
  subscription: user.subscription,
  settings:     user.settings,
  ...(token && { token })
});

// ─── POST /api/auth/register ──────────────────────────────────────────────────
router.post('/register', [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  // FIX #10: stronger password validation on registration
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  // FIX #7: confirm-password validation (value sent as confirmPassword)
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match');
    return true;
  }),
  body('job').trim().notEmpty().withMessage('Job/Career is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  }

  try {
    const { firstName, lastName, email, password, job } = req.body;

    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const user  = await User.create({ firstName, lastName, email, password, job });
    const token = generateToken(user._id);

    res.status(201).json(safeUser(user, token));
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  try {
    const { email, password } = req.body;

    // FIX #9: fetch loginAttempts + lockUntil (excluded by default select)
    const user = await User.findOne({ email }).select('+loginAttempts +lockUntil');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // FIX #9: check account lock before verifying password
    if (user.isLocked) {
      const minutesLeft = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(423).json({
        message: `Account temporarily locked. Try again in ${minutesLeft} minute(s).`
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await user.incrementLoginAttempts();
      const attemptsLeft = 5 - (user.loginAttempts + 1);
      const hint = attemptsLeft > 0 ? ` (${attemptsLeft} attempt(s) remaining)` : '';
      return res.status(401).json({ message: `Invalid credentials${hint}` });
    }

    // Successful login — reset counter
    await user.resetLoginAttempts();

    const token = generateToken(user._id);
    res.json(safeUser(user, token));
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('collaborators', 'firstName lastName email job profileImage');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── POST /api/auth/forgot-password (FIX #6) ─────────────────────────────────
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  try {
    const user = await User.findOne({ email: req.body.email });

    // Always return 200 so we don't reveal whether an email exists
    if (!user) {
      return res.json({ message: 'If that email exists, a reset link has been sent.' });
    }

    const resetToken = user.generatePasswordResetToken();
    await user.save({ validateBeforeSave: false });

    // If email is configured, send it; otherwise log the link (dev mode)
    const resetUrl = `${process.env.FRONTEND_ORIGIN || 'http://localhost:5173'}/reset-password/${resetToken}`;

    if (process.env.SMTP_HOST) {
      try {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 587,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        });
        await transporter.sendMail({
          from: process.env.FROM_EMAIL || 'noreply@taskify.app',
          to: user.email,
          subject: 'Taskify — Reset your password',
          html: `
            <h2>Password Reset Request</h2>
            <p>Click the link below to reset your password. This link expires in 30 minutes.</p>
            <a href="${resetUrl}" style="padding:12px 24px;background:#3B82F6;color:white;border-radius:8px;text-decoration:none;">
              Reset Password
            </a>
            <p>If you didn't request this, you can safely ignore this email.</p>
          `
        });
      } catch (emailErr) {
        console.error('Email send error:', emailErr);
        user.resetPasswordToken  = undefined;
        user.resetPasswordExpire = undefined;
        await user.save({ validateBeforeSave: false });
        return res.status(500).json({ message: 'Email could not be sent' });
      }
    } else {
      // Dev fallback — log to console
      console.log('\n[DEV] Password reset link:', resetUrl, '\n');
    }

    res.json({ message: 'If that email exists, a reset link has been sent.' });
  } catch (err) {
    console.error('Forgot-password error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── POST /api/auth/reset-password/:token (FIX #6) ───────────────────────────
router.post('/reset-password/:token', [
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('confirmPassword').custom((v, { req }) => {
    if (v !== req.body.password) throw new Error('Passwords do not match');
    return true;
  })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken:  hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Reset link is invalid or has expired' });
    }

    user.password             = req.body.password;
    user.resetPasswordToken   = undefined;
    user.resetPasswordExpire  = undefined;
    user.loginAttempts        = 0;
    user.lockUntil            = null;
    await user.save();

    const token = generateToken(user._id);
    res.json({ message: 'Password reset successful', ...safeUser(user, token) });
  } catch (err) {
    console.error('Reset-password error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;