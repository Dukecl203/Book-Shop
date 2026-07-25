import { Router } from 'express';
import Book from '../models/Book.js';
import BookAuthor from '../models/BookAuthor.js';
import OrderItem from '../models/OrderItem.js';
import Author from '../models/Author.js';
import Publisher from '../models/Publisher.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/featured', async (req, res, next) => {
  try {
    const books = await Book.find({ featured: true, is_deleted: { $ne: true } })
      .populate('category_id', 'name')
      .populate('publisher_id', 'name')
      .populate('saler_id', 'name email')
      .limit(8)
      .lean();
    for (const book of books) {
      const links = await BookAuthor.find({ book_id: book._id }).populate('author_id', 'name');
      book.authors = links.map((l) => l.author_id);
    }
    res.json({ success: true, data: books });
  } catch (e) {
    next(e);
  }
});

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 12, sort = 'title', featured, author, publisher } = req.query;
    const filter = { is_deleted: { $ne: true } };
    if (category) filter.category_id = category;
    if (publisher) filter.publisher_id = publisher;
    if (search) filter.title = { $regex: search, $options: 'i' };
    if (featured === 'true') filter.featured = true;
    if (author) {
      const linkDocs = await BookAuthor.find({ author_id: author }).select('book_id').lean();
      const bookIds = linkDocs.map((l) => l.book_id);
      if (bookIds.length) filter._id = { $in: bookIds };
      else filter._id = { $in: [] }; // no books
    }
    let sortOpt = {};
    if (sort === 'price_asc') sortOpt = { price: 1 };
    else if (sort === 'price_desc') sortOpt = { price: -1 };
    else if (sort === 'newest') sortOpt = { publication_year: -1 };
    else sortOpt = { title: 1 };
    const skip = (Number(page) - 1) * Number(limit);
    const [books, total] = await Promise.all([
      Book.find(filter)
        .populate('category_id', 'name')
        .populate('publisher_id', 'name')
        .populate('saler_id', 'name email')
        .sort(sortOpt)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Book.countDocuments(filter),
    ]);
    for (const book of books) {
      const links = await BookAuthor.find({ book_id: book._id }).populate('author_id', 'name');
      book.authors = links.map((l) => l.author_id);
    }
    const payload = { success: true, data: books, total, page: Number(page), limit: Number(limit) };
    if (author) {
      const a = await Author.findById(author).lean();
      if (a) {
        payload.author_name = a.name;
        payload.author_profile = a;
      }
    }
    if (publisher) {
      const pubDoc = await Publisher.findById(publisher).lean();
      if (pubDoc) {
        payload.publisher_name = pubDoc.name;
        payload.publisher_profile = pubDoc;
      }
    }
    res.json(payload);
  } catch (e) {
    next(e);
  }
});

router.get('/similar/:id', optionalAuth, async (req, res, next) => {
  try {
    const book = await Book.findOne({ _id: req.params.id, is_deleted: { $ne: true } })
      .select('category_id')
      .lean();
    if (!book || !book.category_id) {
      const featured = await Book.find({
        featured: true,
        _id: { $ne: req.params.id },
        is_deleted: { $ne: true },
      })
        .populate('category_id', 'name')
        .populate('publisher_id', 'name')
        .populate('saler_id', 'name email')
        .limit(6)
        .lean();
      for (const b of featured) {
        const links = await BookAuthor.find({ book_id: b._id }).populate('author_id', 'name');
        b.authors = links.map((l) => l.author_id);
      }
      return res.json({ success: true, data: featured });
    }
    const books = await Book.find({
      category_id: book.category_id,
      _id: { $ne: req.params.id },
      is_deleted: { $ne: true },
    })
      .populate('category_id', 'name')
      .populate('publisher_id', 'name')
      .populate('saler_id', 'name email')
      .limit(6)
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

router.get('/bestsellers', async (req, res, next) => {
  try {
    const topItems = await OrderItem.aggregate([
      {
        $group: {
          _id: '$book_id',
          totalSold: { $sum: '$quantity' },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 8 },
    ]);

    const bookIds = topItems.map((i) => i._id);
    if (!bookIds.length) {
      return res.json({ success: true, data: [] });
    }

    const books = await Book.find({ _id: { $in: bookIds }, is_deleted: { $ne: true } })
      .populate('category_id', 'name')
      .populate('publisher_id', 'name')
      .populate('saler_id', 'name email')
      .lean();

    for (const book of books) {
      const links = await BookAuthor.find({ book_id: book._id }).populate('author_id', 'name');
      book.authors = links.map((l) => l.author_id);
      const found = topItems.find((i) => String(i._id) === String(book._id));
      if (found) book.totalSold = found.totalSold;
    }

    books.sort((a, b) => (b.totalSold || 0) - (a.totalSold || 0));

    res.json({ success: true, data: books });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const book = await Book.findOne({ _id: req.params.id, is_deleted: { $ne: true } })
      .populate('category_id', 'name')
      .populate('publisher_id', 'name')
      .populate('saler_id', 'name email')
      .lean();
    if (!book) {
      const err = new Error('Book not found');
      err.statusCode = 404;
      return next(err);
    }
    const links = await BookAuthor.find({ book_id: book._id }).populate('author_id', 'name biography');
    book.authors = links.map((l) => l.author_id);
    res.json({ success: true, data: book });
  } catch (e) {
    next(e);
  }
});

export default router;
