import './axiosConfig';
import axios from 'axios';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Wake a sleeping free-tier server while the page is still rendering, so the first mood loads faster.
axios.get('/api/health').catch(() => {});

ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
