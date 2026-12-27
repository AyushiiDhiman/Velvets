import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { prefetch, moodUrl, searchUrl } from '../api/songs';
import { MOODS } from '../data/moods';
import Picks from '../components/Picks';
import MoodModal from '../components/MoodModal';
import Icon from '../components/Icons';
import './Mood.css';

const MoodSelect = () => {
  const { customMoods, removeMood } = useLibrary();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">{new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'}</p>
        <h1>How are you <em>feeling</em> today?</h1>
        <p className="hero-sub">No sign-up. Pick a mood and the music starts.</p>
      </header>

      <div className="mood-grid">
        {MOODS.map(m => (
          <button key={m.key} className="mood-card" style={{ '--mood': m.color }}
            onClick={() => navigate(`/playlist/${m.key}`)}
            onMouseEnter={() => prefetch(moodUrl(m.key))} onFocus={() => prefetch(moodUrl(m.key))}>
            <span className="mood-emoji">{m.emoji}</span>
            <span className="mood-name">{m.label}</span>
            <span className="mood-desc">{m.desc}</span>
          </button>
        ))}

        {customMoods.map(m => (
          <div key={m._id} className="mood-card-wrap">
            <button className="mood-card custom" style={{ '--mood': '#e6b980' }}
              onClick={() => navigate(`/mood/custom/${m._id}`)}
              onMouseEnter={() => prefetch(searchUrl(m.query, { limit: 24, mood: m.name }))}>
              <span className="mood-emoji">{m.emoji}</span>
              <span className="mood-name">{m.name}</span>
              <span className="mood-desc">Your mood</span>
            </button>
            <button className="icon-btn mood-remove" onClick={() => removeMood(m._id)} aria-label={`Remove ${m.name}`} title="Remove mood">
              <Icon name="close" size={14} />
            </button>
          </div>
        ))}

        <button className="mood-card add-mood" onClick={() => setAdding(true)}>
          <span className="add-circle"><Icon name="plus" size={22} /></span>
          <span className="mood-name">Add a mood</span>
          <span className="mood-desc">Rainy night drive? Gym phonk?</span>
        </button>
      </div>

      <Picks />
      {adding && <MoodModal onClose={() => setAdding(false)} />}
    </div>
  );
};

export default MoodSelect;
