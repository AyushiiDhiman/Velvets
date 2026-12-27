const router = require('express').Router();
const Book = require('../models/Book');
const { GENRES } = require('../services/books');

const TTL = 60 * 60 * 1000;
const strip = { _id: 0, __v: 0, order: 0 };

// The catalogue changes only when we re-seed, so cache reads in memory and let browsers/CDNs cache too.
router.use((req, res, next) => { res.set('Cache-Control', 'public, max-age=300'); next(); });

router.get('/genres', async (req, res) => {
  try {
    const counts = await cachedQuery('genres', () => Book.aggregate([{ $group: { _id: '$genre', n: { $sum: 1 } } }]));
    const n = Object.fromEntries(counts.map(c => [c._id, c.n]));
    res.json(GENRES.filter(g => n[g.key]).map(g => ({ ...g, count: n[g.key] })));
  } catch (e) { res.status(503).json({ message: 'Books are temporarily unavailable' }); }
});

router.get('/search', async (req, res) => {
  const term = String(req.query.q || '').trim().slice(0, 60);
  if (!term) return res.status(400).json({ message: 'Query required' });
  try {
    const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    res.json(await Book.find({ $or: [{ title: rx }, { author: rx }] }, strip).limit(30).lean());
  } catch (e) { res.status(503).json({ message: 'Search unavailable' }); }
});

router.get('/genre/:genre', async (req, res) => {
  const genre = req.params.genre.toLowerCase();
  if (!GENRES.some(g => g.key === genre)) return res.status(404).json({ message: 'Genre not found' });
  try {
    res.json(await cachedQuery(`g:${genre}`, () => Book.find({ genre }, strip).sort({ order: 1 }).lean()));
  } catch (e) { res.status(503).json({ message: 'Books are temporarily unavailable' }); }
});

// tiny in-process memo (separate from the song cache, which is stale-while-revalidate against YouTube)
const memo = new Map();
async function cachedQuery(key, fn) {
  const hit = memo.get(key);
  if (hit && hit.exp > Date.now()) return hit.v;
  const v = await fn();
  memo.set(key, { v, exp: Date.now() + TTL });
  return v;
}

module.exports = router;
