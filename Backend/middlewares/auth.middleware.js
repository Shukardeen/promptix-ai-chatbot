import jwt from 'jsonwebtoken';
import { User } from '../model/User.model.js';
import { config } from '../config/env.js';

const AUTH_COOKIE_NAME = 'token';

const parseCookies = (cookieHeader = '') =>
  cookieHeader
    .split(';')
    .map((cookie) => cookie.trim())
    .filter(Boolean)
    .reduce((acc, cookie) => {
      const separatorIndex = cookie.indexOf('=');
      if (separatorIndex === -1)
        return acc;

      const key   = cookie.slice(0, separatorIndex).trim();
      const value = cookie.slice(separatorIndex + 1).trim();

      acc[key] = decodeURIComponent(value);
      return acc;
    }, {});

const getTokenFromRequest = (req) => {
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[AUTH_COOKIE_NAME])
    return cookies[AUTH_COOKIE_NAME];

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer '))
    return authHeader.split(' ')[1];

  return null;
};

export const authenticate = async (req, _res, next) => {
  try {
    const token = getTokenFromRequest(req);
    if (!token) {
      const err = new Error('No token provided');
      err.statusCode = 401;
      return next(err);
    }

    const decoded = jwt.verify(token, config.jwtSecret);

    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      const err = new Error('User no longer exists');
      err.statusCode = 401;
      return next(err);
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};
