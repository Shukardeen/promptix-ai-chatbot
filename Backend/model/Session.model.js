import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
      index:    true,
    },
    sessionId: {
      type:     String,
      required: true,
      unique:   true,
      index:    true,
    },
    mode: {
      type:     String,
      required: true,
      enum:     ['friend', 'girlfriend', 'boyfriend', 'teacher', 'doctor', 'therapist', 'mentor', 'comedian'],
    },
    title: {
      type:    String,
      default: 'New Chat',
      trim:    true,
    },
  },
  { timestamps: true }
);


sessionSchema.index({ userId: 1, updatedAt: -1 });

export const Session = mongoose.model('Session', sessionSchema);
