import axios from 'axios';

// Client-side cache + in-flight de-duplication. Revisiting a mood within 5 minutes is instant,
// and hovering a mood card pre-fetches it before the click.
const TTL = 5 * 60 * 1000;
const cache = new Map();

const get = (url) => {
  const hit = cache.get(url);
  if (hit && hit.exp > Date.now()) return hit.promise;
  const promise = axios.get(url).then((r) => r.data);
  cache.set(url, { promise, exp: Date.now() + TTL });
  promise.catch(() => cache.delete(url)); // never cache failures
  return promise;
};

export const moodUrl = (mood) => `/api/songs/mood/${encodeURIComponent(mood)}`;
export const searchUrl = (q, { limit = 12, mood = 'search' } = {}) =>
  `/api/songs/search?q=${encodeURIComponent(q)}&limit=${limit}&mood=${encodeURIComponent(mood)}`;

export const getMoodSongs = (mood) => get(moodUrl(mood));
export const searchSongs = (q, opts) => get(searchUrl(q, opts));
export const prefetch = (url) => { get(url).catch(() => {}); };
