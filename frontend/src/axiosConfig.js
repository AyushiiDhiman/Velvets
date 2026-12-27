import axios from 'axios';

// Same-origin by default (CRA dev proxy locally, a Vercel rewrite in production).
// Set REACT_APP_API_URL only if the API is on another domain.
axios.defaults.baseURL = process.env.REACT_APP_API_URL || '';
axios.defaults.timeout = 20000;

// Anonymous identity: a random UUID made once per browser. It is the key to this visitor's
// library in MongoDB. No name, email or password exists anywhere in the app.
const KEY = 'velvets:device';
const makeId = () => (crypto.randomUUID ? crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16); }));

let deviceId;
try { deviceId = localStorage.getItem(KEY); if (!deviceId) { deviceId = makeId(); localStorage.setItem(KEY, deviceId); } }
catch { deviceId = makeId(); } // storage blocked: library lasts for this tab only

axios.defaults.headers.common['X-Device-Id'] = deviceId;

export default axios;
