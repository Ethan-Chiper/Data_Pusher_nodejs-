const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const incomingCtrl = require('../controllers/incomingController');
const rateLimiter = require('../middlewares/rateLimiter');

// Validate JSON body exists (simple check)
router.post(
  '/server/incoming_data',
  body().isObject().withMessage('JSON body required'),
  validate,
  rateLimiter,
  incomingCtrl.incoming
);

module.exports = router;
