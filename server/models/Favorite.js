const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema(
  {
    songId: { type: mongoose.Schema.Types.ObjectId, ref: 'Song' },
    songTitle: { type: String, default: '' },
    songCover: { type: String, default: '' },
    songArtist: { type: String, default: '' },
    count: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Favorite', favoriteSchema);
