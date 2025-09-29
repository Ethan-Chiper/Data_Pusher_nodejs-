const User = require('../models/User');
const Role = require('../models/Role');
const AccountMember = require('../models/AccountMember');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

require('dotenv').config();

exports.register = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already used' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashed });

    // Optionally create default roles or account-membership elsewhere
    res.json({ success: true, data: { id: user._id, email: user.email } });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({ success: true, token });
  } catch (err) {
    next(err);
  }
};

exports.profile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res) => {
  // Stateless JWT - client should discard token
  res.json({ success: true, message: 'Logged out' });
};

// Admin can invite users and assign roles (simple example)
exports.inviteUser = async (req, res, next) => {
  try {
    const { email, account_id, role_name } = req.body;
    let user = await User.findOne({ email });
    if (!user) {
      // create a stub user with random password (invite flow)
      const tempPwd = Math.random().toString(36).slice(2, 10);
      const hashed = await bcrypt.hash(tempPwd, 10);
      user = await User.create({ email, password: hashed });
      // NOTE: Send invite email with tempPwd in real app
    }

    const role = await Role.findOne({ role_name });
    if (!role) return res.status(400).json({ success: false, message: 'Invalid role' });

    await AccountMember.findOneAndUpdate(
      { account_id, user_id: user._id },
      {
        account_id,
        user_id: user._id,
        role_id: role._id,
        created_by: req.user._id,
        updated_by: req.user._id
      },
      { upsert: true }
    );

    res.json({ success: true, message: 'User invited/assigned' });
  } catch (err) {
    next(err);
  }
};
