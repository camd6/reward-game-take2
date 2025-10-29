const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcrypt');
const User = require('../models/User');
const rankUtils = require('../utils/rankUtils');

module.exports = function initialize(passport) {
  // Serialize
  passport.serializeUser((user, done) => {
    try {
      const id = user.googleId || user._id.toString();
      done(null, id);
    } catch (err) {
      done(err);
    }
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findOne({
        $or: [{ googleId: id }, { _id: id }]
      }).select('-password').exec();
      done(null, user || null);
    } catch (err) {
      done(err);
    }
  });

  // Local strategy
  passport.use(
    new LocalStrategy({
      usernameField: 'email',
      passwordField: 'password'
    }, async (email, password, done) => {
      try {
        const user = await User.findOne({ email }).select('+password').exec();
        if (!user) {
          return done(null, false, { message: 'Incorrect email or password.' });
        }
        if (!user.password) {
          return done(null, false, { message: 'Account uses OAuth. Use Google sign-in.' });
        }
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
          return done(null, false, { message: 'Incorrect email or password.' });
        }
        const userSafe = await User.findById(user._id).select('-password').exec();
        return done(null, userSafe);
      } catch (err) {
        return done(err);
      }
    })
  );

  // Google strategy
  passport.use(
    new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      callbackURL: `${process.env.BASE_URL || 'http://localhost:10000'}/auth/google/callback`
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const email = (profile.emails && profile.emails[0] && profile.emails[0].value) || null;
        let user = null;
        if (profile.id) {
          user = await User.findOne({ $or: [{ googleId: profile.id }, { email }] }).exec();
        }
        if (user) {
          if (!user.googleId) {
            user.googleId = profile.id;
            await user.save();
          }
          return done(null, user);
        }
        // Create new
        const username = profile.displayName || (email ? email.split('@')[0] : 'User');
        const photo = (profile.photos && profile.photos[0] && profile.photos[0].value) || '';
        const newUser = new User({
          googleId: profile.id,
          username,
          email: email || `no-email-${Date.now()}@example.com`,
          photo,
          points: 1,
          dailyStreak: 0,
          role: 'user',
          rank: rankUtils.calculateRank(1, 0)
        });
        await newUser.save();
        return done(null, newUser);
      } catch (err) {
        return done(err);
      }
    })
  );
};

// role middleware helpers
module.exports.ensureAuthenticated = function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  if (req.accepts('html')) {
    req.session.errors = [{ msg: 'Authentication required' }];
    return res.redirect('/login');
  }
  res.status(401).json({ error: 'Authentication required' });
};

module.exports.ensureRole = function ensureRole(rolesArray) {
  return (req, res, next) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
      if (req.accepts('html')) {
        req.session.errors = [{ msg: 'Authentication required' }];
        return res.redirect('/login');
      }
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!rolesArray.includes(req.user.role)) {
      if (req.accepts('html')) {
        req.session.errors = [{ msg: 'Forbidden' }];
        return res.status(403).render('error', { message: 'Forbidden', error: {} });
      }
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  };
};
