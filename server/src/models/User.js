import mongoose from 'mongoose';

// _id is the Clerk user id, so Clerk and MongoDB always line up.
const userSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    email: { type: String, default: '' },
    fullName: { type: String, required: true, trim: true, maxlength: 60 },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    bio: { type: String, default: '', maxlength: 200 },
    location: { type: String, default: '', maxlength: 60 },
    profilePicture: { type: String, default: '' },
    coverPhoto: { type: String, default: '' },
    followers: [{ type: String }],
    following: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
