const mongoose = require('mongoose');

const songShape = {
  id: { type: String, required: true },
  title: { type: String, default: '' },
  artist: { type: String, default: '' },
  mood: { type: String, default: '' },
  cover: { type: String, default: '' },
  duration: { type: String, default: '' },
};

// An anonymous profile: one per browser, keyed by a random UUID the browser generates.
// There is no name, email or password anywhere, so there is no personal data to protect or leak.
const profileSchema = new mongoose.Schema({
  deviceId: { type: String, required: true, unique: true, index: true },

  likedSongs: [{ type: String }],
  likedTracks: [songShape],
  savedSongs: [songShape],
  playlists: [{
    name: { type: String, required: true, trim: true, maxlength: 60 },
    mood: { type: String, default: '' },
    songs: [songShape],
    createdAt: { type: Date, default: Date.now },
  }],
  customMoods: [{
    name: { type: String, required: true, trim: true, maxlength: 30 },
    query: { type: String, required: true, trim: true, maxlength: 80 },
    emoji: { type: String, default: '✨' },
  }],

  likedBooks: [{ type: String }],
  savedBooks: [{
    id: String, title: String, author: String, cover: String, description: String,
    genre: String, links: [{ label: String, url: String }],
  }],
}, { timestamps: true });

// Anonymous profiles nobody has touched for 180 days are removed automatically by MongoDB itself (TTL index).
profileSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 180 * 24 * 3600 });

module.exports = mongoose.model('Profile', profileSchema);
