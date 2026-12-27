import React, { useState } from 'react';
import Modal from './Modal';
import Icon from './Icons';
import { useLibrary } from '../context/LibraryContext';

/**
 * With a song: pick an existing playlist OR create a new one containing it.
 * Without a song: just create an empty playlist.
 */
const PlaylistModal = ({ song, mood, onClose }) => {
  const { playlists, createPlaylist, addToPlaylist } = useLibrary();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  const create = async (e) => {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    const created = await createPlaylist({ name: name.trim(), mood, song });
    setBusy(false);
    if (created) onClose();
  };

  const add = async (pl) => {
    if (busy) return;
    setBusy(true);
    const ok = await addToPlaylist(pl, song);
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <Modal onClose={onClose} title={song ? 'Add to playlist' : 'New playlist'}>
      {song && <p className="modal-sub">“{song.title}”</p>}

      {song && playlists.length > 0 && (
        <ul className="pick-list">
          {playlists.map(pl => {
            const has = pl.songs.some(s => s.id === song.id);
            return (
              <li key={pl._id}>
                <button className="pick-row" onClick={() => add(pl)} disabled={has || busy}>
                  <span className="pick-icon"><Icon name="note" size={16} /></span>
                  <span className="pick-name">{pl.name}</span>
                  <span className="pick-count">{has ? <Icon name="check" size={16} /> : `${pl.songs.length} songs`}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <form onSubmit={create} className="modal-form">
        <label className="field-label" htmlFor="pl-name">{song && playlists.length ? 'Or create a new one' : 'Playlist name'}</label>
        <div className="inline-field">
          <input
            id="pl-name" className="input" value={name} maxLength={60}
            onChange={e => setName(e.target.value)} placeholder="e.g. Late night feels"
            autoFocus={!playlists.length || !song}
          />
          <button className="btn btn-primary" type="submit" disabled={!name.trim() || busy}>
            {busy ? 'Saving…' : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default PlaylistModal;
