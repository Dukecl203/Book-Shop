import { Router } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { adminOnly } from '../middleware/auth.js';
import Book from '../models/Book.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `cover-${Date.now()}-${(file.originalname || 'img').replace(/\s/g, '-')}`),
});
const ALLOWED_IMAGE_MIMES = /^image\/(jpeg|jpg|png|gif|webp|x-webp|bmp|x-ms-bmp|tiff|svg\+xml)$/i;
const ALLOWED_IMAGE_EXT = /\.(jpe?g|png|gif|webp|bmp|tiff?|svg)$/i;
function isAllowedImageFile(file) {
  if (!file) return false;
  const mime = (file.mimetype || '').toLowerCase();
  const name = (file.originalname || file.filename || '').toLowerCase();
  if (/webp/.test(mime) || name.endsWith('.webp')) return true;
  if (mime && ALLOWED_IMAGE_MIMES.test(mime)) return true;
  if (mime && /^application\/octet-stream$/i.test(mime) && ALLOWED_IMAGE_EXT.test(name)) return true;
  if (ALLOWED_IMAGE_EXT.test(name)) return true;
  return false;
}
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});
const storageImg = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `img-${Date.now()}-${(file.originalname || 'image').replace(/\s/g, '-')}`),
});
const uploadImage = multer({
  storage: storageImg,
  limits: { fileSize: 5 * 1024 * 1024 },
});
import BookAuthor from '../models/BookAuthor.js';
import Category from '../models/Category.js';
import Publisher from '../models/Publisher.js';
import Author from '../models/Author.js';
import Order from '../models/Order.js';
import OrderItem from '../models/OrderItem.js';
import User from '../models/User.js';
import Supplier from '../models/Supplier.js';
import BookSupply from '../models/BookSupply.js';
import Image from '../models/Image.js';
import fs from 'fs';
import mongoose from 'mongoose';

const IMAGE_REF_TYPES = ['book', 'author', 'publisher', 'other'];

function toRefId(value) {
  if (value == null || value === '') return null;
  const str = String(value).trim();
  if (str.length !== 24) return null;
  return mongoose.Types.ObjectId.isValid(str) ? new mongoose.Types.ObjectId(str) : null;
}

function toRefType(value) {
  const v = (value && String(value).toLowerCase()) || 'other';
  return IMAGE_REF_TYPES.includes(v) ? v : 'other';
}

const router = Router();
router.use(adminOnly);

// --- Dashboard ---
router.get('/dashboard', async (req, res, next) => {
  try {
    const lowStockFilter = {
      $or: [
        { stock_quantity: { $lte: 5, $gte: 0 } },
        { stock_quantity: null },
        { stock_quantity: { $exists: false } },
      ],
    };
    const [booksCount, ordersCount, usersCount, lowStockCount] = await Promise.all([
      Book.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
      Book.countDocuments(lowStockFilter),
    ]);
    const recentOrders = await Order.find().populate('user_id', 'name email').sort({ order_date: -1 }).limit(5).lean();
    const lowStockBooks = await Book.find(lowStockFilter).select('title stock_quantity').sort({ stock_quantity: 1 }).limit(10).lean();
    res.json({
      success: true,
      data: {
        booksCount,
        ordersCount,
        usersCount,
        lowStockCount,
        recentOrders,
        lowStockBooks,
      },
    });
  } catch (e) {
    next(e);
  }
});

