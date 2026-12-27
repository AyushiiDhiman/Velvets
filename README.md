# Velvets

A mood-based music and book discovery app on the MERN stack. No sign-up: open it, pick a mood, and the song plays inside the app.

## What it does
- **Music:** 8 moods (Happy, Sad, Cherished, Broken, Focused, Party, Wedding, Motivation) plus custom moods you create. Search any song. Everything plays in a persistent bottom player that keeps going while you browse, with queue, next/previous and auto-advance.
- **Library:** like, save, create playlists, add to existing playlists.
- **Books:** 8 genres (Self-Help, Rom-Com, Thriller, Mystery, Sci-Fi, Fantasy, Biography, Bestsellers), ~90 books, each with "where to read" links (Goodreads, Google Books, Open Library, and Project Gutenberg for free public-domain titles).

## Stack
React 18 + React Router 6 | Node 18 + Express | MongoDB (Mongoose) | YouTube IFrame Player API + YouTube Data API v3 (optional key)

## How MongoDB is used
| Collection | Purpose |
|---|---|
| `books` | The catalogue. Seeded idempotently from `backend/data` on boot (`npm run seed` to do it manually). Text index on title/author. |
| `profiles` | One anonymous profile per browser: likes, saves, playlists, custom moods, saved books. Embedded sub-documents; atomic `$push/$pull/$addToSet` updates. TTL index deletes profiles untouched for 180 days. |
| `searchcaches` | Durable copy of YouTube search results (TTL 7 days) so a restarted server answers instantly. |

## Design decisions
- **No authentication.** Nothing here is private or shared, so accounts only add a slow login. Each browser generates a random UUID (`X-Device-Id`) that keys its profile. Trade-offs: the UUID acts as a bearer secret (122 random bits, unguessable, but anyone who obtains it can see that library); clearing site data loses access to the library; no cross-device sync. If sync mattered, add OAuth and link profiles to accounts.
- **Speed.** Two-level stale-while-revalidate cache (memory then MongoDB): fresh = instant, stale = instant plus background refresh, miss = one shared upstream call. Cache is warmed at boot. The client caches too and prefetches on hover; routes are code-split; the library renders from a local snapshot immediately, then MongoDB takes over; writes are optimistic with rollback.
- **Resilience.** Official YouTube API (with a key) falls back to a scraper, then to stale cache. The API starts serving music before MongoDB connects and degrades to 503 for library/books only.
- **Security.** Request bodies are whitelisted and length-clamped; per-IP rate limit; CORS allow-list; no cookies, so no CSRF surface.

## Run locally
```bash
cd backend && npm install && cp .env.example .env   # set MONGO_URI
npm run dev                                          # :5000
cd frontend && npm install && npm start              # :3000 (proxies /api)
```
Deploy: frontend on Vercel (put your API host in `frontend/vercel.json`), backend on any Node host, database on MongoDB Atlas.

## Known limitations
- Library is per-browser identity; no cross-device sync
- Book covers for newer genres come from Open Library lookups at runtime; missing ones show a typographic placeholder
- The scraper fallback can break if YouTube changes; an API key is recommended
- No automated tests yet (priority: route tests with mongodb-memory-server)

Author: Ayushi Dhiman | MIT
