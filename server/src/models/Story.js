import mongoose from 'mongoose';

const storySchema = new mongoose.Schema(
  {
    user: { type: String, ref: 'User', required: true, index: true },
    image: { type: String, required: true },
    caption: { type: String, default: '', maxlength: 200 },
    viewers: [{ type: String }],
    // MongoDB deletes the document automatically once this date passes (24h after creation).
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);

export default mongoose.model('Story', storySchema);
