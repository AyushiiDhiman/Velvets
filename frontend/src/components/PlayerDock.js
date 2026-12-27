import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { usePlayer } from '../context/PlayerContext';
import Icon from './Icons';
import './PlayerDock.css';

// Load YouTube's IFrame API once for the whole app.
let apiPromise;
const loadApi = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve, reject) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => { apiPromise = null; reject(new Error('YouTube player blocked')); };
      document.head.appendChild(s);
      setTimeout(() => reject(new Error('YouTube player timed out')), 10000);
    });
  }
  return apiPromise;
};

/**
 * Persistent player. One YouTube player instance lives here for the whole session;
 * changing song just calls loadVideoById, so there is no re-mount, no flicker, and it keeps
 * playing across page navigation. Ending a song advances the queue; an unplayable video is skipped.
 */
const PlayerDock = () => {
  const { song, hasNext, hasPrev, next, prev, close, index, queue } = usePlayer();
  const holder = useRef(null);
  const player = useRef(null);
  const nextRef = useRef(next);
  const hasNextRef = useRef(hasNext);
  const [playing, setPlaying] = useState(false);
  const [fallback, setFallback] = useState(false); // API unavailable: use a plain iframe

  useEffect(() => { nextRef.current = next; hasNextRef.current = hasNext; });

  // create the player the first time a song is chosen
  useEffect(() => {
    if (!song || player.current || fallback) return undefined;
    let dead = false;
    loadApi().then((YT) => {
      if (dead || player.current) return;
      player.current = new YT.Player(holder.current, {
        videoId: song.id,
        width: '100%', height: '100%',
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: (e) => e.target.playVideo(),
          onStateChange: (e) => {
            setPlaying(e.data === 1);
            if (e.data === 0 && hasNextRef.current) nextRef.current(); // ended -> next in queue
          },
          onError: () => {
            toast.info('This video cannot be played here, skipping…');
            if (hasNextRef.current) nextRef.current();
          },
        },
      });
    }).catch(() => !dead && setFallback(true));
    return () => { dead = true; };
  }, [song, fallback]);

  // later song changes reuse the same player
  useEffect(() => {
    if (song && player.current?.loadVideoById) player.current.loadVideoById(song.id);
  }, [song?.id]); // eslint-disable-line

  // closing the dock removes its DOM, so the player must be destroyed and recreated next time
  useEffect(() => {
    if (!song && player.current) { player.current.destroy?.(); player.current = null; setPlaying(false); }
  }, [song]);
  useEffect(() => () => { player.current?.destroy?.(); player.current = null; }, []);

  if (!song) return null;

  const toggle = () => {
    const p = player.current;
    if (!p?.getPlayerState) return;
    if (p.getPlayerState() === 1) p.pauseVideo(); else p.playVideo();
  };

  return (
    <aside className="dock glass" aria-label="Now playing">
      <div className="dock-video">
        {fallback
          ? <iframe title={song.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(song.id)}?autoplay=1&rel=0&playsinline=1`} />
          : <div ref={holder} />}
      </div>

      <div className="dock-meta">
        <p className="dock-title" title={song.title}>{song.title}</p>
        <p className="dock-artist">{song.artist}{queue.length > 1 && <span> · {index + 1} of {queue.length}</span>}</p>
      </div>

      <div className="dock-controls">
        <button className="icon-btn" onClick={prev} disabled={!hasPrev} aria-label="Previous"><Icon name="back" /></button>
        {!fallback && (
          <button className="dock-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
            <Icon name={playing ? 'pause' : 'play'} size={20} />
          </button>
        )}
        <button className="icon-btn" onClick={next} disabled={!hasNext} aria-label="Next"><Icon name="next" /></button>
        <a className="icon-btn" href={`https://www.youtube.com/watch?v=${encodeURIComponent(song.id)}`} target="_blank" rel="noreferrer" aria-label="Open on YouTube" title="Open on YouTube"><Icon name="external" size={16} /></a>
        <button className="icon-btn" onClick={close} aria-label="Close player"><Icon name="close" /></button>
      </div>
    </aside>
  );
};

export default PlayerDock;
