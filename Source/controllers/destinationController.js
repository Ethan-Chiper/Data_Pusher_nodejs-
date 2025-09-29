const Destination = require('../models/Destination');

exports.createDestination = async (req, res, next) => {
  try {
    const { account_id, url, method, headers } = req.body;
    const destination = await Destination.create({
      account_id,
      url,
      method,
      headers,
      created_by: req.user._id,
      updated_by: req.user._id
    });
    res.json({ success: true, data: destination });
  } catch (err) {
    next(err);
  }
};

exports.getDestinationsByAccount = async (req, res, next) => {
  try {
    const dests = await Destination.find({ account_id: req.params.accountId }).lean();
    res.json({ success: true, data: dests });
  } catch (err) {
    next(err);
  }
};

exports.updateDestination = async (req, res, next) => {
  try {
    const updated = await Destination.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updated_by: req.user._id },
      { new: true }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

exports.deleteDestination = async (req, res, next) => {
  try {
    await Destination.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Destination deleted' });
  } catch (err) {
    next(err);
  }
};
