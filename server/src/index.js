import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import scanRoutes from './routes/scans.js';
import reportRoutes from './routes/reports.js';
import commentRoutes from './routes/comments.js';
import leaderboardRoutes from './routes/leaderboard.js';
import contactRoutes from './routes/contact.js';
import upiRoutes from './routes/upi.js';
import phoneRoutes from './routes/phone.js';
import urlRoutes from './routes/url.js';

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is missing in server/.env');
}

const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

if (!uri) {
  throw new Error('Mongo connection string missing in server/.env');
}

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/upi', upiRoutes);
app.use('/api/phone', phoneRoutes);
app.use('/api/url', urlRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error. Try again.' });
});

await mongoose.connect(uri);
console.log('MongoDB connected');

const port = process.env.PORT || 5001;

app.listen(port, () => {
  console.log(`API on http://localhost:${port}`);
});