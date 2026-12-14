import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { checkUrl } from '../services/urlIntel.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many URL checks. Please wait a minute and try again.',
  },
});

router.post('/check', limiter, async (req, res) => {
  res.set('Cache-Control', 'no-store');

  try {
    const result = await checkUrl(req.body?.url);
    return res.json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message || 'Could not check this URL.',
    });
  }
});

export default router;