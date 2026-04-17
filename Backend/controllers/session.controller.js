import { v4 as uuidv4 } from 'uuid';
import { Session } from '../model/Session.model.js';
import { Message } from '../model/Message.model.js';
import { getModeConfig } from '../utils/Modes.js';

// POST /api/sessions
export const createSession = async (req, res, next) => {
  try {
    const { mode } = req.body;
    const modeConfig = getModeConfig(mode);

    const session = await Session.create({
      userId:    req.user._id,
      sessionId: uuidv4(),
      mode,
      title:     `${modeConfig.emoji} ${modeConfig.name} Chat`,
    });

    return res.status(201).json({
      message: 'Session created',
      session,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/sessions
export const getSessions = async (req, res, next) => {
  try {
    const sessions = await Session.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .lean();

    return res.json({ count: sessions.length, sessions });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/sessions/:sessionId
export const deleteSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const session = await Session.findOne({ sessionId, userId: req.user._id });
    if (!session) {
      const err = new Error('Session not found');
      err.statusCode = 404;
      return next(err);
    }

    await Promise.all([
      Session.deleteOne({ sessionId, userId: req.user._id }),
      Message.deleteMany({ sessionId, userId: req.user._id }),
    ]);

    return res.json({ message: 'Session deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/sessions/:sessionId
export const renameSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { title } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
      const err = new Error('title is required');
      err.statusCode = 400;
      throw err;
    }

    const safeTitle = title.trim().slice(0, 80);

    const session = await Session.findOne({ sessionId, userId: req.user._id });
    if (!session) {
      const err = new Error('Session not found');
      err.statusCode = 404;
      throw err;
    }

    session.title = safeTitle;
    await session.save();

    return res.json({ message: 'Session renamed successfully', session });
  } catch (err) {
    next(err);
  }
};