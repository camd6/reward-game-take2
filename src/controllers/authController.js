const bcrypt = require('bcrypt');
const passport = require('passport');
const User = require('../models/User');

const SALT_ROUNDS = 12;

exports.renderLogin = (req, res) => {
  res.render('login', { title: 'Login' });
};

exports.handleLocalLogin = (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      req.session.errors = [{ msg: info && info.message ? info.message : 'Login failed' }];
      return res.redirect('/login');
    }
    // Regenerate session to prevent fixation
    req.session.regenerate((regenErr) => {
      if (regenErr) return next(regenErr);
      req.login(user, (loginErr) => {
        if (loginErr) return next(loginErr);
        req.session.success = [{ msg: 'Logged in successfully' }];
        return res.redirect('/dashboard');
      });
    });
    return null;
  })(req, res, next);
};

exports.renderSignup = (req, res) => {
  res.render('signup', { title: 'Sign Up' });
};

exports.handleSignup = async (req, res, next) => {
  try {
    const {
      username, email, password
    } = req.body;
    const existing = await User.findOne({ email }).exec();
    if (existing) {
      req.session.errors = [{ msg: 'Email already registered' }];
      return res.redirect('/signup');
    }
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = new User({
      username,
      email,
      password: hash,
      points: 1,
      dailyStreak: 0,
      role: 'user'
    });
    await user.save();
    req.login(user, (err) => {
      if (err) return next(err);
      req.session.success = [{ msg: 'Signup successful' }];
      return res.redirect('/dashboard');
    });
    return null;
  } catch (err) {
    return next(err);
  }
};

exports.handleGoogleCallback = (req, res) => {
  // passport handles it; reachable endpoint renders redirect from passport callback
  res.redirect('/dashboard');
};

exports.handleLogout = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy((dErr) => {
      res.clearCookie('sid');
      return res.redirect('/');
    });
  });
};
