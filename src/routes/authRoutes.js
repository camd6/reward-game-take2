const express = require('express');
const passport = require('passport');
const router = express.Router();
const authController = require('../controllers/authController');
const {
  validateSignup,
  validateLogin
} = require('../middleware/validation');

// Render login
router.get('/login', authController.renderLogin);

// Local login
router.post('/login', validateLogin, authController.handleLocalLogin);

// Render signup
router.get('/signup', authController.renderSignup);

// Signup
router.post('/signup', validateSignup, authController.handleSignup);

// Google OAuth
router.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/auth/google/callback', passport.authenticate('google', { failureRedirect: '/login' }), (req, res) => {
  res.redirect('/dashboard');
});

// Logout
router.get('/logout', authController.handleLogout);

module.exports = router;
