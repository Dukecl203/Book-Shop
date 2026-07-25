import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: String,
  created_at: { type: Date, default: Date.now },
});

reviewSchema.index({ user_id: 1 });
reviewSchema.index({ book_id: 1 });
reviewSchema.index({ created_at: -1 });
reviewSchema.index({ user_id: 1, book_id: 1 }, { unique: true });

export default mongoose.model('Review', reviewSchema);
