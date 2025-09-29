const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const userCtrl = require('../controllers/userController');
const { authenticate } = require('../middlewares/auth');

router.post(
  '/register',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  validate,
  userCtrl.register
);

router.post('/login', body('email').isEmail(), body('password').exists(), validate, userCtrl.login);

router.get('/me', authenticate, userCtrl.profile);

router.post('/logout', authenticate, userCtrl.logout);

// Admin invite (requires Auth + admin check in controller or route)
router.post('/invite', authenticate, body('email').isEmail(), body('account_id').notEmpty(), body('role_name').notEmpty(), validate, userCtrl.inviteUser);

module.exports = router;
