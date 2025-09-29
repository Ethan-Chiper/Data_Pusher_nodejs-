const Log = require('../models/Log');

exports.getLogs = async (req, res, next) => {
  try {
    const { account_id, status, from, to } = req.query;
    const filter = {};
    if (account_id) filter.account_id = account_id;
    if (status) filter.status = status;
    if (from || to) {
      filter.received_timestamp = {};
      if (from) filter.received_timestamp.$gte = new Date(from);
      if (to) filter.received_timestamp.$lte = new Date(to);
    }

    const logs = await Log.find(filter)
      .sort({ received_timestamp: -1 })
      .limit(500)
      .populate('account_id', 'account_name')
      .populate('destination_id', 'url');

    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
};
