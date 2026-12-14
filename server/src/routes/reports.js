import { Router } from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import Report from '../models/Report.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { grantBadges } from '../utils/badges.js';
import { normalizeTarget } from '../utils/normalize.js';
import { toggleVote } from '../utils/vote.js';

const router = Router();
const TYPES = ['url', 'phone', 'upi', 'qr', 'other'];
const CATEGORIES = ['phishing', 'upi-fraud', 'fake-job', 'impersonation', 'qr-fraud', 'other'];
const STATUSES = ['Pending', 'Approved', 'Rejected', 'Disputed'];
const APPROVE_POINTS = 20;

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const validId = (id) => mongoose.isValidObjectId(id);
const fail = (res, error, field, status = 400) => res.status(status).json({ error, field });

const byUser = (windowMs, limit, message) =>
  rateLimit({ windowMs, limit, standardHeaders: true, legacyHeaders: false, keyGenerator: (req) => String(req.user._id), message: { error: message } });
const reportLimiter = byUser(60 * 60 * 1000, 10, 'Report limit reached. Try again later.');
const commentLimiter = byUser(60 * 60 * 1000, 30, 'Comment limit reached. Try again later.');

const requireMod = (req, res, next) =>
  req.user.role === 'moderator' ? next() : res.status(403).json({ error: 'Moderators only.' });

const canSee = (r, me) => r.status === 'Approved' || (me && (String(r.user) === String(me._id) || me.role === 'moderator'));

const shape = (r, me) => ({
  id: r._id,
  type: r.type,
  target: r.target,
  category: r.category,
  description: r.description,
  status: r.status,
  helpful: r.helpful,
  voted: me ? r.votes.some((v) => v.equals(me._id)) : false,
  commentCount: r.commentCount,
  createdAt: r.createdAt,
  author: r.user ? { username: r.user.username, name: r.user.name } : null,
  mine: me && r.user ? String(r.user._id) === String(me._id) : false,
});

const shapeComment = (c, me) => ({
  id: c._id,
  body: c.body,
  helpful: c.helpful,
  voted: me ? c.votes.some((v) => v.equals(me._id)) : false,
  mine: me && c.user ? String(c.user._id) === String(me._id) : false,
  author: c.user ? { username: c.user.username, name: c.user.name } : null,
  createdAt: c.createdAt,
});

async function adjustApproval(report, prev, next) {
  if (prev !== 'Approved' && next === 'Approved') {
    const author = await User.findByIdAndUpdate(report.user, { $inc: { points: APPROVE_POINTS } }, { new: true });
    const n = await Report.countDocuments({ user: report.user, status: 'Approved' });
    if (author && n >= 5) await grantBadges(author, ['reporter-5']);
  } else if (prev === 'Approved' && next !== 'Approved') {
    await User.updateOne({ _id: report.user }, { $inc: { points: -APPROVE_POINTS } });
  }
}

/* ---------- create ---------- */
router.post('/', requireAuth, reportLimiter, async (req, res) => {
  const { type, target, category, description } = req.body || {};
  const t = String(target || '').trim().slice(0, 300);
  const d = String(description || '').trim();
  if (!TYPES.includes(type)) return fail(res, 'Choose what you are reporting.', 'type');
  if (t.length < 3) return fail(res, 'Enter the link, number, UPI ID or details (3+ characters).', 'target');
  if (!CATEGORIES.includes(category)) return fail(res, 'Choose a category.', 'category');
  if (d.length < 20 || d.length > 1000) return fail(res, 'Describe what happened (20–1000 characters).', 'description');

  const targetKey = normalizeTarget(type, t);
  if (await Report.exists({ user: req.user._id, targetKey, status: { $ne: 'Rejected' } })) {
    return fail(res, 'You already reported this.', 'target', 409);
  }

  const status = process.env.AUTO_APPROVE === 'true' ? 'Approved' : 'Pending';
  const r = await Report.create({ user: req.user._id, type, target: t, targetKey, category, description: d, status });

  if (status === 'Approved') await adjustApproval(r, 'Pending', 'Approved');
  const fresh = await User.findById(req.user._id);
  const newBadges = await grantBadges(fresh, ['first-report']);

  await r.populate('user', 'username name');
  res.status(201).json({ report: shape(r, req.user), newBadges });
});

/* ---------- lookup (public) ---------- */
router.get('/lookup', async (req, res) => {
  const type = String(req.query.type || '');
  if (!TYPES.includes(type)) return fail(res, 'Invalid type.');
  const key = normalizeTarget(type, String(req.query.target || '').slice(0, 300));
  if (!key) return res.json({ count: 0, categories: [], key: '' });
  const rows = await Report.find({ targetKey: key, status: 'Approved' }).select('category').lean();
  res.json({ count: rows.length, categories: [...new Set(rows.map((r) => r.category))], key });
});

