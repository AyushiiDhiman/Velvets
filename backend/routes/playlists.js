const router = require('express').Router();
const mongoose = require('mongoose');
const Profile = require('../models/Profile');
const profile = require('../middleware/profile');
const { cleanSong } = require('./library');

router.use(profile);
const validId = (id) => mongoose.isValidObjectId(id);

router.post('/', async (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 60);
  if (!name) return res.status(400).json({ message: 'Give your playlist a name' });
  const song = req.body.song ? cleanSong(req.body.song) : null;
  try {
    const p = await Profile.findById(req.user.id).select('playlists');
    if (p.playlists.length >= 50) return res.status(400).json({ message: 'Playlist limit reached (50)' });
    p.playlists.push({ name, mood: String(req.body.mood || '').slice(0, 30), songs: song ? [song] : [] });
    await p.save();
    res.status(201).json(p.playlists[p.playlists.length - 1]);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Could not create playlist' }); }
});

router.delete('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
  await Profile.updateOne({ _id: req.user.id }, { $pull: { playlists: { _id: req.params.id } } });
  res.json({ message: 'Deleted' });
});

router.post('/:id/songs', async (req, res) => {
  const song = cleanSong(req.body.song);
  if (!validId(req.params.id) || !song) return res.status(400).json({ message: 'Invalid request' });
  try {
    const r = await Profile.updateOne(
      { _id: req.user.id, playlists: { $elemMatch: { _id: req.params.id, 'songs.id': { $ne: song.id } } } },
      { $push: { 'playlists.$.songs': song } }
    );
    if (r.matchedCount) return res.json({ added: true });
    if (!(await Profile.exists({ _id: req.user.id, 'playlists._id': req.params.id }))) return res.status(404).json({ message: 'Playlist not found' });
    res.json({ added: false, message: 'Already in this playlist' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Could not add song' }); }
});

router.delete('/:id/songs/:songId', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
  await Profile.updateOne({ _id: req.user.id, 'playlists._id': req.params.id }, { $pull: { 'playlists.$.songs': { id: req.params.songId } } });
  res.json({ message: 'Removed' });
});

module.exports = router;
