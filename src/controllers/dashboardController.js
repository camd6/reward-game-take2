const User = require('../models/User');

exports.getDashboard = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password').exec();
    if (!user) {
      req.session.errors = [{ msg: 'User not found' }];
      return res.redirect('/login');
    }
    res.render('dashboard', {
      title: 'Dashboard',
      user
    });
  } catch (err) {
    return next(err);
  }
};

function isSameDay(a, b) {
  if (!a || !b) return false;
  const da = new Date(a);
  const db = new Date(b);
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
}

exports.postIncrementPoints = async (req, res, next) => {
  try {
    const amount = Number(req.body.amount || 1);
    if (!Number.isInteger(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }
    // Only allow +1 action for gold button once per day
    if (amount !== 1) {
      return res.status(400).json({ error: 'Only single point increments via this endpoint allowed' });
    }
    const user = await User.findById(req.user._id).exec();
    if (!user) return res.status(404).json({ error: 'User not found' });
    // enforce once per day
    if (user.lastPointAt && isSameDay(user.lastPointAt, new Date())) {
      return res.status(429).json({ error: 'Daily point already claimed' });
    }
    user.points = (user.points || 0) + 1;
    // manage dailyStreak: if lastPointAt is yesterday increment, else reset to 1
    if (user.lastPointAt) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      if (isSameDay(user.lastPointAt, yesterday)) {
        user.dailyStreak = (user.dailyStreak || 0) + 1;
      } else {
        user.dailyStreak = 1;
      }
    } else {
      user.dailyStreak = 1;
    }
    user.lastPointAt = new Date();
    // rank recalculated in pre-save
    await user.save();
    return res.json({
      points: user.points,
      rank: user.rank,
      dailyStreak: user.dailyStreak
    });
  } catch (err) {
    return next(err);
  }
};

exports.postEditProfile = async (req, res, next) => {
  try {
    const { username, photo } = req.body;
    const user = await User.findById(req.user._id).exec();
    if (!user) {
      req.session.errors = [{ msg: 'User not found' }];
      return res.redirect('/dashboard');
    }
    if (username) user.username = username;
    if (photo) user.photo = photo;
    await user.save();
    req.session.success = [{ msg: 'Profile updated' }];
    return res.redirect('/dashboard');
  } catch (err) {
    return next(err);
  }
};
