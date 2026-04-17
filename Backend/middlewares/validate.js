// Lightweight validation middleware (no external deps)

const createError = (message, status = 400) => {
  const err = new Error(message);
  err.statusCode = status;
  return err;
};

// Validate register body
export const validateRegister = (req, _res, next) => {
  const { username, email, password } = req.body;

  if (!username?.trim())
    return next(createError('Username is required'));
  if (username.trim().length < 3)
    return next(createError('Username must be at least 3 characters'));
  if (username.trim().length > 30)
    return next(createError('Username must be at most 30 characters'));
  if (!/^[a-zA-Z0-9_]+$/.test(username.trim()))
    return next(createError('Username can only contain letters, numbers, and underscores'));

  if (!email?.trim())
    return next(createError('Email is required'));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    return next(createError('Invalid email format'));

  if (!password)
    return next(createError('Password is required'));
  if (password.length < 6)
    return next(createError('Password must be at least 6 characters'));

  next();
};

// Validate login body
export const validateLogin = (req, _res, next) => {
  const { email, password } = req.body;

  if (!email?.trim())
    return next(createError('Email is required'));
  if (!password)
    return next(createError('Password is required'));

  next();
};

// Validate create-session body
export const validateSession = (req, _res, next) => {
  const validModes = [
    'friend', 'girlfriend', 'boyfriend',
    'teacher', 'doctor', 'therapist', 'mentor', 'comedian',
  ];

  const mode = req.body.mode || 'friend';
  if (!validModes.includes(mode))
    return next(createError(`Invalid mode. Choose from: ${validModes.join(', ')}`));

  req.body.mode = mode; // normalise
  next();
};

// Validate send-message body
export const validateMessage = (req, _res, next) => {
  const { message, sessionId } = req.body;

  if (!message?.trim())
    return next(createError('message is required'));
  if (message.trim().length > 4000)
    return next(createError('message must be under 4000 characters'));
  if (!sessionId?.trim())
    return next(createError('sessionId is required'));

  next();
};