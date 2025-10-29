const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const roles = require('../middleware/roles');
const { validateProfileEdit } = require('../middleware/validation');

router.get('/dashboard', roles.ensureAuthenticated, dashboardController.getDashboard);
router.post('/points/increment', roles.ensureAuthenticated, dashboardController.postIncrementPoints);
router.post('/profile/edit', roles.ensureAuthenticated, validateProfileEdit, dashboardController.postEditProfile);

module.exports = router;
