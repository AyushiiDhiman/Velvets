const mongoose = require('mongoose');

// Durable copy of YouTube search results. Survives restarts and redeploys, which a file on a
// free host's disk does not, so a cold server can answer instantly instead of re-scraping.
const schema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  tracks: { type: Array, default: [] },
  fetchedAt: { type: Date, default: Date.now },
});
schema.index({ fetchedAt: 1 }, { expireAfterSeconds: 7 * 24 * 3600 }); // MongoDB deletes entries after 7 days

module.exports = mongoose.model('SearchCache', schema);
