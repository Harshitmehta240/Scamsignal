import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    report: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, maxlength: 500 },
    votes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    helpful: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Comment', commentSchema);