import 'dotenv/config';
import express from 'express';
import cors    from 'cors';

import { validateEnv, config } from './config/env.js';
import connectDB               from './config/db.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

import authRoutes    from './routes/auth.routes.js';
import sessionRoutes from './routes/session.routes.js';
import messageRoutes from './routes/message.route.js';
import chatRoutes    from './routes/chat.routes.js';

// Validate required env vars before anything else
validateEnv();

const app = express();

// ── Global Middleware ─────────────────────────────────────────────────────────
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);     // POST /register  POST /login  GET /me
app.use('/api/sessions', sessionRoutes);  // POST /  GET /  DELETE /:sessionId
app.use('/api/messages', messageRoutes);  // GET  /:sessionId
app.use('/api/chat',     chatRoutes);     // GET  /modes  POST /send

// Health check (no auth, no rate limit)
app.get('/api/health', (_req, res) =>
  res.json({ status: 'OK', env: config.nodeEnv, timestamp: new Date() })
);

// ── Error Handling ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
connectDB().then(() =>
  app.listen(config.port, () =>
    console.log(`🚀 Server running on http://localhost:${config.port} [${config.nodeEnv}]`)
  )
);