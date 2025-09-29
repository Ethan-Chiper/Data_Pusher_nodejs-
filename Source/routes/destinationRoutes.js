const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const destCtrl = require('../controllers/destinationController');
const { authenticate, requireAdminOnAccount } = require('../middlewares/auth');

router.post(
  '/',
  authenticate,
  body('account_id').notEmpty(),
  body('url').isURL(),
  body('method').isIn(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']),
  body('headers').isObject(),
  validate,
  requireAdminOnAccount,
  destCtrl.createDestination
);

router.get('/account/:accountId', authenticate, destCtrl.getDestinationsByAccount);

router.put('/:id', authenticate, destCtrl.updateDestination);

router.delete('/:id', authenticate, destCtrl.deleteDestination);

module.exports = router;
