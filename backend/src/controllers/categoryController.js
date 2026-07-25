import Category from '../models/Category.js';

export async function list(req, res, next) {
  try {
    const { parent } = req.query;
    const filter = parent === 'null' || !parent ? { parent_category_id: null } : { parent_category_id: parent };
    const categories = await Category.find(filter).populate('parent_category_id', 'name').lean();
    res.json({ success: true, data: categories });
  } catch (e) {
    next(e);
  }
}

export async function tree(req, res, next) {
  try {
    const roots = await Category.find({ parent_category_id: null }).lean();
    const children = await Category.find({ parent_category_id: { $ne: null } }).lean();
    const byParent = {};
    children.forEach((c) => {
      const pid = String(c.parent_category_id);
      if (!byParent[pid]) byParent[pid] = [];
      byParent[pid].push(c);
    });
    const build = (items) =>
      items.map((item) => ({
        ...item,
        children: build(byParent[item._id] || []),
      }));
    const data = build(roots);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function getById(req, res, next) {
  try {
    const cat = await Category.findById(req.params.id).populate('parent_category_id').lean();
    if (!cat) {
      const err = new Error('Category not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: cat });
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (e) {
    next(e);
  }
}

export async function update(req, res, next) {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!category) {
      const err = new Error('Category not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: category });
  } catch (e) {
    next(e);
  }
}

export async function remove(req, res, next) {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      const err = new Error('Category not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, message: 'Category deleted' });
  } catch (e) {
    next(e);
  }
}
