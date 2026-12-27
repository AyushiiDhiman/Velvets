const router = require('express').Router();
const moodQueries = require('../config/moods');
const { searchTracks } = require('../services/youtube');

// Fisher-Yates. (arr.sort(() => Math.random() - 0.5) is biased and not a real shuffle.)
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const dedupe = (tracks) => {
  const seen = new Set();
  return tracks.filter(t => (seen.has(t.id) ? false : seen.add(t.id)));
};

async function moodTracks(mood, count = 24) {
  const lists = await Promise.allSettled(
    moodQueries[mood].map(q => searchTracks(q, { limit: 10, mood }))
  );
  const ok = lists.filter(l => l.status === 'fulfilled').flatMap(l => l.value);
  if (!ok.length) throw new Error('all upstream searches failed');
  return shuffle(dedupe(ok)).slice(0, count); // shuffled per request, but the expensive part is cached
}

// Built-in mood
router.get('/mood/:mood', async (req, res) => {
  const mood = req.params.mood.toLowerCase();
  if (!moodQueries[mood]) return res.status(404).json({ message: 'Mood not found' });
  try {
    res.set('Cache-Control', 'public, max-age=60');
    res.json(await moodTracks(mood));
  } catch (err) {
    console.error('Mood error:', err.message);
    res.status(502).json({ message: 'Music search is temporarily unavailable. Please try again shortly.' });
  }
});

// Search (also powers custom moods)
router.get('/search', async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 100);
  const limit = Math.min(parseInt(req.query.limit, 10) || 12, 30);
  if (!q) return res.status(400).json({ message: 'Query required' });
  try {
    const tracks = await searchTracks(q, { limit, mood: String(req.query.mood || 'search').slice(0, 30) });
    res.set('Cache-Control', 'public, max-age=60');
    res.json(tracks);
  } catch (err) {
    console.error('Search error:', err.message);
    res.status(502).json({ message: 'Search failed, please try again' });
  }
});

// Picks: the client sends the moods the user saves/likes most (kept in their browser, so the
// server stores nothing about anyone). No history -> a random mix.
router.get('/picks', async (req, res) => {
  try {
    const wanted = String(req.query.moods || '').split(',').filter(m => moodQueries[m]);
    const moods = (wanted.length ? wanted : shuffle(Object.keys(moodQueries))).slice(0, 3);
    const lists = await Promise.allSettled(moods.map(m => moodTracks(m, 6)));
    const songs = shuffle(dedupe(lists.filter(l => l.status === 'fulfilled').flatMap(l => l.value))).slice(0, 15);
    res.json({ personalized: wanted.length > 0, songs });
  } catch (err) {
    console.error('Picks error:', err.message);
    res.status(502).json({ message: 'Could not generate picks' });
  }
});

// Warm the cache after boot so the first real visitor does not pay the scraping cost.
// Staggered so we never hammer the upstream.
const warmUp = async () => {
  for (const mood of Object.keys(moodQueries)) {
    try { await moodTracks(mood); } catch { /* best effort */ }
    await new Promise(r => setTimeout(r, 800));
  }
  console.log('Mood cache warmed');
};

module.exports = router;
module.exports.warmUp = warmUp;
