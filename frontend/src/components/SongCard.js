import React, { useState, memo } from 'react';
import { usePlayer } from '../context/PlayerContext';
import Icon from './Icons';
import { useLibrary } from '../context/LibraryContext';
import './SongCard.css';

const SongCard = ({ song, queue, onAddToPlaylist, index = 0 }) => {
  const { likedSet, savedSet, toggleLike, toggleSave } = useLibrary();
  const [imgError, setImgError] = useState(false);
  const { play, song: current } = usePlayer();
  const isCurrent = current?.id === song.id;
  const liked = likedSet.has(song.id);
  const saved = savedSet.has(song.id);

  return (
    <>
      <article className={`song-card card ${isCurrent ? 'now' : ''}`} style={{ '--i': Math.min(index, 12) }}>
        <button className="song-cover" onClick={() => play(song, queue)} aria-label={`Play ${song.title}`}>
          {!imgError ? (
            <img src={song.cover} alt="" loading="lazy" decoding="async" onError={() => setImgError(true)} />
          ) : (
            <span className="song-cover-fallback"><Icon name="note" size={34} /></span>
          )}
          <span className="play-chip"><Icon name={isCurrent ? 'note' : 'play'} size={20} /></span>
          {song.duration && <span className="duration-chip">{song.duration}</span>}
        </button>

        <div className="song-info">
          <h3 className="song-title" title={song.title}>{song.title}</h3>
          <p className="song-artist" title={song.artist}>{song.artist}</p>
        </div>

        <div className="song-actions">
          <button className={`icon-btn ${liked ? 'on on-like' : ''}`} onClick={() => toggleLike(song)}
            aria-pressed={liked} aria-label={liked ? 'Unlike' : 'Like'} title={liked ? 'Unlike' : 'Like'}>
            <Icon name="heart" filled={liked} />
          </button>
          <button className={`icon-btn ${saved ? 'on' : ''}`} onClick={() => toggleSave(song)}
            aria-pressed={saved} aria-label={saved ? 'Remove from saved' : 'Save'} title={saved ? 'Remove from saved' : 'Save'}>
            <Icon name="bookmark" filled={saved} />
          </button>
          <button className="icon-btn" onClick={() => onAddToPlaylist(song)} aria-label="Add to playlist" title="Add to playlist">
            <Icon name="plus" />
          </button>
        </div>
      </article>
    </>
  );
};

export default memo(SongCard);
