import Author from '../models/Author.js';

export async function list(req, res, next) {
  try {
    const authors = await Author.find().sort({ name: 1 }).lean();
    res.json({ success: true, data: authors });
  } catch (e) {
    next(e);
  }
}

export async function getById(req, res, next) {
  try {
    const author = await Author.findById(req.params.id).lean();
    if (!author) {
      const err = new Error('Author not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: author });
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const author = await Author.create(req.body);
    res.status(201).json({ success: true, data: author });
  } catch (e) {
    next(e);
  }
}

export async function update(req, res, next) {
  try {
    const author = await Author.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!author) {
      const err = new Error('Author not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: author });
  } catch (e) {
    next(e);
  }
}

export async function remove(req, res, next) {
  try {
    const author = await Author.findByIdAndDelete(req.params.id);
    if (!author) {
      const err = new Error('Author not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, message: 'Author deleted' });
  } catch (e) {
    next(e);
  }
}
