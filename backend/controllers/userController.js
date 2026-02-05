const User = require('../models/User');

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password -refreshTokenHash');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password -refreshTokenHash').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, listUsers };
