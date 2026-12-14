import mongoose from 'mongoose';

const scanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['url', 'phone', 'qr', 'upi'], required: true },
    input: { type: String, required: true, maxlength: 600 },
    level: { type: String, enum: ['low', 'medium', 'high'], required: true },
    signals: [{ _id: false, level: String, title: String }],
  },
  { timestamps: true }
);
scanSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('Scan', scanSchema);