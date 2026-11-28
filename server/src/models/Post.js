import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    user: { type: String, ref: 'User', required: true },
    text: { type: String, required: true, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const postSchema = new mongoose.Schema(
  {
    user: { type: String, ref: 'User', required: true, index: true },
    content: { type: String, default: '', maxlength: 2000 },
    images: [{ type: String }],
    likes: [{ type: String }],
    comments: [commentSchema],
  },
  { timestamps: true }
);
postSchema.index({ createdAt: -1 });

export default mongoose.model('Post', postSchema);
