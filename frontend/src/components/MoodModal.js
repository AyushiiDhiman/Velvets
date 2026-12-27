import React, { useState } from 'react';
import Modal from './Modal';
import { useLibrary } from '../context/LibraryContext';

const EMOJIS = ['🌙', '🚗', '☕', '🏋️', '🌊', '🎸', '🪩', '🌿', '🖤', '✨'];

const MoodModal = ({ onClose, onCreated }) => {
  const { addMood } = useLibrary();
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    // the mood is powered by a music search, so "rainy night drive" becomes a query
    const q = (query.trim() || name.trim());
    const created = await addMood({ name: name.trim(), query: /song|music|mix|playlist/i.test(q) ? q : `${q} songs`, emoji });
    setBusy(false);
    if (created) { onCreated?.(created); onClose(); }
  };

  return (
    <Modal onClose={onClose} title="Create your own mood">
      <p className="modal-sub">Describe a feeling or a moment. Velvets turns it into a playlist.</p>
      <form onSubmit={submit} className="modal-form">
        <label className="field-label" htmlFor="mood-name">Mood name</label>
        <input id="mood-name" className="input" value={name} maxLength={30} autoFocus
          onChange={e => setName(e.target.value)} placeholder="e.g. Rainy night drive" />

        <label className="field-label" htmlFor="mood-q">What should we search for? <span className="optional">optional</span></label>
        <input id="mood-q" className="input" value={query} maxLength={70}
          onChange={e => setQuery(e.target.value)} placeholder="e.g. slow hindi songs for late night drive" />

        <span className="field-label">Pick an icon</span>
        <div className="emoji-row" role="radiogroup" aria-label="Mood icon">
          {EMOJIS.map(em => (
            <button type="button" key={em} role="radio" aria-checked={emoji === em}
              className={`emoji-opt ${emoji === em ? 'on' : ''}`} onClick={() => setEmoji(em)}>{em}</button>
          ))}
        </div>

        <button className="btn btn-primary btn-block" type="submit" disabled={!name.trim() || busy}>
          {busy ? 'Adding…' : 'Add mood'}
        </button>
      </form>
    </Modal>
  );
};

export default MoodModal;
