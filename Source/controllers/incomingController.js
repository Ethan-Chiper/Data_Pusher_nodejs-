const { validationResult } = require('express-validator');
const Account = require('../models/Account');
const dataQueue = require('../queues/dataQueue');
const Log = require('../models/Log');

const incoming = async (req, res, next) => {
  try {
    // check express-validator errors (routes should run validators)
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid Data', errors: errors.array() });
    }

    const eventId = req.header('CL-X-EVENT-ID') || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const token = req.header('CL-X-TOKEN');
    const payload = req.body;

    if (!token) return res.status(400).json({ success: false, message: 'CL-X-TOKEN header missing' });

    const account = await Account.findOne({ app_secret_token: token });
    if (!account) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    // create initial queued log
    await Log.create({
      event_id: eventId,
      account_id: account._id,
      received_data: payload,
      received_timestamp: new Date(),
      status: 'queued'
    });

    // enqueue
    await dataQueue.add({ accountId: account._id.toString(), eventId, data: payload });

    return res.json({ success: true, message: 'Data Received' });
  } catch (err) {
    next(err);
  }
};

module.exports = { incoming };
