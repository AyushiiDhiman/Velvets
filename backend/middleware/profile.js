const mongoose = require('mongoose');
const Profile = require('../models/Profile');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Identifies the (anonymous) visitor by the random UUID their browser sends in X-Device-Id.
 * A v4 UUID has 122 random bits, so it is unguessable: it works like a bearer secret for that
 * one library. Created lazily on first use. Nothing identifies a real person.
 */
module.exports = async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Library is temporarily unavailable' });
  }
  const id = String(req.headers['x-device-id'] || '');
  if (!UUID.test(id)) return res.status(400).json({ message: 'Missing or invalid device id' });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      // upsert = "find or create"; the update also bumps updatedAt, which keeps active profiles out of the TTL cleanup
      const p = await Profile.findOneAndUpdate(
        { deviceId: id.toLowerCase() },
        { $setOnInsert: { playlists: [] } },
        { upsert: true, new: true }
      ).select('_id');
      req.user = { id: p._id };
      return next();
    } catch (err) {
      if (err.code === 11000 && attempt === 0) continue; // two first-requests raced to create the profile: retry once
      console.error('Profile error:', err.message);
      return res.status(500).json({ message: 'Server error' });
    }
  }
};