/* ---------- moderation ---------- */
router.get('/mod/queue', requireAuth, requireMod, async (req, res) => {
  const list = await Report.find({ status: 'Pending' }).sort({ createdAt: 1 }).limit(50).populate('user', 'username name');
  res.json({ items: list.map((r) => shape(r, req.user)) });
});

router.patch('/mod/:id', requireAuth, requireMod, async (req, res) => {
  const { status } = req.body || {};
  if (!validId(req.params.id) || !STATUSES.includes(status)) return fail(res, 'Invalid request.');
  const r = await Report.findById(req.params.id);
  if (!r) return fail(res, 'Report not found.', undefined, 404);
  const prev = r.status;
  r.status = status;
  r.reviewedAt = new Date();
  await r.save();
  await adjustApproval(r, prev, status);
  res.json({ ok: true, status });
});

/* ---------- feed ---------- */
router.get('/', optionalAuth, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = 12;
  const visible = req.user ? { $or: [{ status: 'Approved' }, { user: req.user._id }] } : { status: 'Approved' };
  const and = [visible];
  if (TYPES.includes(req.query.type)) and.push({ type: req.query.type });
  if (CATEGORIES.includes(req.query.category)) and.push({ category: req.query.category });
  if (req.query.mine === '1' && req.user) and.push({ user: req.user._id });
  if (req.query.q) {
    const rx = new RegExp(esc(String(req.query.q).slice(0, 100)), 'i');
    and.push({ $or: [{ target: rx }, { targetKey: rx }, { description: rx }] });
  }
  const sort = req.query.sort === 'top' ? { helpful: -1, createdAt: -1 } : { createdAt: -1 };
  const [items, total] = await Promise.all([
    Report.find({ $and: and }).sort(sort).skip((page - 1) * limit).limit(limit).populate('user', 'username name'),
    Report.countDocuments({ $and: and }),
  ]);
  res.json({ items: items.map((r) => shape(r, req.user)), total, page, pages: Math.ceil(total / limit) });
});

/* ---------- single ---------- */
router.get('/:id', optionalAuth, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 'Report not found.', undefined, 404);
  const r = await Report.findById(req.params.id);
  if (!r || !canSee(r, req.user)) return fail(res, 'Report not found.', undefined, 404);
  await r.populate('user', 'username name');
  res.json({ report: shape(r, req.user) });
});

router.delete('/:id', requireAuth, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 'Report not found.', undefined, 404);
  const r = await Report.findById(req.params.id);
  if (!r) return fail(res, 'Report not found.', undefined, 404);
  if (String(r.user) !== String(req.user._id) && req.user.role !== 'moderator') return fail(res, 'Not allowed.', undefined, 403);
  await adjustApproval(r, r.status, 'Deleted');
  await Comment.deleteMany({ report: r._id });
  await r.deleteOne();
  res.json({ ok: true });
});

router.post('/:id/vote', requireAuth, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 'Report not found.', undefined, 404);
  const r = await Report.findById(req.params.id);
  if (!r || r.status !== 'Approved') return fail(res, 'Report not found.', undefined, 404);
  if (String(r.user) === String(req.user._id)) return fail(res, 'You cannot vote on your own report.');
  res.json(await toggleVote(r, req.user));
});

/* ---------- comments ---------- */
router.get('/:id/comments', optionalAuth, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 'Report not found.', undefined, 404);
  const r = await Report.findById(req.params.id);
  if (!r || !canSee(r, req.user)) return fail(res, 'Report not found.', undefined, 404);
  const list = await Comment.find({ report: r._id }).sort({ createdAt: 1 }).limit(200).populate('user', 'username name');
  res.json({ comments: list.map((c) => shapeComment(c, req.user)) });
});

router.post('/:id/comments', requireAuth, commentLimiter, async (req, res) => {
  if (!validId(req.params.id)) return fail(res, 'Report not found.', undefined, 404);
  const r = await Report.findById(req.params.id);
  if (!r || r.status !== 'Approved') return fail(res, 'Comments are open on approved reports only.', undefined, 404);
  const body = String(req.body?.body || '').trim();
  if (body.length < 1 || body.length > 500) return fail(res, 'Comment must be 1–500 characters.', 'body');
  const c = await Comment.create({ report: r._id, user: req.user._id, body });
  await Report.updateOne({ _id: r._id }, { $inc: { commentCount: 1 } });
  const fresh = await User.findById(req.user._id);
  const newBadges = await grantBadges(fresh, ['voice']);
  await c.populate('user', 'username name');
  res.status(201).json({ comment: shapeComment(c, req.user), newBadges });
});

export default router;