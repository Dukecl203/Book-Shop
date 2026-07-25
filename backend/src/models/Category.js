import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  parent_category_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
});

categorySchema.index({ parent_category_id: 1 });

export default mongoose.model('Category', categorySchema);
