import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getGenres } from '../api/books';
import './Mood.css';

const BookSelect = () => {
  const navigate = useNavigate();
  const [genres, setGenres] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let live = true;
    getGenres().then(g => live && setGenres(g)).catch(() => live && setError(true));
    return () => { live = false; };
  }, []);

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">Books</p>
        <h1>Discover your next <em>read</em></h1>
        <p className="hero-sub">The best books in every genre, with links to read them.</p>
      </header>

      {error && <div className="empty"><h3>Couldn’t load genres</h3><p>The server may be waking up. Refresh in a few seconds.</p></div>}
      {!error && !genres && <div className="mood-grid four">{Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton" style={{ minHeight: 170, borderRadius: 18 }} />)}</div>}
      {genres && (
        <div className="mood-grid four">
          {genres.map(g => (
            <button key={g.key} className="mood-card" style={{ '--mood': g.color }} onClick={() => navigate(`/books/${g.key}`)}>
              <span className="mood-emoji">{g.emoji}</span>
              <span className="mood-name">{g.label}</span>
              <span className="mood-desc">{g.desc} · {g.count} books</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookSelect;
