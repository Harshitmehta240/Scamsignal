import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['url', 'phone', 'upi', 'qr', 'other'], required: true },
    target: { type: String, required: true, maxlength: 300 },
    targetKey: { type: String, required: true },
    category: { type: String, enum: ['phishing', 'upi-fraud', 'fake-job', 'impersonation', 'qr-fraud', 'other'], required: true },
    description: { type: String, required: true, maxlength: 1000 },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Disputed'], default: 'Pending' },
    votes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    helpful: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    reviewedAt: Date,
  },
  { timestamps: true }
);
reportSchema.index({ targetKey: 1, status: 1 });
reportSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Report', reportSchema);