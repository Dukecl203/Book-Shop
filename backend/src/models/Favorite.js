import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  book_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  created_at: { type: Date, default: Date.now },
});

favoriteSchema.index({ user_id: 1, book_id: 1 }, { unique: true });
favoriteSchema.index({ user_id: 1 });

export default mongoose.model('Favorite', favoriteSchema);
