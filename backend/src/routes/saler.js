import { Router } from 'express';
import Book from '../models/Book.js';
import BookAuthor from '../models/BookAuthor.js';
import { salerOrAdmin } from '../middleware/auth.js';

const router = Router();

// All saler routes require saler or admin
router.use(salerOrAdmin);

// List books created by current saler
router.get('/books', async (req, res, next) => {
  try {
    const filter = { saler_id: req.userId, is_deleted: { $ne: true } };
    const books = await Book.find(filter)
      .populate('category_id', 'name')
      .populate('publisher_id', 'name')
      .populate('saler_id', 'name email')
      .sort({ title: 1 })
      .lean();
    for (const b of books) {
      const links = await BookAuthor.find({ book_id: b._id }).populate('author_id', 'name');
      b.authors = links.map((l) => l.author_id);
    }
    res.json({ success: true, data: books });
  } catch (e) {
    next(e);
  }
});

// Create a new book that this saler sells
router.post('/books', async (req, res, next) => {
  try {
    const { author_ids, ...bookData } = req.body || {};
    const payload = {
      ...bookData,
      saler_id: req.userId,
    };
    const book = await Book.create(payload);
    if (author_ids?.length) {
      await BookAuthor.insertMany(
        author_ids.map((author_id) => ({ book_id: book._id, author_id }))
      );
    }
    const b = await Book.findById(book._id)
      .populate('category_id', 'name')
      .populate('publisher_id', 'name')
      .populate('saler_id', 'name email')
      .lean();
    const links = await BookAuthor.find({ book_id: book._id }).populate('author_id', 'name');
    b.authors = links.map((l) => l.author_id);
    res.status(201).json({ success: true, data: b });
  } catch (e) {
    next(e);
  }
});

export default router;

