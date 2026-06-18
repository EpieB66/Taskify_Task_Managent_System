const mongoose = require('mongoose');
const bcrypt   = require('bcrypt');
const crypto   = require('crypto');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String, required: [true, 'First name is required'], trim: true
  },
  lastName: {
    type: String, required: [true, 'Last name is required'], trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  job: {
    type: String, required: [true, 'Job/Career is required'], trim: true
  },
  profileImage: { type: String, default: '' },
  subscription:  { type: String, enum: ['basic', 'premium'], default: 'basic' },
  collaborators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  projects:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],

  // FIX #9 — account lockout after repeated failed logins
  loginAttempts: { type: Number, default: 0 },
  lockUntil:     { type: Date,   default: null },

  // FIX #6 — forgot-password token fields
  resetPasswordToken:  { type: String, default: null },
  resetPasswordExpire: { type: Date,   default: null },

  settings: {
    emailNotifications:   { type: Boolean, default: true },
    deadlineNotifications:{ type: Boolean, default: true },
    chatNotifications:    { type: Boolean, default: true },
    darkMode:             { type: Boolean, default: false },
    language:             { type: String, enum: ['en', 'fr'], default: 'en' }
  },
  createdAt: { type: Date, default: Date.now }
});

// ─── FIX #4: next() was commented out — hash never completed, saves silently hung ───
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare plain-text password with stored hash
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// ─── FIX #9: Account lockout helpers ────────────────────────────────────────
const MAX_ATTEMPTS    = 5;
const LOCK_DURATION   = 15 * 60 * 1000; // 15 min in ms

userSchema.virtual('isLocked').get(function () {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

userSchema.methods.incrementLoginAttempts = async function () {
  // If previous lock expired, start a fresh count
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({ $set: { loginAttempts: 1, lockUntil: null } });
  }
  const update = { $inc: { loginAttempts: 1 } };
  if (this.loginAttempts + 1 >= MAX_ATTEMPTS && !this.isLocked) {
    update.$set = { lockUntil: new Date(Date.now() + LOCK_DURATION) };
  }
  return this.updateOne(update);
};

userSchema.methods.resetLoginAttempts = function () {
  return this.updateOne({ $set: { loginAttempts: 0, lockUntil: null } });
};

// ─── FIX #6: Password-reset token generator ─────────────────────────────────
userSchema.methods.generatePasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex');
  // Store hashed version in DB — never store plain tokens
  this.resetPasswordToken  = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.resetPasswordExpire = new Date(Date.now() + 30 * 60 * 1000); // 30 min
  return resetToken; // return plain token to send in the email link
};

userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('User', userSchema);