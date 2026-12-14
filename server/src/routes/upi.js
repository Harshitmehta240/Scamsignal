import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { checkUpi } from '../services/upiIntel.js';

const router = Router();

// Unsigned users may check UPI IDs, so the limit is per IP address.
const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many UPI checks. Please wait a minute and try again.' },
});

/* POST /api/upi/check   body: { "upiId": "name@bank" } */
router.post('/check', limiter, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const result = await checkUpi(req.body?.upiId);
    if (!result.ok) {
      return res.status(result.status).json({ success: false, error: result.error, code: result.code });
    }
    return res.json(result.body);
  } catch (err) {
    console.error('UPI check failed:', err?.name || 'Error');
    return res.status(500).json({ success: false, error: 'Server error. Try again.' });
  }
});

export default router;