// --- Books ---
router.get('/books', async (req, res, next) => {
  try {
    const { page = 1, limit: limitParam } = req.query;
    const limit = Math.min(Math.max(1, Number(limitParam) || 20), 5000);
    const skip = (Number(page) - 1) * limit;
    const [data, total] = await Promise.all([
      Book.find({ is_deleted: { $ne: true } })
        .populate('category_id publisher_id')
        .populate('saler_id', 'name email')
        .sort({ title: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Book.countDocuments({ is_deleted: { $ne: true } }),
    ]);
    for (const b of data) {
      const links = await BookAuthor.find({ book_id: b._id }).populate('author_id', 'name');
      b.authors = links.map((l) => l.author_id);
    }
    res.json({ success: true, data, total, page: Number(page), limit });
  } catch (e) {
    next(e);
  }
});

router.post('/books/upload-cover', upload.single('cover'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file received. Send the file in the "cover" field.',
      });
    }
    if (!isAllowedImageFile(req.file)) {
      const fpath = path.join(uploadsDir, req.file.filename);
      if (fs.existsSync(fpath)) fs.unlinkSync(fpath);
      return res.status(400).json({
        success: false,
        message: 'File type not allowed. Use JPEG, PNG, GIF, WebP, BMP, or TIFF.',
      });
    }
    const baseUrl = process.env.API_URL || `${req.protocol}://${req.get('host')}`;
    const url = `${baseUrl.replace(/\/$/, '')}/uploads/${req.file.filename}`;
    const refId = toRefId(req.body.ref_id);
    const imageDoc = await Image.create({
      filename: req.file.filename,
      original_name: req.file.originalname || '',
      path: req.file.filename,
      url,
      mime_type: req.file.mimetype || 'image/jpeg',
      size: req.file.size || 0,
      ref_type: 'book',
      ref_id: refId,
    });
    res.json({ success: true, data: { url, image_id: imageDoc._id } });
  } catch (e) {
    next(e);
  }
});

// --- Images table: upload, list, delete ---
router.post('/images/upload', uploadImage.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file received. Send the file in the "image" field.',
      });
    }
    if (!isAllowedImageFile(req.file)) {
      const fpath = path.join(uploadsDir, req.file.filename);
      if (fs.existsSync(fpath)) fs.unlinkSync(fpath);
      return res.status(400).json({
        success: false,
        message: 'File type not allowed. Use JPEG, PNG, GIF, WebP, BMP, or TIFF.',
        received: { mimetype: req.file.mimetype, originalname: req.file.originalname },
      });
    }
    const baseUrl = process.env.API_URL || `${req.protocol}://${req.get('host')}`;
    const url = `${baseUrl.replace(/\/$/, '')}/uploads/${req.file.filename}`;
    const ref_type = toRefType(req.body.ref_type);
    const ref_id = toRefId(req.body.ref_id);
    const imageDoc = await Image.create({
      filename: req.file.filename,
      original_name: req.file.originalname || '',
      path: req.file.filename,
      url,
      mime_type: req.file.mimetype || 'image/jpeg',
      size: req.file.size || 0,
      ref_type,
      ref_id,
    });
    res.status(201).json({ success: true, data: imageDoc });
  } catch (e) {
    next(e);
  }
});

router.get('/images', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, ref_type, ref_id } = req.query;
    const filter = {};
    if (ref_type && IMAGE_REF_TYPES.includes(String(ref_type).toLowerCase())) filter.ref_type = ref_type;
    const refIdObj = toRefId(ref_id);
    if (refIdObj) filter.ref_id = refIdObj;
    const skip = (Number(page) - 1) * Number(limit);
    const [data, total] = await Promise.all([
      Image.find(filter).sort({ created_at: -1 }).skip(skip).limit(Number(limit)).lean(),
      Image.countDocuments(filter),
    ]);
    res.json({ success: true, data, total, page: Number(page), limit: Number(limit) });
  } catch (e) {
    next(e);
  }
});

router.delete('/images/:id', async (req, res, next) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      const err = new Error('Image not found');
      err.statusCode = 404;
      return next(err);
    }
    const filePath = path.join(uploadsDir, image.path);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await Image.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Image deleted' });
  } catch (e) {
    next(e);
  }
});

router.post('/books', async (req, res, next) => {
  try {
    const { author_ids, ...bookData } = req.body;
    const book = await Book.create(bookData);
    if (author_ids?.length) {
      await BookAuthor.insertMany(author_ids.map((author_id) => ({ book_id: book._id, author_id })));
    }
    const b = await Book.findById(book._id).populate('category_id publisher_id').populate('saler_id', 'name email').lean();
    const links = await BookAuthor.find({ book_id: book._id }).populate('author_id', 'name');
    b.authors = links.map((l) => l.author_id);
    res.status(201).json({ success: true, data: b });
  } catch (e) {
    next(e);
  }
});

router.put('/books/:id', async (req, res, next) => {
  try {
    const { author_ids, ...bookData } = req.body;
    const book = await Book.findByIdAndUpdate(req.params.id, bookData, { new: true })
      .populate('category_id publisher_id')
      .populate('saler_id', 'name email')
      .lean();
    if (!book) {
      const err = new Error('Book not found');
      err.statusCode = 404;
      return next(err);
    }
    if (Array.isArray(author_ids)) {
      await BookAuthor.deleteMany({ book_id: book._id });
      if (author_ids.length) await BookAuthor.insertMany(author_ids.map((author_id) => ({ book_id: book._id, author_id })));
    }
    const links = await BookAuthor.find({ book_id: book._id }).populate('author_id', 'name');
    book.authors = links.map((l) => l.author_id);
    res.json({ success: true, data: book });
  } catch (e) {
    next(e);
  }
});

