const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AccountMember = require('../models/AccountMember');
const Role = require('../models/Role');
require('dotenv').config();

const authenticate = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select('-password');
    if (!user) return res.status(401).json({ success: false, message: 'Unauthorized' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// ensure user is admin for given accountId (req.params.accountId || req.body.account_id)
const requireAdminOnAccount = async (req, res, next) => {
  try {
    const accountId = req.params.accountId || req.body.account_id || req.query.account_id;
    if (!accountId) return res.status(400).json({ success: false, message: 'account_id required' });
    const member = await AccountMember.findOne({ account_id: accountId, user_id: req.user._id });
    if (!member) return res.status(403).json({ success: false, message: 'Forbidden' });
    const role = await Role.findById(member.role_id);
    if (!role) return res.status(403).json({ success: false, message: 'Forbidden' });
    if (role.role_name !== 'Admin') return res.status(403).json({ success: false, message: 'Admin role required' });
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { authenticate, requireAdminOnAccount };
