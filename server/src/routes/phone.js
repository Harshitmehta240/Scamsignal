
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { checkPhone } from '../services/phoneIntel.js';

const router = Router();

const phoneLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many phone checks. Please wait a minute and try again.',
  },
});

router.post('/check', phoneLimiter, async (req, res) => {
  res.set('Cache-Control', 'no-store');

  try {
    const result = await checkPhone(req.body?.phone);

    if (!result.ok) {
      return res.status(result.status).json({
        success: false,
        error: result.error,
      });
    }

    return res.json(result.body);
  } catch (error) {
    console.error('Phone route failed:', error?.name || 'Error');

    return res.status(500).json({
      success: false,
      error: 'Server error while checking this phone number.',
    });
  }
});

export default router;
