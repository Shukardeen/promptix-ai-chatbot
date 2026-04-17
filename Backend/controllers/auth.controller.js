import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../model/User.model.js';
import { config } from '../config/env.js';

const AUTH_COOKIE_NAME = 'token';

const generateToken = (userId) =>
  jwt.sign({ userId }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

const userPayload = (user) => ({
  id:        user._id,
  username:  user.username,
  email:     user.email,
  createdAt: user.createdAt,
});

const parseExpiryToMs = (value) => {
  if (!value)
    return 7 * 24 * 60 * 60 * 1000;

  if (/^\d+$/.test(value))
    return Number(value) * 1000;

  const match = /^(\d+)([smhd])$/i.exec(value.trim());
  if (!match)
    return 7 * 24 * 60 * 60 * 1000;

  const amount = Number(match[1]);
  const unit   = match[2].toLowerCase();

  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return amount * multipliers[unit];
};

const setAuthCookie = (res, token) => {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    maxAge: parseExpiryToMs(config.jwtExpiresIn),
    path: '/',
  });
};

const clearAuthCookie = (res) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    path: '/',
  });
};

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const normalizedEmail = email.toLowerCase();
    const normalizedUsername = username.trim();

    // Check separately so the frontend can show field-specific errors.
    const [emailExists, usernameExists] = await Promise.all([
      User.findOne({ email: normalizedEmail }),
      User.findOne({ username: normalizedUsername }),
    ]);

    if (emailExists || usernameExists) {
      let message = '';
      if (usernameExists && emailExists) {
        message = 'Username and email already in use';
      } else if (usernameExists) {
        message = 'Username already in use';
      } else {
        message = 'Email already in use';
      }

      const err = new Error(message);
      err.statusCode = 409;
      return next(err);
    }

    const hashed = await bcrypt.hash(password, config.bcryptRounds);
    const user   = await User.create({ username: normalizedUsername, email, password: hashed });
    const token  = generateToken(user._id);

    setAuthCookie(res, token);

    return res.status(201).json({
      message: 'Account created successfully',
      user:    userPayload(user),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      return next(err);
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      return next(err);
    }

    const token = generateToken(user._id);
    setAuthCookie(res, token);

    return res.json({
      message: 'Login successful',
      user:    userPayload(user),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
export const logout = (_req, res) => {
  clearAuthCookie(res);
  return res.json({ message: 'Logout successful' });
};

// GET /api/auth/me
export const getMe = (req, res) => {
  return res.json({ user: userPayload(req.user) });
};
