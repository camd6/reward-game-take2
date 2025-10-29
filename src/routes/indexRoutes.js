const express = require('express');
const User = require('../models/User');
const router = express.Router();

// Home page - show top 5 preview
router.get('/', async (req, res, next) => {
  try {
    const top = await User.find().sort({ points: -1, dailyStreak: -1 }).limit(5).select('username photo points rank').exec();
    res.render('index', { title: 'Home', top });
  } catch (err) {
    next(err);
  }
});

// Privacy and terms placeholders
router.get('/privacy', (req, res) => {
  res.send('Privacy policy - placeholder');
});
router.get('/terms', (req, res) => {
  res.send('Terms of service - placeholder');
});

module.exports = router;
