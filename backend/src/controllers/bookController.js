import Book from '../models/Book.js';
import BookAuthor from '../models/BookAuthor.js';

export async function list(req, res, next) {
  try {
    const { category, search, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (category) filter.category_id = category;
    if (search) filter.$text = { $search: search };
    const skip = (Number(page) - 1) * Number(limit);
    const [books, total] = await Promise.all([
      Book.find(filter)
        .populate('category_id', 'name')
        .populate('publisher_id', 'name')
        .sort({ title: 1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Book.countDocuments(filter),
    ]);
    const bookIds = books.map((b) => b._id);
    const bookAuthors = await BookAuthor.find({ book_id: { $in: bookIds } })
      .populate('author_id', 'name')
      .lean();
    const authorsByBook = {};
    bookAuthors.forEach((ba) => {
      if (!authorsByBook[ba.book_id]) authorsByBook[ba.book_id] = [];
      authorsByBook[ba.book_id].push(ba.author_id?.name);
    });
    books.forEach((b) => (b.authors = authorsByBook[b._id] || []));
    res.json({ success: true, data: books, total, page: Number(page), limit: Number(limit) });
  } catch (e) {
    next(e);
  }
}

export async function getById(req, res, next) {
  try {
    const book = await Book.findById(req.params.id)
      .populate('category_id', 'name description')
      .populate('publisher_id', 'name website')
      .lean();
    if (!book) {
      const err = new Error('Book not found');
      err.statusCode = 404;
      return next(err);
    }
    const bookAuthors = await BookAuthor.find({ book_id: book._id })
      .populate('author_id', 'name biography nationality')
      .lean();
    book.authors = bookAuthors.map((ba) => ba.author_id).filter(Boolean);
    res.json({ success: true, data: book });
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const book = await Book.create(req.body);
    res.status(201).json({ success: true, data: book });
  } catch (e) {
    next(e);
  }
}

export async function update(req, res, next) {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!book) {
      const err = new Error('Book not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: book });
  } catch (e) {
    next(e);
  }
}

export async function remove(req, res, next) {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      const err = new Error('Book not found');
      err.statusCode = 404;
      return next(err);
    }
    await BookAuthor.deleteMany({ book_id: req.params.id });
    res.json({ success: true, message: 'Book deleted' });
  } catch (e) {
    next(e);
  }
}
