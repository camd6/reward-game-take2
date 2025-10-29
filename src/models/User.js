const mongoose = require('mongoose');
const rankUtils = require('../utils/rankUtils');

const { Schema } = mongoose;

const UserSchema = new Schema({
  googleId: { type: String, index: true, unique: true, sparse: true },
  username: { type: String, required: true, minlength: 3, maxlength: 50 },
  email: {
    type: String,
    required: true,
    unique: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  photo: { type: String, default: '' },
  points: { type: Number, default: 1, min: 0 },
  password: { type: String, minlength: 8, select: false },
  dailyStreak: { type: Number, default: 0, min: 0 },
  role: { type: String, enum: ['user', 'admin', 'host'], default: 'user' },
  rank: { type: String, default: 'Bronze I' },
  lastPointAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Indexes
UserSchema.index({ points: -1, dailyStreak: -1 });

// Pre-save: timestamps and rank update when needed
UserSchema.pre('save', function preSave(next) {
  try {
    this.updatedAt = new Date();
    if (this.isModified('points') || this.isModified('dailyStreak') || !this.rank) {
      this.rank = UserSchema.statics.calculateRank(this.points || 0, this.dailyStreak || 0);
    }
    next();
  } catch (err) {
    next(err);
  }
});

// Static rank calculation delegates to utils
UserSchema.statics.calculateRank = function calculateRank(points, dailyStreak) {
  return rankUtils.calculateRank(points, dailyStreak);
};

UserSchema.statics.updateRank = function updateRank(doc) {
  if (!doc) return;
  doc.rank = this.calculateRank(doc.points || 0, doc.dailyStreak || 0);
};

// Instance method to add points and manage streak
UserSchema.methods.addPoints = async function addPoints(n) {
  const now = new Date();
  // Prevent invalid increments
  const delta = Number(n) || 0;
  if (delta === 0) return this;
  // Check lastPointAt to ensure once-per-day increments only for +1 actions (enforced in controller)
  this.points = Math.max(0, (this.points || 0) + delta);
  // If increment positive and within same day as lastPointAt, do not increase dailyStreak here (controller handles)
  this.rank = this.constructor.calculateRank(this.points, this.dailyStreak);
  await this.save();
  return this;
};

module.exports = mongoose.model('User', UserSchema);
