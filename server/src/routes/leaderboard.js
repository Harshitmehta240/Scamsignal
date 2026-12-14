import { Router } from 'express';
import User from '../models/User.js';

const router = Router();

router.get('/', async (req, res) => {
  const users = await User.find({ points: { $gt: 0 } })
    .sort({ points: -1 })
    .limit(10)
    .select('name username points badges')
    .lean();
  res.json({ users: users.map((u) => ({ name: u.name, username: u.username, points: u.points, badges: u.badges.length })) });
});

export default router;