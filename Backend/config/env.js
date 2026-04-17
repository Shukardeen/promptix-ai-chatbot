const required = ['MONGODB_URI', 'JWT_SECRET', 'GEMINI_API_KEY'];

export const validateEnv = () => {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    console.error(`❌ Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
};

export const config = {
  port:           process.env.PORT            || 5000,
  clientUrl:      process.env.CLIENT_URL      || 'http://localhost:3000',
  jwtSecret:      process.env.JWT_SECRET,
  jwtExpiresIn:   process.env.JWT_EXPIRES_IN  || '7d',
  mongoUri:       process.env.MONGODB_URI,
  geminiKey:      process.env.GEMINI_API_KEY,
  nodeEnv:        process.env.NODE_ENV        || 'development',
  bcryptRounds:   Number(process.env.BCRYPT_ROUNDS)     || 12,
  maxHistoryMsgs: Number(process.env.MAX_HISTORY_MSGS)  || 20,
  aiMaxTokens:    Number(process.env.AI_MAX_TOKENS)     || 1024,
  // Override with AI_MODEL in .env (e.g. gemini-2.0-flash, gemini-1.5-flash-002).
  // Unversioned names like gemini-1.5-flash may 404 on v1beta; fallbacks in chat.controller.js handle alternates.
  aiModel:        process.env.AI_MODEL        || 'gemini-2.0-flash',
};