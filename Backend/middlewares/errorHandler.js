import { config } from '../config/env.js';

// Catch-all 404
export const notFound = (req, res, next) => {
  const err = new Error(`Route not found: ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
};

// Global error handler
export const errorHandler = (err, req, res, next) => {  // eslint-disable-line no-unused-vars
  const statusCode = err.statusCode || err.status || 500;

  // Log stack trace only in development
  if (config.nodeEnv === 'development') {
    console.error(`[${new Date().toISOString()}] ${err.stack}`);
  } else {
    console.error(`[${new Date().toISOString()}] ${err.message}`);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(400).json({ error: `${field} already exists` });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join(', ') });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token has expired' });
  }

  return res.status(statusCode).json({
    error:   err.message || 'Internal server error',
    ...(config.nodeEnv === 'development' && { stack: err.stack }),
  });
};