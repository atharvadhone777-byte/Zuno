import mongoose from 'mongoose';

const connectionSchema = new mongoose.Schema(
  {
    from: { type: String, ref: 'User', required: true },
    to: { type: String, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'accepted'], default: 'pending' },
  },
  { timestamps: true }
);
connectionSchema.index({ from: 1, to: 1 }, { unique: true });
connectionSchema.index({ to: 1, status: 1 });

export default mongoose.model('Connection', connectionSchema);
