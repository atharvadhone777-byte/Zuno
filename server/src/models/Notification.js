import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    user: { type: String, ref: 'User', required: true, index: true }, // recipient
    from: { type: String, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['like', 'comment', 'follow', 'connection_request', 'connection_accepted', 'message'],
      required: true,
    },
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
    text: { type: String, default: '' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);
notificationSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);
