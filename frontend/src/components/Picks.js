import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useLibrary } from '../context/LibraryContext';
import SongGrid, { SongSkeletons } from './SongGrid';

// Loaded after the page paints, so it never blocks the mood cards.
const Picks = () => {
  const { savedSongs, likedTracks } = useLibrary();
  const moods = useMemo(() => {
    const freq = {};
    [...savedSongs, ...likedTracks].forEach(s => { if (s.mood) freq[s.mood] = (freq[s.mood] || 0) + 1; });
    return Object.keys(freq).sort((a, b) => freq[b] - freq[a]).slice(0, 3).join(',');
  }, []); // computed once on mount so the section does not reshuffle while browsing
  const [state, setState] = useState({ loading: true, songs: [], personalized: false });

  useEffect(() => {
    let live = true;
    axios.get('/api/songs/picks', { params: { moods } })
      .then(({ data }) => live && setState({ loading: false, songs: data.songs, personalized: data.personalized }))
      .catch(() => live && setState({ loading: false, songs: [], personalized: false }));
    return () => { live = false; };
  }, [moods]);

  if (!state.loading && !state.songs.length) return null; // bonus section: hide quietly on failure

  return (
    <section className="section">
      <div className="section-head">
        <h2>Picked for you</h2>
        <p>{state.personalized ? 'Based on the moods you save and like most' : 'A fresh mix to get you started'}</p>
      </div>
      {state.loading ? <SongSkeletons count={5} /> : <SongGrid songs={state.songs} />}
    </section>
  );
};

export default Picks;
