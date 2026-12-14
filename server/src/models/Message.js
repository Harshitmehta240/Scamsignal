import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true, maxlength: 60 },
    email: { type: String, required: true, maxlength: 120 },
    subject: { type: String, required: true, maxlength: 100 },
    body: { type: String, required: true, maxlength: 2000 },
  },
  { timestamps: true }
);

export default mongoose.model('Message', messageSchema);