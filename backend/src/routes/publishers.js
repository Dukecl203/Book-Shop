import { Router } from 'express';
import Publisher from '../models/Publisher.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const publishers = await Publisher.find().sort({ name: 1 }).lean();
    res.json({ success: true, data: publishers });
  } catch (e) {
    next(e);
  }
});

export default router;
