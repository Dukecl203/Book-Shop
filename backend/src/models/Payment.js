import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  payment_method: { type: String, enum: ['cash', 'credit_card', 'momo', 'bank_transfer'], required: true },
  payment_date: { type: Date, default: Date.now },
  amount: { type: Number, required: true },
  payment_status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
});

export default mongoose.model('Payment', paymentSchema);
