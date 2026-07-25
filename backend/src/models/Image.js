import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema({
  filename: { type: String, required: true },           // stored file name (e.g. cover-1234567890-cover.jpg)
  original_name: { type: String, default: '' },         // original file name from user
  path: { type: String, required: true },               // relative path under uploads/ (same as filename for flat storage)
  url: { type: String, required: true },                // full URL to access the image
  mime_type: { type: String, default: 'image/jpeg' },    // image/jpeg, image/png, etc.
  size: { type: Number, default: 0 },                   // file size in bytes
  ref_type: { type: String, enum: ['book', 'author', 'publisher', 'other'], default: 'other' },
  ref_id: { type: mongoose.Schema.Types.ObjectId, default: null },  // optional link to Book, Author, Publisher
  created_at: { type: Date, default: Date.now },
});

imageSchema.index({ ref_type: 1, ref_id: 1 });
imageSchema.index({ created_at: -1 });

export default mongoose.model('Image', imageSchema);
