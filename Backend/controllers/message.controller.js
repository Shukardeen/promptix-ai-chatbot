import { Message } from '../model/Message.model.js';
import { Session } from '../model/Session.model.js';

// GET /api/messages/:sessionId
export const getMessages = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    // Ensure session belongs to requesting user
    const session = await Session.findOne({ sessionId, userId: req.user._id });
    if (!session) {
      const err = new Error('Session not found');
      err.statusCode = 404;
      return next(err);
    }

    const messages = await Message.find({ sessionId, userId: req.user._id })
      .sort({ createdAt: 1 })
      .select('-__v')
      .lean();

    return res.json({ count: messages.length, messages });
  } catch (err) {
    next(err);
  }
};