router.delete('/books/:id', async (req, res, next) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { is_deleted: true },
      { new: true }
    );
    if (!book) {
      const err = new Error('Book not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: book });
  } catch (e) {
    next(e);
  }
});

// --- Categories ---
router.get('/categories', async (req, res, next) => {
  const data = await Category.find().populate('parent_category_id').sort({ name: 1 }).lean();
  res.json({ success: true, data });
});

router.post('/categories', async (req, res, next) => {
  try {
    const data = await Category.create(req.body);
    res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

router.put('/categories/:id', async (req, res, next) => {
  const data = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
  if (!data) {
    const err = new Error('Category not found');
    err.statusCode = 404;
    return next(err);
  }
  res.json({ success: true, data });
});

router.delete('/categories/:id', async (req, res, next) => {
  const c = await Category.findByIdAndDelete(req.params.id);
  if (!c) {
    const err = new Error('Category not found');
    err.statusCode = 404;
    return next(err);
  }
  res.json({ success: true });
});

// --- Publishers ---
router.get('/publishers', async (req, res, next) => {
  const data = await Publisher.find().sort({ name: 1 }).lean();
  res.json({ success: true, data });
});

router.post('/publishers', async (req, res, next) => {
  try {
    const data = await Publisher.create(req.body);
    res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

router.put('/publishers/:id', async (req, res, next) => {
  const data = await Publisher.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
  if (!data) {
    const err = new Error('Publisher not found');
    err.statusCode = 404;
    return next(err);
  }
  res.json({ success: true, data });
});

router.delete('/publishers/:id', async (req, res, next) => {
  const p = await Publisher.findByIdAndDelete(req.params.id);
  if (!p) {
    const err = new Error('Publisher not found');
    err.statusCode = 404;
    return next(err);
  }
  res.json({ success: true });
});

// --- Authors ---
router.get('/authors', async (req, res, next) => {
  const data = await Author.find().sort({ name: 1 }).lean();
  res.json({ success: true, data });
});

router.post('/authors', async (req, res, next) => {
  try {
    const data = await Author.create(req.body);
    res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

router.put('/authors/:id', async (req, res, next) => {
  const data = await Author.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
  if (!data) {
    const err = new Error('Author not found');
    err.statusCode = 404;
    return next(err);
  }
  res.json({ success: true, data });
});

router.delete('/authors/:id', async (req, res, next) => {
  const a = await Author.findByIdAndDelete(req.params.id);
  if (!a) {
    const err = new Error('Author not found');
    err.statusCode = 404;
    return next(err);
  }
  await BookAuthor.deleteMany({ author_id: a._id });
  res.json({ success: true });
});

// --- Orders (admin list + update status) ---
router.get('/orders', async (req, res, next) => {
  try {
    const { status, saler_id, page = 1, limit: limitParam } = req.query;
    const limit = Math.min(Math.max(1, Number(limitParam) || 20), 5000);
    const filter = {};
    if (status) filter.status = status;
    if (saler_id) filter.saler_id = saler_id;
    
    const skip = (Number(page) - 1) * limit;
    const [data, total] = await Promise.all([
      Order.find(filter)
        .populate('user_id', 'name email')
        .populate('saler_id', 'name email')
        .populate('payment_id')
        .sort({ order_date: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(filter),
    ]);
    for (const o of data) {
      o.items = await OrderItem.find({ order_id: o._id })
        .populate('book_id', 'title')
        .populate('saler_id', 'name email');
    }
    res.json({ success: true, data, total, page: Number(page), limit });
  } catch (e) {
    next(e);
  }
});

router.patch('/orders/:id/status', async (req, res, next) => {
  const { status } = req.body;
  if (!['pending', 'confirmed', 'shipping', 'completed', 'cancelled'].includes(status)) {
    const err = new Error('Invalid status');
    err.statusCode = 400;
    return next(err);
  }
  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate('user_id payment_id').lean();
  if (!order) {
    const err = new Error('Order not found');
    err.statusCode = 404;
    return next(err);
  }
  res.json({ success: true, data: order });
});

// --- Users ---
router.get('/users', async (req, res, next) => {
  const data = await User.find().select('-password').sort({ created_at: -1 }).lean();
  res.json({ success: true, data });
});

// Create new user (saler/customer)
router.post('/users', async (req, res, next) => {
  try {
    const { name, email, password, phone, address, role } = req.body;
    if (!name || !email || !password) {
      const err = new Error('Name, email and password are required');
      err.statusCode = 400;
      return next(err);
    }
    
    const existing = await User.findOne({ email });
    if (existing) {
      const err = new Error('Email already registered');
      err.statusCode = 400;
      return next(err);
    }
    
    // Only allow customer and saler roles for admin creation
    const userRole = ['customer', 'saler'].includes(role) ? role : 'customer';
    
    const user = await User.create({ name, email, password, phone, address, role: userRole });
    const userData = await User.findById(user._id).select('-password').lean();
    
    res.status(201).json({ success: true, data: userData });
  } catch (e) {
    next(e);
  }
});

// Update user role
router.patch('/users/:id/role', async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['customer', 'saler'].includes(role)) {
      const err = new Error('Invalid role. Only customer and saler are allowed.');
      err.statusCode = 400;
      return next(err);
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.id, 
      { role }, 
      { new: true }
    ).select('-password').lean();
    
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      return next(err);
    }
    
    res.json({ success: true, data: user });
  } catch (e) {
    next(e);
  }
});

// Get salers for dropdown filters
router.get('/salers', async (req, res, next) => {
  try {
    const salers = await User.find({ role: 'saler' }).select('name email').sort({ name: 1 }).lean();
    res.json({ success: true, data: salers });
  } catch (e) {
    next(e);
  }
});

// Sales analytics by saler
router.get('/sales-analytics', async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;
    const filter = {};
    
    if (start_date || end_date) {
      filter.order_date = {};
      if (start_date) filter.order_date.$gte = new Date(start_date);
      if (end_date) filter.order_date.$lte = new Date(end_date);
    }

    const salesByUser = await Order.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$saler_id',
          totalSales: { $sum: '$total_amount' },
          orderCount: { $sum: 1 },
          avgOrderValue: { $avg: '$total_amount' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'saler'
        }
      },
      {
        $unwind: { path: '$saler', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          saler_name: { $ifNull: ['$saler.name', 'Unknown'] },
          saler_email: { $ifNull: ['$saler.email', 'Unknown'] },
          totalSales: { $round: ['$totalSales', 2] },
          orderCount: 1,
          avgOrderValue: { $round: ['$avgOrderValue', 2] }
        }
      },
      { $sort: { totalSales: -1 } }
    ]);

    res.json({ success: true, data: salesByUser });
  } catch (e) {
    next(e);
  }
});

// --- Suppliers ---
router.get('/suppliers', async (req, res, next) => {
  const data = await Supplier.find().sort({ name: 1 }).lean();
  res.json({ success: true, data });
});

router.post('/suppliers', async (req, res, next) => {
  try {
    const data = await Supplier.create(req.body);
    res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

router.put('/suppliers/:id', async (req, res, next) => {
  const data = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
  if (!data) {
    const err = new Error('Supplier not found');
    err.statusCode = 404;
    return next(err);
  }
  res.json({ success: true, data });
});

router.delete('/suppliers/:id', async (req, res, next) => {
  const s = await Supplier.findByIdAndDelete(req.params.id);
  if (!s) {
    const err = new Error('Supplier not found');
    err.statusCode = 404;
    return next(err);
  }
  res.json({ success: true });
});

// --- BookSupply ---
router.get('/book-supplies', async (req, res, next) => {
  const data = await BookSupply.find().populate('supplier_id book_id').sort({ supply_date: -1 }).lean();
  res.json({ success: true, data });
});

router.post('/book-supplies', async (req, res, next) => {
  try {
    const { book_id, supplier_id, quantity, cost_price } = req.body;
    const supply = await BookSupply.create({ book_id, supplier_id, quantity, cost_price });
    await Book.findByIdAndUpdate(book_id, { $inc: { stock_quantity: quantity } });
    const data = await BookSupply.findById(supply._id).populate('supplier_id book_id').lean();
    res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

export default router;
