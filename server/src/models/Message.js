import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    from: { type: String, ref: 'User', required: true },
    to: { type: String, ref: 'User', required: true },
    text: { type: String, default: '', maxlength: 2000 },
    image: { type: String, default: '' },
    seen: { type: Boolean, default: false },
  },
  { timestamps: true }
);
messageSchema.index({ from: 1, to: 1, createdAt: -1 });
messageSchema.index({ to: 1, seen: 1 });

export default mongoose.model('Message', messageSchema);
