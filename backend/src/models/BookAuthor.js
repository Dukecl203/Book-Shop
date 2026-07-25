import mongoose from 'mongoose';

const bookAuthorSchema = new mongoose.Schema({
  book_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  author_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Author', required: true },
}, { _id: true });

bookAuthorSchema.index({ book_id: 1, author_id: 1 }, { unique: true });
bookAuthorSchema.index({ author_id: 1 });

export default mongoose.model('BookAuthor', bookAuthorSchema);
