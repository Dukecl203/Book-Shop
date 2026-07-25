import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  order_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  book_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  /** Snapshot: which saler is assigned to the book at purchase time */
  saler_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
});

orderItemSchema.index({ order_id: 1 });
orderItemSchema.index({ book_id: 1 });

export default mongoose.model('OrderItem', orderItemSchema);
