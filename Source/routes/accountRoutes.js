const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const accountCtrl = require('../controllers/accountController');
const { authenticate, requireAdminOnAccount } = require('../middlewares/auth');

router.post('/', authenticate, body('account_name').notEmpty(), validate, accountCtrl.createAccount);

router.get('/', authenticate, accountCtrl.getAccounts);

router.get('/:id', authenticate, accountCtrl.getAccount);

router.put('/:id', authenticate, requireAdminOnAccount, accountCtrl.updateAccount);

router.delete('/:id', authenticate, requireAdminOnAccount, accountCtrl.deleteAccount);

module.exports = router;
