import mongoose from 'mongoose';

const bookSupplySchema = new mongoose.Schema({
  supplier_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  book_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  quantity: { type: Number, required: true, min: 1 },
  supply_date: { type: Date, default: Date.now },
  cost_price: { type: Number, required: true },
});

bookSupplySchema.index({ supplier_id: 1 });
bookSupplySchema.index({ book_id: 1 });
bookSupplySchema.index({ supply_date: -1 });

export default mongoose.model('BookSupply', bookSupplySchema);
