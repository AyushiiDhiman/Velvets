import React, { useState, useEffect } from 'react';

// Cover resolution, in order: the stored cover -> Open Library cover looked up by title+author
// -> a typographic placeholder. Legacy Amazon URLs sometimes answer 200 with a 1x1 pixel instead of
// a 404, so a tiny image counts as a failure.
const found = new Map(); // title|author -> url | null (remember lookups for the session)

const lookup = async (book) => {
  const key = `${book.title}|${book.author}`;
  if (found.has(key)) return found.get(key);
  try {
    const r = await fetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(book.title)}&author=${encodeURIComponent(book.author)}&limit=1&fields=cover_i`);
    const id = (await r.json())?.docs?.[0]?.cover_i;
    const url = id ? `https://covers.openlibrary.org/b/id/${id}-L.jpg` : null;
    found.set(key, url);
    return url;
  } catch { found.set(key, null); return null; }
};

const BookCover = ({ book, className = '' }) => {
  const [src, setSrc] = useState(book.cover || null);
  const [tried, setTried] = useState(!book.cover ? 'stored' : '');
  const [failed, setFailed] = useState(false);

  useEffect(() => { setSrc(book.cover || null); setTried(book.cover ? '' : 'stored'); setFailed(false); }, [book.id, book.cover]);

  // no stored cover (new genres) -> ask Open Library
  useEffect(() => {
    if (src || tried !== 'stored') return undefined;
    let live = true;
    lookup(book).then(u => { if (!live) return; if (u) { setSrc(u); setTried('ol'); } else setFailed(true); });
    return () => { live = false; };
  }, [src, tried, book]);

  const next = () => {
    if (tried === '' || tried === 'stored') { setSrc(null); setTried('stored'); } // stored cover failed -> try lookup
    else setFailed(true);
  };

  if (failed || !src) {
    return (
      <div className={`book-fallback ${className}`}>
        <span>{book.title}</span>
        <small>{book.author}</small>
      </div>
    );
  }
  return (
    <img className={className} src={src} alt={`Cover of ${book.title}`} loading="lazy" decoding="async"
      onLoad={(e) => e.target.naturalWidth < 10 && next()} onError={next} />
  );
};

export default BookCover;
