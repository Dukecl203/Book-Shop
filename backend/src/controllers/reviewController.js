import Review from '../models/Review.js';
import User from '../models/User.js';

export async function listByBook(req, res, next) {
  try {
    const reviews = await Review.find({ book_id: req.params.bookId })
      .populate('user_id', 'name')
      .sort({ created_at: -1 })
      .lean();
    res.json({ success: true, data: reviews });
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const { book_id, rating, comment } = req.body;
    if (!book_id || rating == null) {
      const err = new Error('book_id and rating are required');
      err.statusCode = 400;
      return next(err);
    }
    const review = await Review.create({
      user_id: req.userId,
      book_id,
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment: comment || '',
    });
    const populated = await Review.findById(review._id).populate('user_id', 'name').lean();
    res.status(201).json({ success: true, data: populated });
  } catch (e) {
    next(e);
  }
}

export async function update(req, res, next) {
  try {
    const review = await Review.findOne({ _id: req.params.id, user_id: req.userId });
    if (!review) {
      const err = new Error('Review not found');
      err.statusCode = 404;
      return next(err);
    }
    if (req.body.rating != null) review.rating = Math.min(5, Math.max(1, Number(req.body.rating)));
    if (req.body.comment !== undefined) review.comment = req.body.comment;
    await review.save();
    const populated = await Review.findById(review._id).populate('user_id', 'name').lean();
    res.json({ success: true, data: populated });
  } catch (e) {
    next(e);
  }
}

export async function remove(req, res, next) {
  try {
    const review = await Review.findOneAndDelete({ _id: req.params.id, user_id: req.userId });
    if (!review) {
      const err = new Error('Review not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, message: 'Review deleted' });
  } catch (e) {
    next(e);
  }
}
