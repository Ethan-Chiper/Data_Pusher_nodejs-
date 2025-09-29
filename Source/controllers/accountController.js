const Account = require('../models/Account');
const AccountMember = require('../models/AccountMember');
const Role = require('../models/Role');
// const { v4: uuidv4 } = require('uuid');
const { v4: uuidv4 } = import('uuid');

exports.createAccount = async (req, res, next) => {
  try {
    const { account_name, website } = req.body;
    const account = await Account.create({
      account_id: uuidv4(),
      account_name,
      website,
      app_secret_token: uuidv4(),
      created_by: req.user._id,
      updated_by: req.user._id
    });

    // attach creator as Admin (find Admin role)
    const adminRole = await Role.findOne({ role_name: 'Admin' });
    if (adminRole) {
      await AccountMember.create({
        account_id: account._id,
        user_id: req.user._id,
        role_id: adminRole._id,
        created_by: req.user._id,
        updated_by: req.user._id
      });
    }

    res.json({ success: true, data: account });
  } catch (err) {
    next(err);
  }
};

exports.getAccounts = async (req, res, next) => {
  try {
    const q = req.query.q;
    const filter = {};
    if (q) filter.account_name = { $regex: q, $options: 'i' };
    const accounts = await Account.find(filter).limit(200).populate('created_by', 'email');
    res.json({ success: true, data: accounts });
  } catch (err) {
    next(err);
  }
};

exports.getAccount = async (req, res, next) => {
  try {
    const account = await Account.findById(req.params.id).populate('created_by updated_by', 'email');
    if (!account) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: account });
  } catch (err) {
    next(err);
  }
};

exports.updateAccount = async (req, res, next) => {
  try {
    const updated = await Account.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updated_by: req.user._id },
      { new: true }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

exports.deleteAccount = async (req, res, next) => {
  try {
    await Account.findByIdAndDelete(req.params.id);
    // cascade deletion: remove destinations, account members, logs — use Model.deleteMany or mongo-level cascade if configured
    const Destination = require('../models/Destination');
    const AccountMember = require('../models/AccountMember');
    const Log = require('../models/Log');

    await Destination.deleteMany({ account_id: req.params.id });
    await AccountMember.deleteMany({ account_id: req.params.id });
    await Log.deleteMany({ account_id: req.params.id });

    res.json({ success: true, message: 'Account deleted and linked entities removed' });
  } catch (err) {
    next(err);
  }
};
