const { check, validationResult } = require('express-validator');

const validateSignup = [
  check('username').trim().isLength({ min: 3, max: 50 }).withMessage('Username must be 3-50 chars'),
  check('email').isEmail().withMessage('Invalid email').normalizeEmail(),
  check('password').isLength({ min: 8 }).withMessage('Password must be >=8 chars'),
  check('passwordConfirm').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match');
    return true;
  }),
  (req, res, next) => handleValidationResult(req, res, next)
];

const validateLogin = [
  check('email').isEmail().withMessage('Invalid email').normalizeEmail(),
  check('password').isLength({ min: 8 }).withMessage('Invalid password'),
  (req, res, next) => handleValidationResult(req, res, next)
];

const validateProfileEdit = [
  check('username').optional().trim().isLength({ min: 3, max: 50 }).withMessage('Username must be 3-50 chars'),
  check('photo').optional().isURL().withMessage('Photo must be a valid URL'),
  (req, res, next) => handleValidationResult(req, res, next)
];

const validateHostUserEdit = [
  check('username').optional().trim().isLength({ min: 3, max: 50 }),
  check('email').optional().isEmail().normalizeEmail(),
  check('photo').optional().isURL(),
  check('points').optional().isInt({ min: 0 }).toInt(),
  check('dailyStreak').optional().isInt({ min: 0 }).toInt(),
  check('role').optional().isIn(['user', 'admin', 'host']),
  (req, res, next) => handleValidationResult(req, res, next)
];

const validatePointsAction = [
  check('amount').optional().isInt().toInt(),
  check('delta').optional().isInt().toInt(),
  (req, res, next) => handleValidationResult(req, res, next)
];

function handleValidationResult(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const mapped = errors.array().map((e) => ({ msg: e.msg, param: e.param }));
    if (req.accepts('html')) {
      req.session.errors = mapped;
      return res.redirect('back');
    }
    return res.status(400).json({ errors: mapped });
  }
  return next();
}

module.exports = {
  validateSignup,
  validateLogin,
  validateProfileEdit,
  validateHostUserEdit,
  validatePointsAction,
  handleValidationResult
};
