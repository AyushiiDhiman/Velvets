import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { MOODS } from '../data/moods';
import './Intro.css';

const features = [
  { icon: '🎧', title: 'Music for every mood', text: 'Happy, sad, party, wedding and more. Or create a mood of your own.' },
  { icon: '▶️', title: 'Plays right here', text: 'Search any song and listen without leaving Velvets. The player keeps going as you browse.' },
  { icon: '📚', title: 'Books by genre', text: 'The best reads in every genre, with links to read them.' },
];

const Intro = () => (
  <div className="intro">
    <header className="intro-top">
      <Logo size={36} text />
      <Link to="/mood" className="btn btn-ghost sm">Open app</Link>
    </header>

    <section className="intro-hero">
      <div className="intro-logo"><Logo size={92} /></div>
      <p className="eyebrow">Music and books for every mood</p>
      <h1>Your mood. Your <em>soundtrack.</em></h1>
      <p className="intro-sub">No sign-up, no waiting. Pick how you feel and Velvets plays the perfect songs, then suggests the books to match.</p>
      <div className="intro-cta">
        <Link to="/mood" className="btn btn-primary intro-btn">Start listening</Link>
        <Link to="/books" className="btn btn-ghost intro-btn">Browse books</Link>
      </div>

      <div className="intro-moods" aria-hidden="true">
        {MOODS.map((m, i) => (
          <span key={m.key} className="intro-pill" style={{ '--c': m.color, '--d': `${i * 0.4}s` }}>
            {m.emoji} {m.label}
          </span>
        ))}
      </div>
    </section>

    <section className="intro-features">
      {features.map(f => (
        <article key={f.title} className="card intro-card">
          <span className="intro-icon">{f.icon}</span>
          <h3>{f.title}</h3>
          <p>{f.text}</p>
        </article>
      ))}
    </section>

    <footer className="intro-foot">Built with MongoDB, Express, React and Node</footer>
  </div>
);

export default Intro;