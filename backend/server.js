const express = require('express');
const cors = require('cors');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();

const { seedBooks } = require('./services/books');

const origins = (process.env.CLIENT_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/velvets';

const app = express();
app.set('trust proxy', 1);
app.use(compression());
// No cookies are used, so CORS needs no credentials; the browser identifies itself via the X-Device-Id header.
app.use(cors({ origin: origins.length ? origins : true, allowedHeaders: ['Content-Type', 'X-Device-Id'] }));
app.use(express.json({ limit: '50kb' }));

// Anonymous profiles are cheap to create, so cap abuse per IP.
app.use(['/api/library', '/api/playlists'], rateLimit({ windowMs: 60 * 1000, limit: 240, standardHeaders: true, legacyHeaders: false }));

app.get('/api/health', (req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));

const songs = require('./routes/songs');
app.use('/api/songs', songs);
app.use('/api/books', require('./routes/books'));
app.use('/api/library', require('./routes/library'));
app.use('/api/playlists', require('./routes/playlists'));
app.use((req, res) => res.status(404).json({ message: 'Not found' }));

// Start serving immediately; the database connects in the background. Music search works even
// while MongoDB is down or still connecting, and library/books answer 503 until it is up.
app.listen(PORT, () => {
  console.log(`Velvets API on port ${PORT}`);
  songs.warmUp();
});

mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 })
  .then(async () => { console.log('MongoDB connected'); await seedBooks(); })
  .catch(err => console.error('MongoDB connection failed:', err.message));
