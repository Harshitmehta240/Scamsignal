import jwt from 'jsonwebtoken';
import User from '../models/user.js';

async function userFromCookie(req) {
  const token = req.cookies?.token;
  if (!token) return null;
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(id);
  } catch {
    return null;
  }
}

export async function optionalAuth(req, res, next) {
  req.user = await userFromCookie(req);
  next();
}

export async function requireAuth(req, res, next) {
  const user = await userFromCookie(req);
  if (!user) return res.status(401).json({ error: 'Please sign in.' });
  req.user = user;
  next();
}