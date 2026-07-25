import { Router } from 'express';
import Category from '../models/Category.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.find().populate('parent_category_id', 'name').sort({ name: 1 }).lean();
    res.json({ success: true, data: categories });
  } catch (e) {
    next(e);
  }
});

router.get('/tree', async (req, res, next) => {
  try {
    const all = await Category.find().lean();
    const map = new Map(all.map((c) => [c._id.toString(), { ...c, children: [] }]));
    const roots = [];
    for (const c of all) {
      const node = map.get(c._id.toString());
      if (!c.parent_category_id) roots.push(node);
      else {
        const parent = map.get(c.parent_category_id.toString());
        if (parent) parent.children.push(node);
        else roots.push(node);
      }
    }
    res.json({ success: true, data: roots });
  } catch (e) {
    next(e);
  }
});

export default router;
