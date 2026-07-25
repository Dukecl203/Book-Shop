import Publisher from '../models/Publisher.js';

export async function list(req, res, next) {
  try {
    const publishers = await Publisher.find().lean();
    res.json({ success: true, data: publishers });
  } catch (e) {
    next(e);
  }
}

export async function getById(req, res, next) {
  try {
    const pub = await Publisher.findById(req.params.id).lean();
    if (!pub) {
      const err = new Error('Publisher not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: pub });
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const publisher = await Publisher.create(req.body);
    res.status(201).json({ success: true, data: publisher });
  } catch (e) {
    next(e);
  }
}

export async function update(req, res, next) {
  try {
    const publisher = await Publisher.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!publisher) {
      const err = new Error('Publisher not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: publisher });
  } catch (e) {
    next(e);
  }
}

export async function remove(req, res, next) {
  try {
    const publisher = await Publisher.findByIdAndDelete(req.params.id);
    if (!publisher) {
      const err = new Error('Publisher not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, message: 'Publisher deleted' });
  } catch (e) {
    next(e);
  }
}
