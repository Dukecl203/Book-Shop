import Order from '../models/Order.js';
import OrderItem from '../models/OrderItem.js';
import Payment from '../models/Payment.js';
import Book from '../models/Book.js';
import mongoose from 'mongoose';

export async function create(req, res, next) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { items, shipping_address, payment_method } = req.body;
    const userId = req.userId;
    if (!items?.length) {
      const err = new Error('Order must have at least one item');
      err.statusCode = 400;
      return next(err);
    }
    let total = 0;
    const orderItems = [];
    for (const it of items) {
      const book = await Book.findById(it.book_id).session(session);
      if (!book) throw new Error(`Book not found: ${it.book_id}`);
      const qty = Math.max(1, Number(it.quantity) || 1);
      if (book.stock_quantity < qty) {
        throw new Error(`Insufficient stock for: ${book.title}`);
      }
      const price = book.price;
      total += price * qty;
      orderItems.push({ book_id: book._id, quantity: qty, price });
      await Book.updateOne({ _id: book._id }, { $inc: { stock_quantity: -qty } }).session(session);
    }
    const payment = await Payment.create(
      [{ payment_method: payment_method || 'cash', amount: total, payment_status: 'pending' }],
      { session }
    );
    const paymentId = payment[0]._id;
    const order = await Order.create(
      [
        {
          user_id: userId,
          total_amount: total,
          status: 'pending',
          payment_id: paymentId,
          shipping_address: shipping_address || '',
        },
      ],
      { session }
    );
    const orderId = order[0]._id;
    await OrderItem.insertMany(
      orderItems.map((it) => ({ order_id: orderId, book_id: it.book_id, quantity: it.quantity, price: it.price })),
      { session }
    );
    await session.commitTransaction();
    const created = await Order.findById(orderId).populate('payment_id').lean();
    res.status(201).json({ success: true, data: created });
  } catch (e) {
    await session.abortTransaction();
    next(e);
  } finally {
    session.endSession();
  }
}

export async function myOrders(req, res, next) {
  try {
    const orders = await Order.find({ user_id: req.userId })
      .populate('payment_id', 'payment_method amount payment_status')
      .sort({ order_date: -1 })
      .lean();
    const orderIds = orders.map((o) => o._id);
    const orderItems = await OrderItem.find({ order_id: { $in: orderIds } })
      .populate('book_id', 'title cover_image price')
      .lean();
    const itemsByOrder = {};
    orderItems.forEach((oi) => {
      if (!itemsByOrder[oi.order_id]) itemsByOrder[oi.order_id] = [];
      itemsByOrder[oi.order_id].push(oi);
    });
    orders.forEach((o) => (o.items = itemsByOrder[o._id] || []));
    res.json({ success: true, data: orders });
  } catch (e) {
    next(e);
  }
}

export async function getById(req, res, next) {
  try {
    const order = await Order.findOne({ _id: req.params.id, user_id: req.userId })
      .populate('payment_id')
      .lean();
    if (!order) {
      const err = new Error('Order not found');
      err.statusCode = 404;
      return next(err);
    }
    const items = await OrderItem.find({ order_id: order._id }).populate('book_id', 'title cover_image price').lean();
    order.items = items;
    res.json({ success: true, data: order });
  } catch (e) {
    next(e);
  }
}
