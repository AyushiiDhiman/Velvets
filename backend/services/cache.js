// Two-level, stale-while-revalidate cache for slow upstream searches.
//   L1: process memory (microseconds)
//   L2: MongoDB (survives restarts/redeploys)
// fresh -> instant | stale -> instant + background refresh | miss -> ONE upstream call shared by all waiters
// | upstream fails -> keep serving the last good value.
const mongoose = require('mongoose');
const SearchCache = require('../models/SearchCache');

const mem = new Map();      // key -> { value, fresh }
const inflight = new Map();
const dbUp = () => mongoose.connection.readyState === 1;

const refresh = (key, ttlMs, loader) => {
  if (inflight.has(key)) return inflight.get(key);
  const p = loader()
    .then((value) => {
      mem.set(key, { value, fresh: Date.now() + ttlMs });
      if (dbUp()) {
        SearchCache.updateOne({ key }, { $set: { tracks: value, fetchedAt: new Date() } }, { upsert: true }).catch(() => {});
      }
      return value;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
};

async function cached(key, ttlMs, loader) {
  const hit = mem.get(key);
  if (hit && hit.fresh > Date.now()) return hit.value;
  if (hit) { refresh(key, ttlMs, loader).catch(() => {}); return hit.value; }

  if (dbUp()) {
    try {
      const doc = await SearchCache.findOne({ key }).lean();
      if (doc && doc.tracks.length) {
        const fresh = doc.fetchedAt.getTime() + ttlMs;
        mem.set(key, { value: doc.tracks, fresh });
        if (fresh <= Date.now()) refresh(key, ttlMs, loader).catch(() => {}); // stale: serve now, refresh behind
        return doc.tracks;
      }
    } catch { /* fall through to a live search */ }
  }
  return refresh(key, ttlMs, loader);
}

module.exports = { cached };
