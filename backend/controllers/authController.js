const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const accessTokenTtl = process.env.JWT_ACCESS_EXPIRES || '15m';
const refreshTokenTtl = process.env.JWT_REFRESH_EXPIRES || '7d';

const signAccessToken = (user) =>
  jwt.sign(
    { role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { subject: user._id.toString(), expiresIn: accessTokenTtl }
  );

const signRefreshToken = (user) =>
  jwt.sign(
    { role: user.role },
    process.env.JWT_REFRESH_SECRET,
    { subject: user._id.toString(), expiresIn: refreshTokenTtl }
  );

const setRefreshCookie = (res, token) => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// Register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters');
    }

    const existing = await User.findOne({ email });
    if (existing) {
      res.status(400);
      throw new Error('Email already in use');
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashed });

    res.status(201).json({
      message: 'Registered successfully',
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

// Login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Email and password are required');
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(401);
      throw new Error('Invalid credentials');
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      res.status(401);
      throw new Error('Invalid credentials');
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    const refreshHash = await bcrypt.hash(refreshToken, 10);
    user.refreshTokenHash = refreshHash;
    await user.save();

    setRefreshCookie(res, refreshToken);

    res.json({
      message: 'Logged in successfully',
      accessToken,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

// Refresh
const refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      res.status(401);
      throw new Error('Refresh token missing');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      res.status(401);
      throw new Error('Refresh token invalid');
    }

    const user = await User.findById(decoded.sub);
    if (!user || !user.refreshTokenHash) {
      res.status(401);
      throw new Error('Refresh token not recognized');
    }

    const valid = await bcrypt.compare(token, user.refreshTokenHash);
    if (!valid) {
      res.status(401);
      throw new Error('Refresh token mismatch');
    }

    const newAccess = signAccessToken(user);
    const newRefresh = signRefreshToken(user);

    user.refreshTokenHash = await bcrypt.hash(newRefresh, 10);
    await user.save();

    setRefreshCookie(res, newRefresh);

    res.json({
      message: 'Token refreshed',
      accessToken: newAccess,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

// Logout
const logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.sub);
        if (user) {
          user.refreshTokenHash = null;
          await user.save();
        }
      } catch (err) {
        // Ignore invalid token during logout
      }
    }

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });

    res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, refresh, logout };
