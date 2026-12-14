import { Router } from 'express';
import mongoose from 'mongoose';
import Comment from '../models/Comment.js';
import Report from '../models/Report.js';
import { requireAuth } from '../middleware/auth.js';
import { toggleVote } from '../utils/vote.js';

const router = Router();
const bad = (res, error, status = 400) => res.status(status).json({ error });

router.delete('/:id', requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return bad(res, 'Comment not found.', 404);
  const c = await Comment.findById(req.params.id);
  if (!c) return bad(res, 'Comment not found.', 404);
  if (String(c.user) !== String(req.user._id) && req.user.role !== 'moderator') return bad(res, 'Not allowed.', 403);
  await c.deleteOne();
  await Report.updateOne({ _id: c.report }, { $inc: { commentCount: -1 } });
  res.json({ ok: true });
});

router.post('/:id/vote', requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return bad(res, 'Comment not found.', 404);
  const c = await Comment.findById(req.params.id);
  if (!c) return bad(res, 'Comment not found.', 404);
  if (String(c.user) === String(req.user._id)) return bad(res, 'You cannot vote on your own comment.');
  res.json(await toggleVote(c, req.user));
});

export default router;