import { Router } from 'express';
import Author from '../models/Author.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const authors = await Author.find().sort({ name: 1 }).lean();
    res.json({ success: true, data: authors });
  } catch (e) {
    next(e);
  }
});

export default router;
