import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const EMPTY = { likedSongs: [], likedTracks: [], savedSongs: [], playlists: [], customMoods: [], likedBooks: [], savedBooks: [] };
const SNAP = 'velvets:snapshot';

// First paint comes from a local snapshot (instant, even if the server is asleep);
// MongoDB is the source of truth and replaces it as soon as the server answers.
const snapshot = () => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(SNAP) || '{}') }; } catch { return EMPTY; } };

const LibraryContext = createContext();
const errMsg = (e, fallback) => e.response?.data?.message || fallback;
const pick = (s) => ({ id: s.id, title: s.title, artist: s.artist, mood: s.mood, cover: s.cover, duration: s.duration });
const pickBook = (b) => ({ id: b.id, title: b.title, author: b.author, cover: b.cover, description: b.description, genre: b.genre, links: b.links });

/**
 * Everything the visitor keeps. Reads are instant (state), writes are optimistic: the UI changes
 * immediately and rolls back with a message if MongoDB/the API rejects it.
 */
export const LibraryProvider = ({ children }) => {
  const [lib, setLib] = useState(snapshot);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    axios.get('/api/library')
      .then(({ data }) => live && setLib({ ...EMPTY, ...data }))
      .catch(() => { /* keep the snapshot; actions will report errors if the server stays down */ })
      .finally(() => live && setReady(true));
    return () => { live = false; };
  }, []);

  useEffect(() => { try { localStorage.setItem(SNAP, JSON.stringify(lib)); } catch { /* ignore */ } }, [lib]);

  const likedSet = useMemo(() => new Set(lib.likedSongs), [lib.likedSongs]);
  const savedSet = useMemo(() => new Set(lib.savedSongs.map(s => s.id)), [lib.savedSongs]);
  const likedBookSet = useMemo(() => new Set(lib.likedBooks), [lib.likedBooks]);
  const savedBookSet = useMemo(() => new Set(lib.savedBooks.map(b => b.id)), [lib.savedBooks]);
  const patch = (fn) => setLib(prev => fn(prev));

  const toggleLike = useCallback(async (song) => {
    const was = likedSet.has(song.id);
    const apply = (on) => patch(p => ({
      ...p,
      likedSongs: on ? [...p.likedSongs, song.id] : p.likedSongs.filter(i => i !== song.id),
      likedTracks: on ? [...p.likedTracks, pick(song)] : p.likedTracks.filter(t => t.id !== song.id),
    }));
    apply(!was);
    try { await axios.post('/api/library/like', { song: pick(song) }); }
    catch (e) { apply(was); toast.error(errMsg(e, 'Could not update like')); }
  }, [likedSet]);

  const toggleSave = useCallback(async (song) => {
    const was = savedSet.has(song.id);
    const apply = (on) => patch(p => ({ ...p, savedSongs: on ? [...p.savedSongs, pick(song)] : p.savedSongs.filter(s => s.id !== song.id) }));
    apply(!was);
    try { await axios.post('/api/library/save', { song: pick(song) }); toast.success(was ? 'Removed from saved' : 'Saved to your library'); }
    catch (e) { apply(was); toast.error(errMsg(e, 'Could not save')); }
  }, [savedSet]);

  const createPlaylist = useCallback(async ({ name, mood, song }) => {
    try {
      const { data } = await axios.post('/api/playlists', { name, mood, song: song && pick(song) });
      patch(p => ({ ...p, playlists: [...p.playlists, data] }));
      toast.success(`"${data.name}" created`);
      return data;
    } catch (e) { toast.error(errMsg(e, 'Could not create playlist')); return null; }
  }, []);

  const addToPlaylist = useCallback(async (playlist, song) => {
    try {
      const { data } = await axios.post(`/api/playlists/${playlist._id}/songs`, { song: pick(song) });
      if (!data.added) { toast.info(data.message || 'Already in this playlist'); return false; }
      patch(p => ({ ...p, playlists: p.playlists.map(pl => pl._id === playlist._id ? { ...pl, songs: [...pl.songs, pick(song)] } : pl) }));
      toast.success(`Added to "${playlist.name}"`);
      return true;
    } catch (e) { toast.error(errMsg(e, 'Could not add song')); return false; }
  }, []);

  const removeFromPlaylist = useCallback(async (playlistId, songId) => {
    const before = lib.playlists;
    patch(p => ({ ...p, playlists: p.playlists.map(pl => pl._id === playlistId ? { ...pl, songs: pl.songs.filter(s => s.id !== songId) } : pl) }));
    try { await axios.delete(`/api/playlists/${playlistId}/songs/${encodeURIComponent(songId)}`); }
    catch (e) { patch(p => ({ ...p, playlists: before })); toast.error(errMsg(e, 'Could not remove song')); }
  }, [lib.playlists]);

  const deletePlaylist = useCallback(async (id) => {
    const before = lib.playlists;
    patch(p => ({ ...p, playlists: p.playlists.filter(pl => pl._id !== id) }));
    try { await axios.delete(`/api/playlists/${id}`); toast.success('Playlist deleted'); }
    catch (e) { patch(p => ({ ...p, playlists: before })); toast.error(errMsg(e, 'Could not delete playlist')); }
  }, [lib.playlists]);

  const addMood = useCallback(async (mood) => {
    try {
      const { data } = await axios.post('/api/library/moods', mood);
      patch(p => ({ ...p, customMoods: data }));
      toast.success(`Mood "${mood.name}" added`);
      return data[data.length - 1];
    } catch (e) { toast.error(errMsg(e, 'Could not add mood')); return null; }
  }, []);

  const removeMood = useCallback(async (id) => {
    try { const { data } = await axios.delete(`/api/library/moods/${id}`); patch(p => ({ ...p, customMoods: data })); }
    catch (e) { toast.error(errMsg(e, 'Could not remove mood')); }
  }, []);

  const toggleBookLike = useCallback(async (book) => {
    const was = likedBookSet.has(book.id);
    const apply = (on) => patch(p => ({ ...p, likedBooks: on ? [...p.likedBooks, book.id] : p.likedBooks.filter(i => i !== book.id) }));
    apply(!was);
    try { await axios.post('/api/library/books/like', { bookId: book.id }); }
    catch (e) { apply(was); toast.error(errMsg(e, 'Could not update like')); }
  }, [likedBookSet]);

  const toggleBookSave = useCallback(async (book) => {
    const was = savedBookSet.has(book.id);
    const apply = (on) => patch(p => ({ ...p, savedBooks: on ? [...p.savedBooks, pickBook(book)] : p.savedBooks.filter(b => b.id !== book.id) }));
    apply(!was);
    try { await axios.post('/api/library/books/save', { book: pickBook(book) }); toast.success(was ? 'Removed from saved' : 'Book saved'); }
    catch (e) { apply(was); toast.error(errMsg(e, 'Could not save book')); }
  }, [savedBookSet]);

  const value = {
    ...lib, ready, likedSet, savedSet, likedBookSet, savedBookSet,
    toggleLike, toggleSave, createPlaylist, addToPlaylist, removeFromPlaylist, deletePlaylist,
    addMood, removeMood, toggleBookLike, toggleBookSave,
  };
  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
};

export const useLibrary = () => useContext(LibraryContext);
