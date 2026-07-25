import { Router } from 'express';
import Favorite from '../models/Favorite.js';
import Book from '../models/Book.js';
import BookAuthor from '../models/BookAuthor.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const favs = await Favorite.find({ user_id: req.userId }).sort({ created_at: -1 }).lean();
    const bookIds = favs.map((f) => f.book_id);
    const books = await Book.find({ _id: { $in: bookIds } })
      .populate('category_id', 'name')
      .populate('publisher_id', 'name')
      .lean();
    const bookMap = new Map(books.map((b) => [b._id.toString(), b]));
    for (const f of favs) {
      const b = bookMap.get(f.book_id.toString());
      if (b) {
        const links = await BookAuthor.find({ book_id: b._id }).populate('author_id', 'name');
        b.authors = links.map((l) => l.author_id);
      }
    }
    const ordered = favs.map((f) => bookMap.get(f.book_id.toString())).filter(Boolean);
    res.json({ success: true, data: ordered });
  } catch (e) {
    next(e);
  }
});

router.post('/:bookId', auth, async (req, res, next) => {
  try {
    const { bookId } = req.params;
    const book = await Book.findById(bookId);
    if (!book) {
      const err = new Error('Book not found');
      err.statusCode = 404;
      return next(err);
    }
    const existing = await Favorite.findOne({ user_id: req.userId, book_id: bookId });
    if (existing) {
      return res.json({ success: true, data: { added: false, message: 'Already in favorites' } });
    }
    await Favorite.create({ user_id: req.userId, book_id: bookId });
    res.status(201).json({ success: true, data: { added: true } });
  } catch (e) {
    next(e);
  }
});

router.delete('/:bookId', auth, async (req, res, next) => {
  try {
    await Favorite.findOneAndDelete({ user_id: req.userId, book_id: req.params.bookId });
    res.json({ success: true });
  } catch (e) {
    next(e);
  }
});

router.get('/ids', auth, async (req, res, next) => {
  try {
    const favs = await Favorite.find({ user_id: req.userId }).select('book_id').lean();
    res.json({ success: true, data: favs.map((f) => f.book_id.toString()) });
  } catch (e) {
    next(e);
  }
});

export default router;
