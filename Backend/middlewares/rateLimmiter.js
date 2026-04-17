// Simple in-memory rate limiter (use redis-based solution in production)

const store = new Map(); // ip -> { count, resetAt }

const createLimiter = ({ windowMs, max, message }) => {
  return (req, res, next) => {
    const ip  = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const now = Date.now();
    const key = `${ip}:${req.path}`;

    let entry = store.get(key);

    if (!entry || now > entry.resetAt) {
      entry = { count: 1, resetAt: now + windowMs };
      store.set(key, entry);
      return next();
    }

    entry.count += 1;

    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.set('Retry-After', retryAfter);
      return res.status(429).json({ error: message, retryAfter });
    }

    next();
  };
};

// Auth endpoints — strict
export const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 min
  max:      20,
  message:  'Too many auth attempts. Please try again in 15 minutes.',
});

// Chat endpoint — generous
export const chatLimiter = createLimiter({
  windowMs: 60 * 1000, // 1 min
  max:      30,
  message:  'Too many messages. Please slow down.',
});

// General API
export const apiLimiter = createLimiter({
  windowMs: 60 * 1000,
  max:      100,
  message:  'Too many requests. Please try again shortly.',
});