import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  /** Set when the whole order is for one saler; omitted if books had no saler or mixed salers */
  saler_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  order_date: { type: Date, default: Date.now },
  total_amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'],
    default: 'pending',
  },
  payment_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  shipping_address: String,
});

orderSchema.index({ user_id: 1 });
orderSchema.index({ order_date: -1 });
orderSchema.index({ status: 1 });

export default mongoose.model('Order', orderSchema);
