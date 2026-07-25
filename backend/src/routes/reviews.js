import { Router } from 'express';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import OrderItem from '../models/OrderItem.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/book/:bookId', async (req, res, next) => {
  try {
    const reviews = await Review.find({ book_id: req.params.bookId })
      .populate('user_id', 'name')
      .sort({ created_at: -1 })
      .lean();
    res.json({ success: true, data: reviews });
  } catch (e) {
    next(e);
  }
});

router.get('/me', auth, async (req, res, next) => {
  try {
    const reviews = await Review.find({ user_id: req.userId })
      .populate('book_id', 'title cover_image')
      .sort({ created_at: -1 })
      .lean();
    res.json({ success: true, data: reviews });
  } catch (e) {
    next(e);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { book_id, rating, comment } = req.body;
    if (!book_id || rating == null) {
      const err = new Error('book_id and rating are required');
      err.statusCode = 400;
      return next(err);
    }

    const orders = await Order.find({
      user_id: req.userId,
      status: { $ne: 'cancelled' },
    })
      .select('_id')
      .lean();

    const orderIds = orders.map((o) => o._id);
    if (!orderIds.length) {
      const err = new Error('You can only review books you have purchased');
      err.statusCode = 403;
      return next(err);
    }

    const purchasedItem = await OrderItem.findOne({
      order_id: { $in: orderIds },
      book_id,
    }).lean();

    if (!purchasedItem) {
      const err = new Error('You can only review books you have purchased');
      err.statusCode = 403;
      return next(err);
    }

    const r = Math.min(5, Math.max(1, Number(rating)));

    let review = await Review.findOne({ user_id: req.userId, book_id });
    if (review) {
      review.rating = r;
      review.comment = comment || '';
      await review.save();
    } else {
      review = await Review.create({
        user_id: req.userId,
        book_id,
        rating: r,
        comment: comment || '',
      });
    }

    const populated = await Review.findById(review._id).populate('user_id', 'name').lean();
    res.status(review.isNew ? 201 : 200).json({ success: true, data: populated });
  } catch (e) {
    next(e);
  }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const review = await Review.findOne({ _id: req.params.id, user_id: req.userId });
    if (!review) {
      const err = new Error('Review not found');
      err.statusCode = 404;
      return next(err);
    }
    if (req.body.rating != null) {
      review.rating = Math.min(5, Math.max(1, Number(req.body.rating)));
    }
    if (req.body.comment !== undefined) {
      review.comment = req.body.comment;
    }
    await review.save();
    const populated = await Review.findById(review._id).populate('user_id', 'name').lean();
    res.json({ success: true, data: populated });
  } catch (e) {
    next(e);
  }
});

export default router;
