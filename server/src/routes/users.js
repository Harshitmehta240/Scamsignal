import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Scan from '../models/Scan.js';
import Report from '../models/Report.js';
import publicUser from '../utils/publicUser.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/me/stats', requireAuth, async (req, res) => {
  const [scanCount, reportCount] = await Promise.all([
    Scan.countDocuments({ user: req.user._id }),
    Report.countDocuments({ user: req.user._id }),
  ]);
  res.json({ scanCount, reportCount });
});

router.patch('/me', requireAuth, async (req, res) => {
  const { name, bio, saveHistory } = req.body || {};
  if (name !== undefined) {
    const n = String(name).trim();
    if (n.length < 2 || n.length > 60) return res.status(400).json({ error: 'Name must be 2–60 characters.', field: 'name' });
    req.user.name = n;
  }
  if (bio !== undefined) req.user.bio = String(bio).trim().slice(0, 240);
  if (typeof saveHistory === 'boolean') req.user.saveHistory = saveHistory;
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

router.put('/me/password', requireAuth, async (req, res) => {
  const current = String(req.body.current || '');
  const next = String(req.body.next || '');
  if (next.length < 8 || !/[A-Za-z]/.test(next) || !/\d/.test(next)) {
    return res.status(400).json({ error: 'New password needs 8+ characters with a letter and a number.' });
  }
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await bcrypt.compare(current, user.passwordHash))) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  user.passwordHash = await bcrypt.hash(next, 12);
  await user.save();
  res.json({ ok: true });
});

router.get('/:username', async (req, res) => {
  const u = await User.findOne({ username: String(req.params.username).toLowerCase() });
  if (!u) return res.status(404).json({ error: 'User not found.' });
  const [approved, recent] = await Promise.all([
    Report.countDocuments({ user: u._id, status: 'Approved' }),
    Report.find({ user: u._id, status: 'Approved' }).sort({ createdAt: -1 }).limit(5),
  ]);
  res.json({
    profile: {
      name: u.name, username: u.username, bio: u.bio, points: u.points, badges: u.badges,
      createdAt: u.createdAt, helpfulReceived: u.helpfulReceived, approvedReports: approved,
    },
    reports: recent.map((r) => ({ id: r._id, type: r.type, target: r.target, category: r.category, helpful: r.helpful, createdAt: r.createdAt })),
  });
});

export default router;