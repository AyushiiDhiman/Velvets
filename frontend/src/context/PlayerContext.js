import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';

const PlayerContext = createContext();

/**
 * Global playback state. Whatever you click, the song plays inside Velvets in the bottom player,
 * and keeps playing while you browse moods, books, search or your library.
 * `queue` is the list the song was started from, so Next/Previous and auto-advance just work.
 */
export const PlayerProvider = ({ children }) => {
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);

  const play = useCallback((song, list) => {
    const q = list && list.some(s => s.id === song.id) ? list : [song];
    setQueue(q);
    setIndex(q.findIndex(s => s.id === song.id));
  }, []);

  const next = useCallback(() => setIndex(i => (i + 1 < queue.length ? i + 1 : i)), [queue.length]);
  const prev = useCallback(() => setIndex(i => (i > 0 ? i - 1 : i)), []);
  const close = useCallback(() => { setQueue([]); setIndex(-1); }, []);

  const song = index >= 0 ? queue[index] : null;
  useEffect(() => { document.body.classList.toggle('has-dock', !!song); }, [song]);

  const value = useMemo(() => ({
    song, queue, index, hasNext: index + 1 < queue.length, hasPrev: index > 0, play, next, prev, close,
  }), [song, queue, index, play, next, prev, close]);

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};

export const usePlayer = () => useContext(PlayerContext);
