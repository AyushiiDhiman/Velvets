// Everything a visitor keeps: liked/saved songs, custom moods, books. One GET returns it all.
const router = require('express').Router();
const Profile = require('../models/Profile');
const profile = require('../middleware/profile');

router.use(profile);

// never trust the request body: whitelist and clamp fields
const str = (v, n) => String(v ?? '').slice(0, n);
const cleanSong = (s) => {
  if (!s || typeof s.id !== 'string' || !s.id || s.id.length > 40) return null;
  return { id: s.id, title: str(s.title, 200), artist: str(s.artist, 120), mood: str(s.mood, 30), cover: str(s.cover, 300), duration: str(s.duration, 12) };
};
const cleanBook = (b) => {
  if (!b || typeof b.id !== 'string' || !b.id || b.id.length > 20) return null;
  return {
    id: b.id, title: str(b.title, 200), author: str(b.author, 120), cover: str(b.cover, 300),
    description: str(b.description, 600), genre: str(b.genre, 30),
    links: (Array.isArray(b.links) ? b.links : []).slice(0, 6).map(l => ({ label: str(l.label, 50), url: str(l.url, 400) })),
  };
};

const FIELDS = 'likedSongs likedTracks savedSongs playlists customMoods likedBooks savedBooks';

router.get('/', async (req, res) => {
  try {
    const p = await Profile.findById(req.user.id).select(FIELDS).lean();
    res.json({
      likedSongs: p.likedSongs || [], likedTracks: p.likedTracks || [], savedSongs: p.savedSongs || [],
      playlists: p.playlists || [], customMoods: p.customMoods || [],
      likedBooks: p.likedBooks || [], savedBooks: p.savedBooks || [],
    });
  } catch (err) { console.error('Library error:', err); res.status(500).json({ message: 'Could not load your library' }); }
});

// Toggles use atomic $pull/$addToSet so two quick clicks cannot overwrite each other.
router.post('/like', async (req, res) => {
  const song = cleanSong(req.body.song);
  if (!song) return res.status(400).json({ message: 'Invalid song' });
  try {
    const liked = await Profile.exists({ _id: req.user.id, likedSongs: song.id });
    await Profile.updateOne({ _id: req.user.id }, liked
      ? { $pull: { likedSongs: song.id, likedTracks: { id: song.id } } }
      : { $addToSet: { likedSongs: song.id }, $push: { likedTracks: song } });
    res.json({ liked: !liked });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Could not update likes' }); }
});

router.post('/save', async (req, res) => {
  const song = cleanSong(req.body.song);
  if (!song) return res.status(400).json({ message: 'Invalid song' });
  try {
    const saved = await Profile.exists({ _id: req.user.id, 'savedSongs.id': song.id });
    await Profile.updateOne({ _id: req.user.id }, saved ? { $pull: { savedSongs: { id: song.id } } } : { $push: { savedSongs: song } });
    res.json({ saved: !saved });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Could not update saved songs' }); }
});

router.post('/books/like', async (req, res) => {
  const id = str(req.body.bookId, 20);
  if (!id) return res.status(400).json({ message: 'Invalid book' });
  try {
    const liked = await Profile.exists({ _id: req.user.id, likedBooks: id });
    await Profile.updateOne({ _id: req.user.id }, liked ? { $pull: { likedBooks: id } } : { $addToSet: { likedBooks: id } });
    res.json({ liked: !liked });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Could not update likes' }); }
});

router.post('/books/save', async (req, res) => {
  const book = cleanBook(req.body.book);
  if (!book) return res.status(400).json({ message: 'Invalid book' });
  try {
    const saved = await Profile.exists({ _id: req.user.id, 'savedBooks.id': book.id });
    await Profile.updateOne({ _id: req.user.id }, saved ? { $pull: { savedBooks: { id: book.id } } } : { $push: { savedBooks: book } });
    res.json({ saved: !saved });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Could not save book' }); }
});

router.post('/moods', async (req, res) => {
  const name = str(req.body.name, 30).trim();
  const query = str(req.body.query || name, 80).trim();
  const emoji = str(req.body.emoji || '✨', 8);
  if (!name) return res.status(400).json({ message: 'Give your mood a name' });
  try {
    const p = await Profile.findById(req.user.id).select('customMoods');
    if (p.customMoods.length >= 12) return res.status(400).json({ message: 'You can have up to 12 custom moods' });
    if (p.customMoods.some(m => m.name.toLowerCase() === name.toLowerCase())) return res.status(409).json({ message: 'You already have a mood with that name' });
    p.customMoods.push({ name, query, emoji });
    await p.save();
    res.status(201).json(p.customMoods);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Could not add mood' }); }
});

router.delete('/moods/:id', async (req, res) => {
  try {
    const p = await Profile.findByIdAndUpdate(req.user.id, { $pull: { customMoods: { _id: req.params.id } } }, { new: true }).select('customMoods');
    res.json(p.customMoods);
  } catch { res.status(400).json({ message: 'Could not remove mood' }); }
});

module.exports = router;
module.exports.cleanSong = cleanSong;
