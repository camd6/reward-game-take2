const express = require('express');
const router = express.Router();
const hostController = require('../controllers/hostController');
const passportConfig = require('../config/passportConfig');
const { validateHostUserEdit, validatePointsAction } = require('../middleware/validation');

router.get('/host-panel', passportConfig.ensureRole(['host']), hostController.hostPanel);

router.post('/host/users/:id/edit', passportConfig.ensureRole(['host']), validateHostUserEdit, hostController.editUser);

router.post('/host/users/:id/promote', passportConfig.ensureRole(['host']), hostController.promoteUser);

router.post('/host/users/:id/points', passportConfig.ensureRole(['host']), validatePointsAction, hostController.changePoints);

router.post('/host/users/:id/report-cheater', passportConfig.ensureRole(['host']), hostController.reportCheater);

router.delete('/host/users/:id', passportConfig.ensureRole(['host']), hostController.deleteUser);

module.exports = router;
