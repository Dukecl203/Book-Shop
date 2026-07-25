import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  isbn: { type: String, unique: true },
  description: String,
  price: { type: Number, required: true },
  stock_quantity: { type: Number, default: 0 },
  publisher_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Publisher' },
  /** Staff user (role saler) responsible for this listing */
  saler_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  category_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  publication_year: Number,
  language: String,
  pages: Number,
  cover_image: String,
  sample_text: { type: String, default: '' },
  featured: { type: Boolean, default: false },
  is_deleted: { type: Boolean, default: false },
});

bookSchema.index({ category_id: 1 });
bookSchema.index({ publisher_id: 1 });
bookSchema.index({ saler_id: 1 });
bookSchema.index({ isbn: 1 }, { unique: true });
bookSchema.index({ title: 'text' });

export default mongoose.model('Book', bookSchema);
