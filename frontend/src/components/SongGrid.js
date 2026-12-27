import React, { useState, useCallback } from 'react';
import SongCard from './SongCard';
import PlaylistModal from './PlaylistModal';

export const SongSkeletons = ({ count = 12 }) => (
  <div className="songs-grid" aria-busy="true" aria-label="Loading songs">
    {Array.from({ length: count }, (_, i) => (
      <div className="song-card card skeleton-card" key={i}>
        <div className="skeleton" style={{ aspectRatio: '16/10' }} />
        <div className="song-info">
          <div className="skeleton" style={{ height: 14, width: '80%', marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 12, width: '50%' }} />
        </div>
      </div>
    ))}
  </div>
);

/** Grid of songs + the add-to-playlist dialog, so every page gets playlist support for free. */
const SongGrid = ({ songs, mood }) => {
  const [songToAdd, setSongToAdd] = useState(null);
  const close = useCallback(() => setSongToAdd(null), []);
  return (
    <>
      <div className="songs-grid">
        {songs.map((s, i) => <SongCard key={s.id} song={s} queue={songs} index={i} onAddToPlaylist={setSongToAdd} />)}
      </div>
      {songToAdd && <PlaylistModal song={songToAdd} mood={songToAdd.mood || mood} onClose={close} />}
    </>
  );
};

export default SongGrid;
