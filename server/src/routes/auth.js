import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import User from '../models/user.js';
import publicUser from '../utils/publicUser.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Try again in a few minutes.' },
});

const cookieOpts = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};
const setCookie = (res, id) => res.cookie('token', jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' }), cookieOpts);

const bad = (res, error, field, status = 400) => res.status(status).json({ error, field });

router.post('/signup', limiter, async (req, res) => {
  const name = String(req.body.name || '').trim();
  const username = String(req.body.username || '').trim().toLowerCase();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (name.length < 2 || name.length > 60) return bad(res, 'Enter your name (2–60 characters).', 'name');
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return bad(res, 'Username: 3–20 letters, numbers or underscores.', 'username');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad(res, 'Enter a valid email.', 'email');
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return bad(res, 'Password needs 8+ characters with a letter and a number.', 'password');
  }

  if (await User.exists({ email })) return bad(res, 'That email is already registered.', 'email', 409);
  if (await User.exists({ username })) return bad(res, 'That username is taken.', 'username', 409);

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, username, email, passwordHash });
  setCookie(res, user._id);
  res.status(201).json({ user: publicUser(user) });
});

router.post('/login', limiter, async (req, res) => {
  const identifier = String(req.body.identifier || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!identifier || !password) return bad(res, 'Enter your email/username and password.');

  const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] }).select('+passwordHash');
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) return bad(res, 'Incorrect email/username or password.', 'password', 401);

  setCookie(res, user._id);
  res.json({ user: publicUser(user) });
});

router.post('/logout', (req, res) => {
  res.clearCookie('token', { ...cookieOpts, maxAge: undefined });
  res.json({ ok: true });
});

router.get('/me', optionalAuth, (req, res) => {
  res.json({ user: req.user ? publicUser(req.user) : null });
});

export default router;