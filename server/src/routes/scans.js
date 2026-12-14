import { Router } from 'express';
import mongoose from 'mongoose';
import Scan from '../models/Scan.js';
import { requireAuth } from '../middleware/auth.js';
import { grantBadges } from '../utils/badges.js';

const router = Router();
const TYPES = ['url', 'phone', 'qr', 'upi'];
const LEVELS = ['low', 'medium', 'high'];

router.post('/', requireAuth, async (req, res) => {
  if (!req.user.saveHistory) return res.json({ saved: false });
  const { type, input, level, signals } = req.body || {};
  const text = String(input || '').trim().slice(0, 600);
  if (!TYPES.includes(type) || !LEVELS.includes(level) || !text) return res.status(400).json({ error: 'Invalid scan.' });

  const clean = (Array.isArray(signals) ? signals : []).slice(0, 20).map((s) => ({
    level: String(s?.level || 'info').slice(0, 10),
    title: String(s?.title || '').slice(0, 120),
  }));

  const scan = await Scan.create({ user: req.user._id, type, input: text, level, signals: clean });
  const count = await Scan.countDocuments({ user: req.user._id });
  const earned = [];
  if (count >= 1) earned.push('first-scan');
  if (count >= 10) earned.push('scanner-10');
  const newBadges = await grantBadges(req.user, earned);

  res.status(201).json({ saved: true, scan, newBadges });
});

router.get('/', requireAuth, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = 20;
  const filter = { user: req.user._id };
  if (TYPES.includes(req.query.type)) filter.type = req.query.type;
  if (req.query.q) {
    const safe = String(req.query.q).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.input = new RegExp(safe, 'i');
  }
  const [items, total] = await Promise.all([
    Scan.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Scan.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
});

router.delete('/:id', requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid id.' });
  await Scan.deleteOne({ _id: req.params.id, user: req.user._id });
  res.json({ ok: true });
});

router.delete('/', requireAuth, async (req, res) => {
  await Scan.deleteMany({ user: req.user._id });
  res.json({ ok: true });
});

export default router;