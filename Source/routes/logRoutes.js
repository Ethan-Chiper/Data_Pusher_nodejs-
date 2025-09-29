const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');
const logCtrl = require('../controllers/logController');

router.get('/', authenticate, logCtrl.getLogs);

module.exports = router;
