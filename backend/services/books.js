const Book = require('../models/Book');
const GENRES = require('../config/genres');
const base = require('../data/books.json');   // original 4 genres (60 books)
const more = require('../data/moreBooks');    // new genres

const q = (s) => encodeURIComponent(s);

// Search links always resolve (unlike hand-typed deep links that can rot). Free public-domain books
// get a Project Gutenberg link first.
const linksFor = (b) => {
  const term = q(`${b.title} ${b.author}`);
  const links = [];
  if (b.free) links.push({ label: 'Read free (Project Gutenberg)', url: `https://www.gutenberg.org/ebooks/search/?query=${term}` });
  if (b.goodreads) links.push({ label: 'Goodreads', url: b.goodreads });
  else links.push({ label: 'Goodreads', url: `https://www.goodreads.com/search?q=${term}` });
  links.push({ label: 'Google Books', url: `https://www.google.com/search?tbm=bks&q=${term}` });
  links.push({ label: 'Open Library', url: `https://openlibrary.org/search?q=${term}` });
  return links;
};

const all = () => {
  const rows = [];
  Object.entries(base).forEach(([genre, list]) => list.forEach((b, i) => rows.push({ ...b, genre, order: i })));
  Object.entries(more).forEach(([genre, list]) => list.forEach((b, i) => rows.push({ ...b, genre, order: i })));
  return rows.map(({ goodreads, ...b }) => ({ ...b, links: linksFor({ ...b, goodreads }) }));
};

/** Idempotent: safe to run on every boot. Edit data/*.js, restart, the catalogue updates. */
async function seedBooks() {
  const rows = all();
  await Book.bulkWrite(rows.map(r => ({ updateOne: { filter: { id: r.id }, update: { $set: r }, upsert: true } })));
  const valid = rows.map(r => r.id);
  await Book.deleteMany({ id: { $nin: valid } });
  console.log(`Books seeded: ${rows.length}`);
  return rows.length;
}

module.exports = { seedBooks, GENRES };
