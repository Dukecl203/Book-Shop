import { Router } from 'express';
import Order from '../models/Order.js';
import OrderItem from '../models/OrderItem.js';
import Payment from '../models/Payment.js';
import Book from '../models/Book.js';
import User from '../models/User.js';
import { auth, salerOrAdmin } from '../middleware/auth.js';

const router = Router();

/** List filter: customers see their purchases; salers see theirs + sales they made; admin sees all */
function orderListFilter(user) {
  if (user.role === 'admin') return {};
  if (user.role === 'saler') {
    return { $or: [{ user_id: user._id }, { saler_id: user._id }] };
  }
  return { user_id: user._id };
}

router.get('/', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).lean();
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      return next(err);
    }
    const filter = orderListFilter(user);
    const orders = await Order.find(filter)
      .populate('payment_id')
      .populate('user_id', 'name email')
      .populate('saler_id', 'name email')
      .sort({ order_date: -1 })
      .lean();
    for (const order of orders) {
      order.items = await OrderItem.find({ order_id: order._id })
        .populate('book_id', 'title cover_image')
        .populate('saler_id', 'name email');
    }
    res.json({ success: true, data: orders });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).lean();
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      return next(err);
    }
    let order;
    if (user.role === 'admin') {
      order = await Order.findById(req.params.id)
        .populate('payment_id')
        .populate('user_id', 'name email')
        .populate('saler_id', 'name email')
        .lean();
    } else if (user.role === 'saler') {
      order = await Order.findOne({
        _id: req.params.id,
        $or: [{ user_id: user._id }, { saler_id: user._id }],
      })
        .populate('payment_id')
        .populate('user_id', 'name email')
        .populate('saler_id', 'name email')
        .lean();
    } else {
      order = await Order.findOne({ _id: req.params.id, user_id: user._id })
        .populate('payment_id')
        .populate('user_id', 'name email')
        .populate('saler_id', 'name email')
        .lean();
    }
    if (!order) {
      const err = new Error('Order not found');
      err.statusCode = 404;
      return next(err);
    }
    order.items = await OrderItem.find({ order_id: order._id })
      .populate('book_id', 'title cover_image price')
      .populate('saler_id', 'name email');
    res.json({ success: true, data: order });
  } catch (e) {
    next(e);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { items, shipping_address, payment_method, customer_id } = req.body;
    if (!items?.length || !shipping_address) {
      const err = new Error('Items and shipping_address are required');
      err.statusCode = 400;
      return next(err);
    }

    const currentUser = await User.findById(req.userId);
    if (!currentUser) {
      const err = new Error('User not found');
      err.statusCode = 404;
      return next(err);
    }

    let customerId = req.userId;
    /** When saler/admin places order for a customer, the whole sale is attributed to this user */
    let actingSalerId = null;

    if (currentUser.role === 'saler' || currentUser.role === 'admin') {
      if (!customer_id) {
        const err = new Error('customer_id is required when creating order as saler/admin');
        err.statusCode = 400;
        return next(err);
      }
      customerId = customer_id;
      actingSalerId = req.userId;
    }

    const lines = [];
    for (const it of items) {
      const book = await Book.findById(it.book_id);
      if (!book) {
        const err = new Error(`Book not found: ${it.book_id}`);
        err.statusCode = 400;
        return next(err);
      }
      const qty = Math.min(Number(it.quantity) || 1, book.stock_quantity);
      if (qty < 1) {
        const err = new Error(`Out of stock: ${book.title}`);
        err.statusCode = 400;
        return next(err);
      }
      lines.push({
        book_id: book._id,
        quantity: qty,
        price: book.price,
        saler_id: book.saler_id || null,
      });
    }

    const buildOneOrder = async (groupLines, forcedOrderSalerId) => {
      const total = groupLines.reduce((s, l) => s + l.price * l.quantity, 0);
      const payment = await Payment.create({
        payment_method: payment_method || 'cash',
        amount: total,
        payment_status: 'pending',
      });
      const uniqueSalers = [...new Set(groupLines.map((l) => (l.saler_id ? String(l.saler_id) : '')))].filter(Boolean);
      const orderSalerFromBooks = uniqueSalers.length === 1 ? groupLines.find((l) => l.saler_id)?.saler_id : null;
      const order = await Order.create({
        user_id: customerId,
        saler_id: forcedOrderSalerId != null ? forcedOrderSalerId : orderSalerFromBooks,
        total_amount: total,
        status: 'pending',
        payment_id: payment._id,
        shipping_address,
      });
      await OrderItem.insertMany(
        groupLines.map((l) => ({
          order_id: order._id,
          book_id: l.book_id,
          quantity: l.quantity,
          price: l.price,
          saler_id: l.saler_id || undefined,
        }))
      );
      for (const l of groupLines) {
        await Book.findByIdAndUpdate(l.book_id, { $inc: { stock_quantity: -l.quantity } });
      }
      await payment.updateOne({ payment_status: 'completed' });
      const populated = await Order.findById(order._id)
        .populate('payment_id')
        .populate('saler_id', 'name email')
        .lean();
      populated.items = await OrderItem.find({ order_id: order._id })
        .populate('book_id', 'title cover_image')
        .populate('saler_id', 'name email');
      return populated;
    };

    if (actingSalerId != null) {
      const populated = await buildOneOrder(lines, actingSalerId);
      return res.status(201).json({ success: true, data: populated });
    }

    const bySaler = new Map();
    for (const line of lines) {
      const key = line.saler_id ? String(line.saler_id) : '__none__';
      if (!bySaler.has(key)) bySaler.set(key, []);
      bySaler.get(key).push(line);
    }
    const created = [];
    for (const group of bySaler.values()) {
      created.push(await buildOneOrder(group, null));
    }
    res.status(201).json({ success: true, data: created.length === 1 ? created[0] : created });
  } catch (e) {
    next(e);
  }
});

