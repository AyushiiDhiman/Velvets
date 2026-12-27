import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchSongs } from '../api/songs';
import SongGrid, { SongSkeletons } from '../components/SongGrid';
import Icon from '../components/Icons';
import './Playlist.css';

const SUGGESTIONS = ['Arijit Singh', 'Taylor Swift', 'lofi beats', 'Diljit Dosanjh', 'A R Rahman'];

const Search = () => {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [input, setInput] = useState(q);
  const [songs, setSongs] = useState([]);
  const [status, setStatus] = useState(q ? 'loading' : 'idle'); // idle | loading | ok | error

  useEffect(() => {
    if (!q) { setStatus('idle'); setSongs([]); return undefined; }
    let live = true;
    setStatus('loading');
    searchSongs(q, { limit: 18 })
      .then((d) => { if (live) { setSongs(d); setStatus('ok'); } })
      .catch(() => live && setStatus('error'));
    return () => { live = false; };
  }, [q]);

  const run = (value) => {
    const v = value.trim();
    if (v) setParams({ q: v });
  };

  return (
    <div className="page">
      <header className="hero left">
        <p className="eyebrow">Search</p>
        <h1>Find your <em>song</em></h1>
        <form className="search-form" onSubmit={(e) => { e.preventDefault(); run(input); }} role="search">
          <Icon name="search" className="search-icon" />
          <input className="input search-input" value={input} onChange={e => setInput(e.target.value)}
            placeholder="Song, artist or vibe…" aria-label="Search songs" />
          <button className="btn btn-primary" type="submit" disabled={!input.trim()}>Search</button>
        </form>
        <div className="chips">
          {SUGGESTIONS.map(s => (
            <button key={s} className="chip" onClick={() => { setInput(s); run(s); }}>{s}</button>
          ))}
        </div>
      </header>

      {status === 'loading' && <SongSkeletons count={9} />}
      {status === 'error' && <div className="empty"><h3>Search failed</h3><p>Please try again in a moment.</p></div>}
      {status === 'ok' && !songs.length && <div className="empty"><h3>No results</h3><p>Try a different search.</p></div>}
      {status === 'ok' && songs.length > 0 && <SongGrid songs={songs} />}
    </div>
  );
};

export default Search;
