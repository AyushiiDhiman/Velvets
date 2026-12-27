import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { getMoodSongs, searchSongs } from '../api/songs';
import { useLibrary } from '../context/LibraryContext';
import { MOODS } from '../data/moods';
import SongGrid, { SongSkeletons } from '../components/SongGrid';
import PlaylistModal from '../components/PlaylistModal';
import Icon from '../components/Icons';
import './Playlist.css';

const shuffled = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const Playlist = ({ custom = false }) => {
  const params = useParams();
  const navigate = useNavigate();
  const { customMoods, ready } = useLibrary();

  const meta = useMemo(() => {
    if (!custom) {
      const m = MOODS.find(x => x.key === params.mood);
      return m && { ...m, load: () => getMoodSongs(m.key), id: `m:${m.key}` };
    }
    const c = customMoods.find(x => x._id === params.id);
    return c && {
      emoji: c.emoji, label: c.name, color: '#e6b980', desc: 'Your mood',
      load: () => searchSongs(c.query, { limit: 24, mood: c.name }), id: `c:${c._id}:${c.query}`,
    };
  }, [custom, params.mood, params.id, customMoods]);

  const [songs, setSongs] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ok | error
  const [creating, setCreating] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const metaId = meta?.id;

  useEffect(() => {
    if (!meta) return undefined;
    let live = true;
    setStatus('loading');
    meta.load()
      .then((data) => { if (live) { setSongs(data); setStatus('ok'); } })
      .catch(() => live && setStatus('error'));
    return () => { live = false; };
    // meta.load is recreated each render; metaId identifies the actual source
  }, [metaId, attempt]);

  // tint the page's ambient glow with the mood colour
  const color = meta?.color;
  useEffect(() => {
    if (!color) return undefined;
    document.documentElement.style.setProperty('--orb', color);
    return () => document.documentElement.style.removeProperty('--orb');
  }, [color]);

  const closeCreate = useCallback(() => setCreating(false), []);

  if (!meta) {
    // unknown built-in mood, or a custom mood that was deleted (wait for the library to load first)
    return custom && !ready ? <div className="page"><SongSkeletons /></div> : <Navigate to="/mood" replace />;
  }

  return (
    <div className="page-wide">
      <header className="pl-hero" style={{ '--mood': meta.color }}>
        <button className="btn btn-ghost" onClick={() => navigate('/mood')}><Icon name="back" size={16} /> Moods</button>
        <div className="pl-hero-body">
          <span className="pl-emoji">{meta.emoji}</span>
          <div>
            <p className="eyebrow">{meta.desc}</p>
            <h1>{meta.label}</h1>
            <p className="pl-count">{status === 'ok' ? `${songs.length} songs` : 'Tuning in…'}</p>
          </div>
        </div>
        <div className="pl-actions">
          <button className="btn btn-ghost" onClick={() => setSongs(s => shuffled(s))} disabled={status !== 'ok'}>
            <Icon name="shuffle" size={16} /> Shuffle
          </button>
          <button className="btn btn-primary" onClick={() => setCreating(true)}>
            <Icon name="plus" size={16} /> New playlist
          </button>
        </div>
      </header>

      <section className="page">
        {status === 'loading' && <SongSkeletons />}
        {status === 'error' && (
          <div className="empty">
            <h3>Couldn’t load songs</h3>
            <p>The music search didn’t answer. This is usually temporary.</p>
            <button className="btn btn-primary" onClick={() => setAttempt(a => a + 1)}>Try again</button>
          </div>
        )}
        {status === 'ok' && (songs.length
          ? <SongGrid songs={songs} mood={meta.label.toLowerCase()} />
          : <div className="empty"><h3>No songs found</h3><p>Try a different mood.</p></div>)}
      </section>

      {creating && <PlaylistModal mood={meta.label.toLowerCase()} onClose={closeCreate} />}
    </div>
  );
};

export default Playlist;
