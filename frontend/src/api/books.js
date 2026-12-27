import axios from 'axios';

// Genres and books change rarely: cache for the session so navigating back is instant.
const cache = new Map();
const get = (url) => {
  if (!cache.has(url)) {
    const p = axios.get(url).then(r => r.data);
    cache.set(url, p);
    p.catch(() => cache.delete(url));
  }
  return cache.get(url);
};

export const getGenres = () => get('/api/books/genres');
export const getBooks = (genre) => get(`/api/books/genre/${encodeURIComponent(genre)}`);
