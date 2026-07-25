import mongoose from 'mongoose';

const authorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  biography: String,
  nationality: String,
  birth_date: Date,
  history: { type: String, default: '' },       // Background and career history
  achievements: { type: String, default: '' },  // Awards, milestones, notable works
  image: String,                                // Optional profile image URL
});

export default mongoose.model('Author', authorSchema);
