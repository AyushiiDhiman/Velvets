require('dotenv').config();
const mongoose = require('mongoose');
const { seedBooks } = require('../services/books');

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/velvets');
  await seedBooks();
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
