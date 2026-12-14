import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Message from '../models/Message.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();
const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages. Try again later.' },
});
const bad = (res, error, field) => res.status(400).json({ error, field });

router.post('/', limiter, optionalAuth, async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true });

  const name = String(b.name || '').trim();
  const email = String(b.email || '').trim();
  const subject = String(b.subject || '').trim();
  const body = String(b.body || '').trim();

  if (name.length < 2 || name.length > 60) return bad(res, 'Enter your name.', 'name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad(res, 'Enter a valid email.', 'email');
  if (subject.length < 3 || subject.length > 100) return bad(res, 'Add a short subject (3–100 characters).', 'subject');
  if (body.length < 10 || body.length > 2000) return bad(res, 'Message must be 10–2000 characters.', 'body');

  await Message.create({ user: req.user?._id, name, email, subject, body });
  res.status(201).json({ ok: true });
});

export default router;