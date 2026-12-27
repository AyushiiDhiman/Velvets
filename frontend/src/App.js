import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

import { LibraryProvider } from './context/LibraryContext';
import { PlayerProvider } from './context/PlayerContext';
import PlayerDock from './components/PlayerDock';
import Navbar from './components/Navbar';

// Code-split pages so the first load downloads less JavaScript.
const Intro = lazy(() => import('./pages/Intro'));
const MoodSelect = lazy(() => import('./pages/MoodSelect'));
const Playlist = lazy(() => import('./pages/Playlist'));
const Library = lazy(() => import('./pages/Library'));
const Search = lazy(() => import('./pages/Search'));
const BookSelect = lazy(() => import('./pages/BookSelect'));
const BookPlaylist = lazy(() => import('./pages/BookPlaylist'));

const Splash = () => <div className="splash"><div className="loader" /></div>;

function AppRoutes() {
  const { pathname } = useLocation();
  return (
    <>
      {pathname !== '/' && <Navbar />}
      <main>
        <Suspense fallback={<Splash />}>
          <Routes>
            <Route path="/" element={<Intro />} />
            <Route path="/mood" element={<MoodSelect />} />
            <Route path="/playlist/:mood" element={<Playlist />} />
            <Route path="/mood/custom/:id" element={<Playlist custom />} />
            <Route path="/search" element={<Search />} />
            <Route path="/library" element={<Library />} />
            <Route path="/books" element={<BookSelect />} />
            <Route path="/books/:category" element={<BookPlaylist />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}

export default function App() {
  return (
    <>
      <div className="orbs" aria-hidden="true"><i /><i /><i /></div>
      <LibraryProvider>
        <PlayerProvider>
          <Router>
            <AppRoutes />
            <PlayerDock />
            <ToastContainer
              position="bottom-right"
              autoClose={2200}
              theme="dark"
              hideProgressBar
              newestOnTop
              toastStyle={{
                borderRadius: 14,
                fontFamily: 'DM Sans, sans-serif',
                background: '#2a1220',
                border: '1px solid rgba(255,214,226,.14)',
              }}
            />
          </Router>
        </PlayerProvider>
      </LibraryProvider>
    </>
  );
}