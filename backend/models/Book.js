const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  author: { type: String, required: true },
  genre: { type: String, required: true, index: true },
  description: String,
  cover: String,
  rating: Number,
  free: { type: Boolean, default: false }, // legally free to read online (public domain)
  links: [{ label: String, url: String }], // where to read / find it
  order: Number,
});
bookSchema.index({ title: 'text', author: 'text' });

module.exports = mongoose.model('Book', bookSchema);