// Route for salers to create orders for customers
router.post('/saler-order', salerOrAdmin, async (req, res, next) => {
  try {
    const { customer_id, items, shipping_address, payment_method } = req.body;
    if (!customer_id || !items?.length || !shipping_address) {
      const err = new Error('customer_id, items and shipping_address are required');
      err.statusCode = 400;
      return next(err);
    }

    // Verify customer exists
    const customer = await User.findById(customer_id);
    if (!customer) {
      const err = new Error('Customer not found');
      err.statusCode = 404;
      return next(err);
    }

    let total = 0;
    const orderItems = [];
    for (const it of items) {
      const book = await Book.findById(it.book_id);
      if (!book) {
        const err = new Error(`Book not found: ${it.book_id}`);
        err.statusCode = 400;
        return next(err);
      }
      const qty = Math.min(Number(it.quantity) || 1, book.stock_quantity);
      if (qty < 1) {
        const err = new Error(`Out of stock: ${book.title}`);
        err.statusCode = 400;
        return next(err);
      }
      const price = book.price;
      total += price * qty;
      orderItems.push({
        book_id: book._id,
        quantity: qty,
        price,
        saler_id: book.saler_id || req.userId,
      });
    }

    const payment = await Payment.create({
      payment_method: payment_method || 'cash',
      amount: total,
      payment_status: 'completed', // Saler orders are typically paid immediately
    });

    const order = await Order.create({
      user_id: customer_id,
      saler_id: req.userId,
      total_amount: total,
      status: 'confirmed', // Saler orders start as confirmed
      payment_id: payment._id,
      shipping_address,
    });

    await OrderItem.insertMany(
      orderItems.map((it) => ({ ...it, order_id: order._id }))
    );

    for (const it of orderItems) {
      await Book.findByIdAndUpdate(it.book_id, { $inc: { stock_quantity: -it.quantity } });
    }

    const populated = await Order.findById(order._id)
      .populate('payment_id')
      .populate('user_id', 'name email')
      .populate('saler_id', 'name email')
      .lean();
    populated.items = await OrderItem.find({ order_id: order._id })
      .populate('book_id', 'title cover_image price')
      .populate('saler_id', 'name email');

    res.status(201).json({ success: true, data: populated });
  } catch (e) {
    next(e);
  }
});

export default router;
