import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBooks, getGenres } from '../api/books';
import BookCard from '../components/BookCard';
import BookDetails from '../components/BookDetails';
import Icon from '../components/Icons';
import './Playlist.css';

const BookPlaylist = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [meta, setMeta] = useState(null);
  const [status, setStatus] = useState('loading');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let live = true;
    setStatus('loading');
    Promise.all([getBooks(category), getGenres()])
      .then(([b, g]) => {
        if (!live) return;
        setBooks(b); setMeta(g.find(x => x.key === category) || null); setStatus('ok');
      })
      .catch((e) => live && setStatus(e.response?.status === 404 ? 'missing' : 'error'));
    return () => { live = false; };
  }, [category]);

  useEffect(() => {
    if (!meta) return undefined;
    document.documentElement.style.setProperty('--orb', meta.color);
    return () => document.documentElement.style.removeProperty('--orb');
  }, [meta]);

  if (status === 'missing') { navigate('/books', { replace: true }); return null; }
  const color = meta?.color || '#e6b980';

  return (
    <div className="page-wide">
      <header className="pl-hero" style={{ '--mood': color }}>
        <button className="btn btn-ghost" onClick={() => navigate('/books')}><Icon name="back" size={16} /> Books</button>
        <div className="pl-hero-body">
          <span className="pl-emoji">{meta?.emoji || '📚'}</span>
          <div>
            <p className="eyebrow">{meta?.desc || 'Loading…'}</p>
            <h1>{meta?.label || 'Books'}</h1>
            <p className="pl-count">{status === 'ok' ? `${books.length} books` : 'Finding great reads…'}</p>
          </div>
        </div>
      </header>
      <section className="page">
        {status === 'loading' && <div className="books-grid">{Array.from({ length: 10 }, (_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '2/3.4', borderRadius: 18 }} />)}</div>}
        {status === 'error' && <div className="empty"><h3>Couldn’t load books</h3><p>The server may be waking up. Refresh in a few seconds.</p></div>}
        {status === 'ok' && <div className="books-grid">{books.map(b => <BookCard key={b.id} book={b} onShowDetails={setSelected} />)}</div>}
      </section>
      {selected && <BookDetails book={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default BookPlaylist;
