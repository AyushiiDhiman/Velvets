const scraper = require('youtube-search-api');
const { cached } = require('./cache');

const TTL = 60 * 60 * 1000; // 1h: search results for "sad hindi songs" do not change by the minute
const API_KEY = process.env.YOUTUBE_API_KEY;

// Official API quota is 10k units/day and a search costs 100, so after the first
// quota error we stop calling it for a while instead of burning requests on 403s.
let officialDisabledUntil = 0;

const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; // hqdefault always exists; maxresdefault often 404s

const isoToClock = (iso = '') => {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return '';
  const h = +m[1] || 0, mi = +m[2] || 0, s = +m[3] || 0;
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(mi)}:${pad(s)}` : `${mi}:${pad(s)}`;
};

const toTrack = ({ id, title, artist, duration }, mood) => ({
  id,
  title,
  artist: artist || 'Unknown Artist',
  mood,
  cover: thumb(id),
  duration: duration || '',
});

async function viaOfficialApi(query, limit) {
  const search = new URL('https://www.googleapis.com/youtube/v3/search');
  search.search = new URLSearchParams({
    part: 'snippet', type: 'video', videoCategoryId: '10', // Music
    videoEmbeddable: 'true', // only videos that can actually play in our iframe
    maxResults: String(limit), q: query, key: API_KEY,
  });
  const r = await fetch(search);
  if (!r.ok) {
    const err = new Error(`YouTube API ${r.status}`);
    err.status = r.status;
    throw err;
  }
  const items = (await r.json()).items || [];
  const ids = items.map(i => i.id.videoId).filter(Boolean);
  if (!ids.length) return [];

  // one cheap (1 quota unit) call to get real durations for all ids
  const det = new URL('https://www.googleapis.com/youtube/v3/videos');
  det.search = new URLSearchParams({ part: 'contentDetails', id: ids.join(','), key: API_KEY });
  const durations = {};
  try {
    const dr = await fetch(det);
    if (dr.ok) (await dr.json()).items.forEach(v => { durations[v.id] = isoToClock(v.contentDetails.duration); });
  } catch { /* durations are cosmetic */ }

  return items.filter(i => i.id.videoId).map(i => ({
    id: i.id.videoId,
    title: decode(i.snippet.title),
    artist: decode(i.snippet.channelTitle),
    duration: durations[i.id.videoId],
  }));
}

async function viaScraper(query, limit) {
  const res = await scraper.GetListByKeyword(query, false, limit, [{ type: 'video' }]);
  return (res?.items || [])
    .filter(v => v?.id && !v.isLive && v.type !== 'channel' && v.type !== 'playlist')
    .map(v => ({
      id: v.id,
      title: v.title,
      artist: v.channelTitle,
      duration: v.length?.simpleText || '',
    }));
}

const decode = (s = '') => s
  .replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>');

async function rawSearch(query, limit) {
  if (API_KEY && Date.now() > officialDisabledUntil) {
    try {
      return await viaOfficialApi(query, limit);
    } catch (err) {
      if (err.status === 403 || err.status === 429) officialDisabledUntil = Date.now() + 30 * 60 * 1000;
      console.warn(`[youtube] official API failed (${err.message}); using scraper`);
    }
  }
  return viaScraper(query, limit);
}

/** Search for tracks. Cached + de-duplicated. */
function searchTracks(query, { limit = 10, mood = 'search' } = {}) {
  const q = query.trim().toLowerCase();
  return cached(`yt:${q}:${limit}`, TTL, async () => {
    const rows = await rawSearch(q, limit);
    return rows.map(r => toTrack(r, mood));
  }).then(tracks => tracks.map(t => ({ ...t, mood }))); // mood tag differs per caller, cache entry stays shared
}

module.exports = { searchTracks, thumb };
