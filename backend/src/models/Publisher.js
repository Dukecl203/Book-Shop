import mongoose from 'mongoose';

const publisherSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: String,
  phone: String,
  website: String,
  description: { type: String, default: '' },   // Short tagline or about
  history: { type: String, default: '' },      // Company history and milestones
  achievements: { type: String, default: '' }, // Awards, bestsellers, impact
  founded_year: Number,                        // Year founded
  image: String,                                // Optional logo/image URL
});

export default mongoose.model('Publisher', publisherSchema);
