import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import PlaylistModal from '../components/PlaylistModal';
import BookDetails from '../components/BookDetails';
import BookCover from '../components/BookCover';
import Icon from '../components/Icons';
import './Library.css';

const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

const SongRow = ({ song, onPlay, actions }) => (
  <div className="lib-row">
    <button className="lib-thumb" onClick={() => onPlay(song)} aria-label={`Play ${song.title}`}>
      <img src={song.cover || thumb(song.id)} alt="" loading="lazy" decoding="async" />
      <span className="lib-play"><Icon name="play" size={16} /></span>
    </button>
    <div className="lib-meta">
      <span className="lib-title">{song.title}</span>
      <span className="lib-artist">{song.artist || 'Tap play to listen'}</span>
    </div>
    {song.duration && <span className="lib-dur">{song.duration}</span>}
    <div className="lib-actions">{actions}</div>
  </div>
);

const Empty = ({ title, sub, cta }) => (
  <div className="empty"><h3>{title}</h3><p>{sub}</p>{cta}</div>
);

const Library = () => {
  const lib = useLibrary();
  const [tab, setTab] = useState('saved');
  const { play } = usePlayer();
  const [openPl, setOpenPl] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [creating, setCreating] = useState(false);
  const [book, setBook] = useState(null);

  const liked = lib.likedTracks;

  const tabs = [
    { key: 'saved', label: 'Saved', n: lib.savedSongs.length },
    { key: 'liked', label: 'Liked', n: liked.length },
    { key: 'playlists', label: 'Playlists', n: lib.playlists.length },
    { key: 'books', label: 'Books', n: lib.savedBooks.length },
  ];

  if (!lib.ready) {
    return (
      <div className="page">
        <header className="hero left"><p className="eyebrow">Your collection</p><h1>My <em>Library</em></h1></header>
        {[0, 1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 68, borderRadius: 16, marginBottom: 10 }} />)}
      </div>
    );
  }

  return (
    <div className="page">
      <header className="hero left">
        <p className="eyebrow">Your collection</p>
        <h1>My <em>Library</em></h1>
      </header>

      <div className="tabs" role="tablist">
        {tabs.map(t => (
          <button key={t.key} role="tab" aria-selected={tab === t.key}
            className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}<span className="tab-n">{t.n}</span>
          </button>
        ))}
      </div>

      {tab === 'saved' && (lib.savedSongs.length
        ? <div className="lib-list">{lib.savedSongs.map(s => (
            <SongRow key={s.id} song={s} onPlay={(x) => play(x, lib.savedSongs)}
              actions={<button className="icon-btn" onClick={() => lib.toggleSave(s)} aria-label="Remove from saved" title="Remove"><Icon name="trash" /></button>} />
          ))}</div>
        : <Empty title="Nothing saved yet" sub="Tap the bookmark on any song to keep it here."
            cta={<Link className="btn btn-primary" to="/mood">Browse moods</Link>} />)}

      {tab === 'liked' && (liked.length
        ? <div className="lib-list">{liked.map(s => (
            <SongRow key={s.id} song={s} onPlay={(x) => play(x, liked)}
              actions={<button className="icon-btn on on-like" onClick={() => lib.toggleLike(s)} aria-label="Unlike" title="Unlike"><Icon name="heart" filled /></button>} />
          ))}</div>
        : <Empty title="No liked songs yet" sub="Tap the heart on any song and it shows up here." />)}

      {tab === 'playlists' && (
        <>
          <div className="lib-toolbar">
            <button className="btn btn-primary" onClick={() => setCreating(true)}><Icon name="plus" size={16} /> New playlist</button>
          </div>
          {lib.playlists.length ? (
            <div className="pl-grid">
              {lib.playlists.map(pl => {
                const open = openPl === pl._id;
                return (
                  <div key={pl._id} className={`pl-card card ${open ? 'open' : ''}`}>
                    <div className="pl-card-head">
                      <button className="pl-card-main" onClick={() => setOpenPl(open ? null : pl._id)} aria-expanded={open}>
                        <span className="pl-card-icon"><Icon name="note" /></span>
                        <span className="pl-card-text">
                          <span className="pl-card-name">{pl.name}</span>
                          <span className="pl-card-sub">{pl.songs.length} songs{pl.mood && <> · <span className="badge">{pl.mood}</span></>}</span>
                        </span>
                      </button>
                      {confirmDel === pl._id ? (
                        <span className="confirm">
                          <button className="btn btn-danger sm" onClick={() => { lib.deletePlaylist(pl._id); setConfirmDel(null); }}>Delete</button>
                          <button className="btn btn-ghost sm" onClick={() => setConfirmDel(null)}>Keep</button>
                        </span>
                      ) : (
                        <button className="icon-btn" onClick={() => setConfirmDel(pl._id)} aria-label={`Delete ${pl.name}`} title="Delete playlist"><Icon name="trash" /></button>
                      )}
                    </div>
                    {open && (
                      <div className="pl-songs">
                        {pl.songs.length
                          ? pl.songs.map(s => (
                              <SongRow key={s.id} song={s} onPlay={(x) => play(x, pl.songs)}
                                actions={<button className="icon-btn" onClick={() => lib.removeFromPlaylist(pl._id, s.id)} aria-label="Remove from playlist" title="Remove"><Icon name="close" size={16} /></button>} />
                            ))
                          : <p className="muted pad">Empty. Use the + button on any song to add it here.</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : <Empty title="No playlists yet" sub="Create one here, or tap + on any song." />}
        </>
      )}

      {tab === 'books' && (lib.savedBooks.length
        ? <div className="lib-list">{lib.savedBooks.map(b => (
            <div className="lib-row" key={b.id}>
              <button className="lib-thumb book" onClick={() => setBook(b)} aria-label={`Details for ${b.title}`}><BookCover book={b} /></button>
              <div className="lib-meta"><span className="lib-title">{b.title}</span><span className="lib-artist">{b.author}</span></div>
              <div className="lib-actions">
                <button className="icon-btn" onClick={() => lib.toggleBookSave(b)} aria-label="Remove from saved" title="Remove"><Icon name="trash" /></button>
              </div>
            </div>
          ))}</div>
        : <Empty title="No saved books" sub="Save books you want to read next." cta={<Link className="btn btn-primary" to="/books">Browse books</Link>} />)}

      {creating && <PlaylistModal onClose={() => setCreating(false)} />}
      {book && <BookDetails book={book} onClose={() => setBook(null)} />}
    </div>
  );
};

export default Library;
