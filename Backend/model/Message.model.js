import mongoose from 'mongoose';
const messageSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    sessionId: {
      type:     String,
      required: true,
    },
    role: {
      type:     String,
      enum:     ['user', 'assistant'],
      required: true,
    },
    content: {
      type:      String,
      required:  true,
      maxlength: [10000, 'Message too long'],
    },
    mode: {
      type:     String,
      required: true,
    },
  },
  { timestamps: true }
);
 
// Compound index for fast per-session queries
messageSchema.index({ sessionId: 1, createdAt: 1 });
messageSchema.index({ userId: 1, sessionId: 1 });

export const Message = mongoose.model('Message', messageSchema);