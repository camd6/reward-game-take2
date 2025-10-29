const express = require('express');
const User = require('../models/User');
const router = express.Router();

// HTML leaderboard
router.get('/leaderboard', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Number(req.query.limit) || 50);
    const skip = (page - 1) * limit;
    const list = await User.find().sort({ points: -1, dailyStreak: -1 }).skip(skip).limit(limit).select('username photo points rank dailyStreak').exec();
    let position = null;
    if (req.user) {
      const higher = await User.countDocuments({ points: { $gt: req.user.points || 0 } });
      position = higher + 1;
    }
    const total = await User.countDocuments();
    res.render('leaderboard', {
      title: 'Leaderboard',
      users: list,
      pagination: { page, limit, total },
      currentPosition: position
    });
  } catch (err) {
    next(err);
  }
});

// API endpoint
router.get('/api/leaderboard', async (req, res, next) => {
  try {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const users = await User.find().sort({ points: -1, dailyStreak: -1 }).limit(limit).select('username photo points rank dailyStreak role').exec();
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
